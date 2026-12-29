'use client';

import { useState, type FormEvent } from 'react';
import { Alert, Stack, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { AppButton, AppConfirmDialog, AppDialog, AppErrorState, AppImageUploader, AppLoadingState,
  AppSelect, AppTextField } from '@/base/components/ui';
import useDialogDraft from '@/base/hooks/use-dialog-draft';
import { bankOptions, prepareQrImage, type BankAccount } from '../bankAccount';
import { useBankAccount, useSaveBankAccount } from '../hooks/useBankAccount';

interface DialogProps {
  onClose: () => void;
  onSaved: (deleted: boolean) => void;
}

export default function BankAccountDialog({ onClose, onSaved }: DialogProps) {
  const t = useTranslations('bankAccount');
  const query = useBankAccount();
  const [busy, setBusy] = useState(false);
  return (
    <AppDialog open title={t('title')} onClose={onClose} closeDisabled={busy} protectChanges maxWidth="xs">
      {query.error && !query.data ? (
        <AppErrorState compact status={query.error.status} onRetry={query.refetch} />
      ) : !query.data || query.isStale ? <AppLoadingState local /> : (
        <BankAccountForm initial={query.data.data} onBusy={setBusy} onSaved={onSaved} />
      )}
    </AppDialog>
  );
}

function BankAccountForm({ initial, onBusy, onSaved }: {
  initial: BankAccount | null;
  onBusy: (value: boolean) => void;
  onSaved: DialogProps['onSaved'];
}) {
  const t = useTranslations('bankAccount');
  const save = useSaveBankAccount();
  const [account, setAccount] = useState<BankAccount>(initial ?? {
    bankCode: '', accountNumber: '', accountHolder: '', qrUploadId: null, qrUrl: null,
  });
  const [file, setFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<'imageError' | 'saveError'>();
  const [qrCleared, setQrCleared] = useState(false);
  const busy = save.isPending || converting;
  const validNumber = /^[0-9]{4,30}$/.test(account.accountNumber);
  const holder = account.accountHolder.trim();
  const validHolder = !!holder && holder.length <= 100 && !/[\p{Cc}\p{Cf}]/u.test(holder);
  useDialogDraft(() => ({ account, hasNewQr: !!file }));

  const changeDestination = (field: 'bankCode' | 'accountNumber', value: string) => {
    if (value === account[field]) return;
    if (account.qrUrl || file) setQrCleared(true);
    setFile(null);
    setAccount({ ...account, [field]: value, qrUploadId: null, qrUrl: null });
  };

  const chooseQr = async (file: File | null) => {
    setError(undefined);
    setConverting(true);
    onBusy(true);
    try {
      setFile(file ? await prepareQrImage(file) : null);
      setAccount(current => ({ ...current, qrUploadId: null, qrUrl: null }));
      setQrCleared(false);
    } catch {
      setError('imageError');
    } finally {
      setConverting(false);
      onBusy(false);
    }
  };

  const persist = async (value: BankAccount | null) => {
    if (busy) return;
    onBusy(true);
    setError(undefined);
    try {
      await save.mutateAsync(value ? { account: value, file } : null);
      onSaved(value === null);
    } catch {
      setConfirm(false);
      setError('saveError');
    } finally {
      onBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSubmitted(true);
    if (account.bankCode && validNumber && validHolder) void persist({ ...account, accountHolder: holder });
  };

  return (
    <Stack component="form" noValidate onSubmit={submit} spacing={2} useFlexGap>
      <AppSelect label={t('bank')} options={bankOptions} searchable mobilePresentation="dropdown"
        searchPlaceholder={t('search')} required disabled={busy} value={account.bankCode}
        onChange={event => changeDestination('bankCode', String(event.target.value))}
        error={submitted && !account.bankCode} helperText={submitted && !account.bankCode ? t('chooseBank') : undefined} />
      <AppTextField label={t('number')} required disabled={busy} value={account.accountNumber}
        slotProps={{ htmlInput: { inputMode: 'numeric', autoComplete: 'off' } }}
        onChange={event => changeDestination('accountNumber', event.target.value.replace(/\s/g, ''))}
        error={submitted && !validNumber} helperText={submitted && !validNumber ? t('invalidNumber') : undefined} />
      <AppTextField label={t('holder')} required disabled={busy} value={account.accountHolder}
        onChange={event => setAccount({ ...account, accountHolder: event.target.value })}
        error={submitted && !validHolder} helperText={submitted && !validHolder ? t('invalidHolder') : undefined} />
      <Stack spacing={0.75}>
        <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{t('qr')}</Typography>
        <AppImageUploader variant="receipt" compact previewSelection={false} alt={t('qr')}
          src={account.qrUrl} file={file ?? undefined} onChange={chooseQr}
          disabled={busy || !account.bankCode || !validNumber} loading={converting} />
        {qrCleared && <Typography variant="caption" color="warning.main">{t('qrCleared')}</Typography>}
      </Stack>
      <Typography variant="caption" color="text.secondary">{t('visibility')}</Typography>
      {error && <Alert severity="error">{t(error)}</Alert>}
      <AppButton type="submit" disabled={busy} loading={save.isPending && !confirm}>{t('save')}</AppButton>
      {initial && <AppButton intent="text" disabled={busy} onClick={() => setConfirm(true)}
        sx={{ color: 'error.main' }}>{t('remove')}</AppButton>}
      {confirm && <AppConfirmDialog open onClose={() => setConfirm(false)} title={t('remove')}
        description={t('removeConfirm')} confirmText={t('remove')} loading={save.isPending}
        onConfirm={() => persist(null)} />}
    </Stack>
  );
}
