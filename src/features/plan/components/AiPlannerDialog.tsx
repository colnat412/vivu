'use client';

import { useId } from 'react';
import { Box, Stack, Typography } from '@mui/material';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import { formatCurrency } from '@/base/utils';
import { useLocale, useTranslations } from 'next-intl';
import { AppButton, AppDialog } from '@/base/components/ui';
import AiPlannerFields from '@/features/ai/components/AiPlannerFields';
import useAiPlannerForm from '@/features/ai/hooks/useAiPlannerForm';

interface AiPlannerDialogProps {
  open: boolean;
  onClose: () => void;
  tripId: string | number;
  initialDestination?: string;
  initialDays?: number;
  initialPeople?: number;
  currency?: string;
  onSuccess?: () => void;
  onError?: (message: string) => void;
}
const AiPlannerDialogContent = ({ open, onClose, tripId, initialDestination = '', initialDays = 3,
  initialPeople = 2, currency = 'VND', onSuccess }: AiPlannerDialogProps) => {
  const t = useTranslations('aiPlanner');
  const locale = useLocale();
  const formId = useId();
  const form = useAiPlannerForm({ tripId, destination: initialDestination, days: initialDays, initialPeople, currency });
  const handleClose = () => {
    if (form.pending) return;
    form.reset();
    onClose();
  };
  return <AppDialog mobilePresentation="sheet" surface="liquid" titleAlign="left" headerNavigation="close" showSheetClose
    protectChanges hasUnsavedChanges={form.dirty}
    open={open} closeDisabled={form.pending} onClose={handleClose} title={t('title')}
    icon={<AutoAwesomeRoundedIcon />} maxWidth="sm"
    paperSx={{ '& .MuiDialogActions-root': { borderTop: 1, borderColor: 'divider', pt: 1.5 } }}
    actions={<Stack direction="row" useFlexGap sx={{ width: '100%', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
      <Box sx={{ flex: '1 1 130px', minWidth: 0 }}>
        <Typography sx={{ fontSize: 15, fontWeight: 700, overflowWrap: 'anywhere' }}>
          {form.values.budget == null ? '—' : formatCurrency(form.values.budget, currency, locale)}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {t('tripSummary', { days: initialDays, people: form.values.people ?? 0 })}
        </Typography>
      </Box>
      <AppButton intent="primary" type="submit" form={formId} sx={{ flex: '1 1 150px', minHeight: 46, px: 1 }}
        disabled={form.pending || form.errors.destination || form.errors.days}
        startIcon={form.pending ? undefined : <AutoAwesomeRoundedIcon />}>
        {t(form.pending ? 'pendingCta' : 'generateCta')}
      </AppButton>
    </Stack>}>
    <Box component="form" id={formId} noValidate sx={{ pt: 1 }} onSubmit={async event => {
      event.preventDefault();
      if (await form.submit()) { onSuccess?.(); onClose(); }
    }}>
      <AiPlannerFields compact form={form} tripId={tripId} destination={initialDestination} days={initialDays} currency={currency} />
    </Box>
  </AppDialog>;
};
const AiPlannerDialog = (props: AiPlannerDialogProps) => <AiPlannerDialogContent
  key={JSON.stringify([props.open, props.tripId, props.initialDestination, props.initialDays, props.initialPeople, props.currency])} {...props} />;
export default AiPlannerDialog;
