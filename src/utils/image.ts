/**
 * Optimizes Cloudinary image URLs with automatic format & quality delivery.
 * Passes through local/non-Cloudinary URLs untouched.
 */
export function optimizeImageUrl(url: string, width = 900): string {
  if (!url) return '/images/cat-chocolate.jpg';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    // Avoid double-transforming
    if (url.includes('/upload/f_auto')) return url;
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`);
  }
  return url;
}

/**
 * Validates an image file before upload.
 */
export function validateImageFile(file: File, maxSizeMB = 8): string | null {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) {
    return `${file.name}: Only JPG, PNG, and WebP images are supported.`;
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return `${file.name}: File must be smaller than ${maxSizeMB} MB.`;
  }
  return null;
}

/**
 * Client-side canvas compression for large images before uploading to Cloudinary.
 */
export async function compressImageFile(file: File, maxDimension = 1600, quality = 0.85): Promise<File> {
  if (file.size < 450 * 1024) return file; // Skip small files

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width <= maxDimension && height <= maxDimension) {
        resolve(file);
        return;
      }

      if (width > height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const compressed = new File([blob], file.name.replace(/\.\w+$/, '.webp'), {
            type: 'image/webp',
          });
          resolve(compressed);
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}
