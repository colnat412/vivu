'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Box } from '@mui/material';
import { AppDialog } from '@/base/components/ui';
import { financeFormPaperSx } from '@/base/theme/finance-form';
import SetBudgetForm from './SetBudgetForm';
import type { SetBudgetPayload, TripBudgetSummary } from '../types';

export interface SetBudgetDialogProps {
  open: boolean;
  summary: TripBudgetSummary | null;
  tripCurrency?: string;
  isLoading?: boolean;
  onClose: () => void;
  onSubmit: (payload: SetBudgetPayload) => void;
}

const SetBudgetDialog = ({
  open,
  summary,
  tripCurrency = 'VND',
  isLoading = false,
  onClose,
  onSubmit,
}: SetBudgetDialogProps) => {
  const t = useTranslations('expense');
  const formId = useId();
  const [footer, setFooter] = useState<HTMLDivElement | null>(null);

  return (
    <AppDialog
      protectChanges
      mobilePresentation="sheet"
      headerNavigation="close"
      titleAlign="left"
      open={open}
      onClose={onClose}
      closeDisabled={isLoading}
      title={t('dialog.setBudgetTitle')}
      paperSx={financeFormPaperSx}
      maxWidth="sm"
      actions={<Box ref={setFooter} sx={{ width: '100%' }} />}
      mobileCloseLabel={t('form.cancel')}
    >
      <SetBudgetForm
        key={open ? 'open' : 'closed'}
        footer={footer}
        summary={summary}
        tripCurrency={tripCurrency}
        isLoading={isLoading}
        onSubmit={onSubmit}
        formId={formId}
      />
    </AppDialog>
  );
};

export default SetBudgetDialog;
