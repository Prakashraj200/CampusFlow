import QRCode from 'qrcode';
import type { ApprovalRequest } from '../types';

/**
 * Generates a deterministic, tamper-evident verification token for an approved OD/Leave pass.
 * Bound to request ID, reference number, register number, dates, and status.
 */
export function computePassSignature(request: ApprovalRequest): string {
  const payload = `${request.id}|${request.referenceNumber}|${request.registerNumber}|${request.startDate}|${request.endDate}|${request.status}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const partA = (h1 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  const partB = (h2 >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `SCT-OD-${partA}-${partB}`;
}

/**
 * Builds the compact structured verification payload encoded inside the QR code.
 */
export function buildQrPayload(request: ApprovalRequest): string {
  const sig = computePassSignature(request);
  return JSON.stringify({
    sys: 'CampusFlow-SCT',
    ref: request.referenceNumber,
    reg: request.registerNumber,
    name: request.studentName,
    type: request.type,
    org: request.organization || request.category,
    from: request.startDate,
    to: request.endDate,
    status: request.status,
    sig
  });
}

/**
 * Generates a crisp PNG Data URL for embedding in the digital QR pass and gate verifier.
 */
export async function generatePassQrDataUrl(request: ApprovalRequest, size: number = 220): Promise<string> {
  const payload = buildQrPayload(request);
  return QRCode.toDataURL(payload, {
    width: size,
    margin: 1,
    color: {
      dark: '#1F4D36',
      light: '#FFFFFF'
    },
    errorCorrectionLevel: 'M'
  });
}
