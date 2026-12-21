export function paymentReady(service) {
  return Boolean(service && typeof service.upiId === 'string' && service.upiId.trim() &&
    typeof service.upiName === 'string' && service.upiName.trim() &&
    Number.isFinite(service.bookingFee) && service.bookingFee > 0);
}

export function makePaymentLink(service, customerName) {
  const name = customerName.trim().replace(/\s+/g, ' ');
  if (!name || !paymentReady(service)) return null;
  const params = new URLSearchParams({
    pa: service.upiId.trim(),
    pn: service.upiName.trim(),
    am: service.bookingFee.toFixed(2),
    cu: 'INR',
    tn: `H Company - ${service.name} - ${name}`,
  });
  return `upi://pay?${params.toString()}`;
}

export function telephoneLink(phone) {
  const normalized = phone.replace(/[\s().-]/g, '');
  return /^\+?[0-9]{6,15}$/.test(normalized) ? `tel:${normalized}` : null;
}

// A single image per service avoids accidentally using an older QR after a file-type change.
export function serviceQrImage(images, serviceId) {
  const matches = ['png', 'jpg', 'jpeg', 'webp'].map((extension) => images[`./qr-images/${serviceId}.${extension}`]).filter(Boolean);
  if (matches.length > 1) throw new Error('More than one QR image for this service');
  return matches[0] || null;
}
