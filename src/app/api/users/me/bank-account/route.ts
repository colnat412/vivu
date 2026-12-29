import type { NextRequest } from 'next/server';
import { forwardIdentity, identityError } from '@/base/api/server/identity';

const path = '/users/me/bank-account';

export function GET(request: NextRequest) {
  return forwardIdentity(request, path, 'GET');
}

export function DELETE(request: NextRequest) {
  return forwardIdentity(request, path, 'DELETE');
}

export async function PUT(request: NextRequest) {
  if (!request.cookies.get('access_token')?.value) return identityError(401, 'Unauthorized');
  if (Number(request.headers.get('content-length')) > 4096) return identityError(413, 'Request too large');
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return identityError(400, 'Invalid JSON');
  }
  // Reject old inline-image requests instead of silently clearing an existing QR.
  if (!body || typeof body !== 'object' || 'qrImage' in body || !('qrUploadId' in body)) {
    return identityError(400, 'Expected a QR upload ID or null');
  }
  return forwardIdentity(request, path, 'PUT', body);
}
