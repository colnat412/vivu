'use client';

import { useRef } from 'react';
import { axiosDelete, axiosPut, type ApiResponse } from '@/base/api';
import { useMutationRequest, useQueryGet, useUploadFile } from '@/base/hooks';
import { useUserContext } from '../context/UserContext';
import type { BankAccount } from '../bankAccount';

const mine = '/users/me/bank-account';

export function useBankAccount(payment?: { tripId: string; recipientId: string }) {
  const { user } = useUserContext();
  const endPoint = payment ? `/trip/${payment.tripId}/settlement/bank-account/${payment.recipientId}` : mine;
  return useQueryGet<ApiResponse<BankAccount | null>>({
    queryKey: ['bank-account', user?.id, endPoint], endPoint, enabled: !!user,
  });
}

export function useSaveBankAccount() {
  const upload = useUploadFile();
  const pending = useRef<{ source: File | string; id: string } | null>(null);
  return useMutationRequest<ApiResponse<null>, { account: BankAccount; file: File | null } | null>({
    mutationKey: ['user', 'bank-account'],
    mutationFn: async value => {
      if (!value) return axiosDelete(mine, undefined);
      const { bankCode, accountNumber, accountHolder, qrUrl, qrUploadId } = value.account;
      // A legacy database image moves to Cloudinary the next time its owner saves.
      const source = value.file ?? (qrUrl?.startsWith('data:image/jpeg;base64,') ? qrUrl : null);
      let id = qrUploadId;
      if (source) {
        if (pending.current?.source !== source) {
          const file = typeof source === 'string'
            ? new File([await (await fetch(source)).blob()], 'qr.jpg', { type: 'image/jpeg' })
            : source;
          const result = await upload.mutateAsync({ file, purpose: 'BANK_QR' });
          pending.current = { source, id: result.data.uploadId };
        }
        id = pending.current.id;
      }
      return axiosPut(mine, { bankCode, accountNumber, accountHolder, qrUploadId: id });
    },
  });
}
