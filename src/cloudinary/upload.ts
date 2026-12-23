import { compressImageFile, validateImageFile } from '@/utils/image';

export const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;
export const CLOUDINARY_SIGN_ENDPOINT = import.meta.env.VITE_CLOUDINARY_SIGN_ENDPOINT as string | undefined;

export const isCloudinaryConfigured = Boolean(
  CLOUDINARY_CLOUD_NAME && (CLOUDINARY_UPLOAD_PRESET || CLOUDINARY_SIGN_ENDPOINT)
);

export interface UploadResult {
  url: string;
  publicId?: string;
  isLocalPreview?: boolean;
}

/**
 * Uploads an image file to Cloudinary (using a restricted unsigned preset
 * OR a backend signature endpoint — never exposing API secrets to the client).
 *
 * Falls back cleanly to a compressed local data URL preview when Cloudinary
 * env vars are not yet configured, so admins can test the workflow immediately.
 */
export async function uploadProductImage(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const compressed = await compressImageFile(file);

  // Fallback preview mode when Cloudinary is not configured
  if (!isCloudinaryConfigured || !CLOUDINARY_CLOUD_NAME) {
    onProgress?.(40);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(compressed);
    });
    onProgress?.(100);
    return { url: dataUrl, isLocalPreview: true };
  }

  const formData = new FormData();
  formData.append('file', compressed);
  formData.append('folder', 'ruchi-creation/products');

  if (CLOUDINARY_SIGN_ENDPOINT) {
    const signRes = await fetch(CLOUDINARY_SIGN_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folder: 'ruchi-creation/products' }),
    });
    if (!signRes.ok) {
      throw new Error('Could not obtain upload signature from server.');
    }
    const { signature, timestamp, apiKey } = await signRes.json();
    formData.append('signature', signature);
    formData.append('timestamp', String(timestamp));
    formData.append('api_key', apiKey);
  } else if (CLOUDINARY_UPLOAD_PRESET) {
    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  }

  return new Promise<UploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve({ url: data.secure_url, publicId: data.public_id });
        } catch {
          reject(new Error('Unexpected response from Cloudinary.'));
        }
      } else {
        reject(new Error(`Image upload failed (${xhr.status}). Check your Cloudinary preset settings.`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading image to Cloudinary.'));
    xhr.send(formData);
  });
}
