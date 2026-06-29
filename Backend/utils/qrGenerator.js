const QRCode = require('qrcode');
const crypto = require('crypto');

/**
 * Generate a QR code for a ticket.
 * Encodes ticketId + bookingReference + a hash for integrity.
 * Returns { qrData, qrCode } where qrCode is a base64 data URI.
 */
const generateQR = async (ticketId, bookingReference) => {
  // Create a data payload to encode
  const payload = {
    ticketId: ticketId.toString(),
    bookingRef: bookingReference,
    ts: Date.now()
  };

  // Create a simple hash for integrity verification
  const hash = crypto
    .createHmac('sha256', process.env.JWT_SECRET || 'ems-qr-secret')
    .update(JSON.stringify(payload))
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
    const { hash, ...payload } = data;

    const expectedHash = crypto
      .createHmac('sha256', process.env.JWT_SECRET || 'ems-qr-secret')
      .update(JSON.stringify(payload))
      .digest('hex')
      .substring(0, 12);

    return {
      valid: hash === expectedHash,
      ticketId: data.ticketId,
      bookingRef: data.bookingRef
    };
  } catch {
    return { valid: false, ticketId: null, bookingRef: null };
  }
};

module.exports = { generateQR, verifyQRData };
