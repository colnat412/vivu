import type { NextRequest } from 'next/server';
import { forwardIdentity, identityError } from '@/base/api/server/identity';

export async function GET(request: NextRequest, context: { params: Promise<{ id: string; recipientId: string }> }) {
  const { id, recipientId } = await context.params;
  if (![id, recipientId].every(value => /^[a-zA-Z0-9_-]+$/.test(value))) return identityError(400, 'Invalid ID');
  return forwardIdentity(request, `/trip/${id}/settlement/bank-account/${recipientId}`, 'GET');
}
