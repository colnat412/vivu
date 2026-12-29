export interface BankAccount {
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  qrUploadId: string | null;
  qrUrl: string | null;
}

const banks: Record<string, string> = {
  VCB: 'Vietcombank', ICB: 'VietinBank', BIDV: 'BIDV', VBA: 'Agribank',
  MB: 'MB Bank', TCB: 'Techcombank', ACB: 'ACB', VPB: 'VPBank',
  TPB: 'TPBank', STB: 'Sacombank', HDB: 'HDBank', VIB: 'VIB',
  SHB: 'SHB', EIB: 'Eximbank', MSB: 'MSB', OCB: 'OCB', LPB: 'LPBank', SEAB: 'SeABank',
};

export const bankOptions = Object.entries(banks).map(([value, label]) => ({
  value, label, searchText: label === value ? label : `${label} (${value})`,
}));

export const bankName = (code: string) => banks[code] ?? code;

// Strip metadata before uploading and keep screenshots readable without sending full camera photos.
export async function prepareQrImage(file: File): Promise<File> {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 1600 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image conversion unavailable');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.94));
    if (!blob) throw new Error('Invalid image');
    return new File([blob], 'qr.jpg', { type: blob.type });
  } finally {
    image.close();
  }
}
