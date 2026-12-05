/** Resizes and compresses an image in the browser. Uses WebP when supported, otherwise JPEG. */
export function compressImage(file: File, maxWidth = 1200, quality = 0.8): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const src = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(src);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("Canvas not supported"));
      ctx.drawImage(img, 0, 0, width, height);
      const done = (blob: Blob | null) => (blob ? resolve(blob) : reject(new Error("Compression failed")));
      canvas.toBlob((webp) => {
        if (webp && webp.type === "image/webp") done(webp);
        else canvas.toBlob(done, "image/jpeg", quality);
      }, "image/webp", quality);
    };
    img.onerror = () => {
      URL.revokeObjectURL(src);
      reject(new Error("Failed to load image"));
    };
    img.src = src;
  });
}
