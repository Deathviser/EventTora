const QRCode = require('qrcode');
const crypto = require('crypto');

/**
 * Generate a QR code for a ticket.
 * Encodes ticketId + bookingReference + a hash for integrity.
 * Returns { qrData, qrCode } where qrCode is a base64 data URI.
 */
const generateQR = async (ticketId, bookingReference) => {
  const ts = Date.now();
  const payload = {
    ticketId: ticketId.toString(),
    bookingRef: bookingReference,
    ts
  };

  // Create a deterministic signature string
  const signatureInput = `${payload.ticketId}|${payload.bookingRef}|${payload.ts}`;

  // Create HMAC for integrity verification
  const hash = crypto
    .createHmac('sha256', process.env.JWT_SECRET || 'ems-qr-secret')
    .update(signatureInput)
    .digest('hex')
    .substring(0, 12);

  const qrData = JSON.stringify({ ...payload, hash });

  // Generate QR code as data URI
  const qrCode = await QRCode.toDataURL(qrData, {
    width: 300,
    margin: 2,
    color: {
      dark: '#1a1a2e',
      light: '#ffffff'
    },
    errorCorrectionLevel: 'H'
  });

  return { qrData, qrCode };
};

/**
 * Verify QR code data integrity.
 */
const verifyQRData = (qrDataString) => {
  try {
    const data = JSON.parse(qrDataString);
    const { ticketId, bookingRef, ts, hash } = data;

    if (!ticketId || !bookingRef || !ts || !hash) {
      return { valid: false, ticketId: null, bookingRef: null };
    }

    // Reconstruct deterministic signature input
    const signatureInput = `${ticketId}|${bookingRef}|${ts}`;

    const expectedHash = crypto
      .createHmac('sha256', process.env.JWT_SECRET || 'ems-qr-secret')
      .update(signatureInput)
      .digest('hex')
      .substring(0, 12);

    return {
      valid: hash === expectedHash,
      ticketId,
      bookingRef
    };
  } catch {
    return { valid: false, ticketId: null, bookingRef: null };
  }
};

module.exports = { generateQR, verifyQRData };
