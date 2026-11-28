import QRCode from 'qrcode';

/**
 * Compresses an image file (e.g. logo) to under 100KB using an offscreen HTML canvas.
 * Returns Base64 JPEG string.
 */
export async function compressImageToMax100KB(file: File): Promise<string> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!file || !file.type || !allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type. Please upload a JPG, PNG, or WebP image.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Scale down if image is larger than 600x600 px (plenty for high-res vector PDF logo)
        const maxDimension = 600;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }

        // Draw with white background to ensure transparent PNGs don't become black
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Progressively compress until size is under 90KB (safe margin below 100KB)
        let quality = 0.85;
        let base64 = canvas.toDataURL('image/jpeg', quality);

        while (base64.length * 0.75 > 90 * 1024 && quality > 0.2) {
          quality -= 0.1;
          base64 = canvas.toDataURL('image/jpeg', quality);
        }

        resolve(base64);
      };
      img.onerror = () => reject(new Error('Failed to load image for compression'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Generates dynamic UPI payment string:
 * upi://pay?pa=ID&pn=Name&am=AdvanceAmount&cu=INR&tn=Quotation
 * and returns Data URL PNG image of the QR code.
 */
export async function generateUpiQrDataUrl(params: {
  upiId: string;
  payeeName: string;
  amountInPaise?: number;
  note?: string;
}): Promise<string | null> {
  if (!params.upiId || !params.upiId.trim()) return null;

  const pa = encodeURIComponent(params.upiId.trim());
  const pn = encodeURIComponent(params.payeeName.trim() || 'Contractor');
  let upiUrl = `upi://pay?pa=${pa}&pn=${pn}&cu=INR`;

  if (params.amountInPaise && params.amountInPaise > 0) {
    const amountRupees = (params.amountInPaise / 100).toFixed(2);
    upiUrl += `&am=${amountRupees}`;
  }

  if (params.note) {
    upiUrl += `&tn=${encodeURIComponent(params.note)}`;
  }

  try {
    const qrDataUrl = await QRCode.toDataURL(upiUrl, {
      width: 160,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });
    return qrDataUrl;
  } catch (err) {
    console.error('Failed to generate UPI QR code:', err);
    return null;
  }
}
