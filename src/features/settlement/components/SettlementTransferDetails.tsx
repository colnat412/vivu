'use client';

import { useEffect, useRef, useState } from 'react';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import QrCodeRoundedIcon from '@mui/icons-material/QrCodeRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { bankName } from '@/features/user/bankAccount';
import { useBankAccount } from '@/features/user/hooks/useBankAccount';
import { AppDialog, AppToast, AppLoadingIndicator } from '@/base/components/ui';
import { compactTouchTarget, interactionTransition } from '@/base/theme/interactions';
import { tonalSurface } from '@/base/theme/surfaces';

interface SettlementTransferDetailsProps {
  tripId: string;
  recipientId: string;
  canViewAccount: boolean;
  ownAccount: boolean;
  amount: string;
  onRecord?: () => void;
}

export default function SettlementTransferDetails({ onRecord, canViewAccount, ...props }: SettlementTransferDetailsProps) {
  const t = useTranslations('settlement');
  return (
    <Box sx={theme => ({
      ...tonalSurface(theme, 6), borderRadius: 'var(--app-radius-control)',
      display: 'flex', alignItems: 'center', gap: 0.5, pl: 1.5, pr: 0.75, py: 0.5, minHeight: 44, ml: { xs: 0, sm: '38px' },
    })}>
      {canViewAccount ? <RecipientAccount {...props} /> : (
        <Typography variant="body2" sx={{ flex: 1, minWidth: 0, fontSize: 13 }}>{t('privateAccount')}</Typography>
      )}
      {onRecord && (
        <Tooltip title={t('settleBtn')}>
          <IconButton data-liquid-skip color="primary" aria-label={t('settleBtn')} onClick={onRecord} sx={{ width: 44, height: 44 }}>
            <CheckCircleRoundedIcon />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}

function RecipientAccount({ tripId, recipientId, ownAccount, amount }: Omit<SettlementTransferDetailsProps, 'canViewAccount' | 'onRecord'>) {
  const t = useTranslations('settlement');
  const query = useBankAccount(ownAccount ? undefined : { tripId, recipientId });
  const [failedQr, setFailedQr] = useState<string>();
  const [showQr, setShowQr] = useState(false);
  const [copyResult, setCopyResult] = useState<'copied' | 'copyFailed'>();
  const resetCopy = useRef<number | undefined>(undefined);
  const copied = copyResult === 'copied';
  useEffect(() => () => window.clearTimeout(resetCopy.current), []);

  const retryButton = query.isFetching ? <AppLoadingIndicator /> : (
    <Tooltip title={t('bankRetry')}>
      <IconButton data-liquid-skip color="primary" aria-label={t('bankRetry')} sx={{ width: 44, height: 44 }}
        onClick={() => void query.refetch().then(() => setFailedQr(undefined)).catch(() => undefined)}>
        <RefreshRoundedIcon />
      </IconButton>
    </Tooltip>
  );

  if (query.error) return <Box sx={{ flex: 1 }}>{retryButton}</Box>;
  if (!query.data || query.isStale) return <Box sx={{ flex: 1 }}><AppLoadingIndicator /></Box>;
  const account = query.data.data;
  if (!account) return <Typography variant="body2" sx={{ flex: 1, minWidth: 0, fontSize: 13 }}>{t(ownAccount ? 'addAccount' : 'noAccount')}</Typography>;
  const { bankCode, accountNumber, accountHolder, qrUrl } = account;
  const copyNumber = async () => {
    try {
      await navigator.clipboard.writeText(accountNumber);
      window.clearTimeout(resetCopy.current);
      setCopyResult('copied');
      resetCopy.current = window.setTimeout(() => setCopyResult(undefined), 1800);
    } catch {
      window.clearTimeout(resetCopy.current);
      setCopyResult('copyFailed');
    }
  };

  return (
    <>
      <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{accountHolder}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.5,
          fontSize: 14, fontWeight: 600, color: 'text.primary' }}>
          <span>{bankName(bankCode)}</span>
          <Box component="span" aria-hidden sx={{ color: 'text.secondary' }}>·</Box>
          <Box sx={{ display: 'inline-flex', alignItems: 'center', minWidth: 0 }}>
            <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>{accountNumber}</Box>
            <Tooltip title={t(copied ? 'copied' : 'copyAccount')}>
              <IconButton data-liquid-skip onClick={copyNumber} aria-label={t(copied ? 'copied' : 'copyAccount')}
                sx={theme => ({
                  ...compactTouchTarget, width: 36, height: 28, p: 0, display: 'grid', placeItems: 'center',
                  '& svg': { gridArea: '1 / 1', fontSize: 17, ...interactionTransition(theme, ['opacity', 'transform']) },
                })}>
                <ContentCopyRoundedIcon color="primary" sx={{ opacity: copied ? 0 : 1, transform: copied ? 'scale(0.5)' : 'scale(1)' }} />
                <CheckRoundedIcon color="success" sx={{ opacity: copied ? 1 : 0, transform: copied ? 'scale(1.2)' : 'scale(0.5)' }} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>
      {qrUrl && (
        <Tooltip title={t('qr')}>
          <IconButton data-liquid-skip color="primary" aria-label={t('qr')} aria-haspopup="dialog"
            onClick={() => setShowQr(true)} sx={{ width: 44, height: 44 }}>
            <QrCodeRoundedIcon />
          </IconButton>
        </Tooltip>
      )}
      {qrUrl && (
        <AppDialog open={showQr} onClose={() => setShowQr(false)} title={t('qr')} mobilePresentation="sheet" maxWidth="xs">
          <Stack sx={{ alignItems: 'center', textAlign: 'center', overflowWrap: 'anywhere' }} spacing={1}>
            <Typography sx={{ fontWeight: 600 }}>{accountHolder}</Typography>
            <Typography variant="body2" color="text.secondary">{bankName(bankCode)} · {accountNumber}</Typography>
            {failedQr === qrUrl ? retryButton : (
              <Image unoptimized src={qrUrl} alt={t('qr')} width={320} height={320} onError={() => setFailedQr(qrUrl)}
                style={{ width: '100%', maxWidth: 360, height: 'auto', maxHeight: '50dvh', objectFit: 'contain' }} />
            )}
            <Typography sx={{ fontSize: 20, fontWeight: 700 }}>{amount}</Typography>
            <Typography variant="caption" color="text.secondary">{t('verifyQr')}</Typography>
          </Stack>
        </AppDialog>
      )}
      <AppToast open={copyResult === 'copyFailed'} onClose={() => setCopyResult(undefined)}
        severity="error" message={t('copyFailed')} />
    </>
  );
}
