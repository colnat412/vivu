'use client';

import { financeFormSx } from '@/base/theme/finance-form';
import useDialogDraft from '@/base/hooks/use-dialog-draft';

import { createPortal } from 'react-dom';
import React, { useMemo, useState } from 'react';
import { Box, Stack, Typography, Divider } from '@mui/material';
import { useLocale, useTranslations } from 'next-intl';
import { AppButton, AppLinearProgress, AppNumberInput } from '@/base/components/ui';
import { TRIP_CATEGORIES } from '@/base/constants';
import { formatCurrency } from '@/base/utils';
import type {
  ExpenseCategory,
  SetBudgetPayload,
  TripBudgetSummary,
} from '../types';



const CATEGORY_KEYS = TRIP_CATEGORIES;

export interface SetBudgetFormProps {
  summary: TripBudgetSummary | null;
  tripCurrency?: string;
  isLoading?: boolean;
  onSubmit: (payload: SetBudgetPayload) => void;
  formId: string;
  footer: HTMLDivElement | null;
}

const SetBudgetForm = ({
  summary,
  tripCurrency = 'VND',
  isLoading = false,
  onSubmit,
  formId,
  footer,
}: SetBudgetFormProps) => {
  const tDialog = useTranslations('expense.dialog');
  const locale = useLocale();
  const tForm = useTranslations('expense.form');
  const tCat = useTranslations('expense.categories');

  const categories = useMemo(
    () =>
      CATEGORY_KEYS.map((key) => ({
        key,
        label: tCat(key),
      })),
    [tCat],
  );

  const [totalBudget, setTotalBudget] = useState(
    summary?.totalBudget !== undefined && summary?.totalBudget !== null
      ? String(summary.totalBudget)
      : '',
  );

  const initialCategoryLimits: Partial<Record<ExpenseCategory, string>> = {};
  if (summary?.categoryBreakdown) {
    summary.categoryBreakdown.forEach((item) => {
      if (item.limitAmount > 0) {
        initialCategoryLimits[item.category] = String(item.limitAmount);
      }
    });
  }

  const [categoryLimits, setCategoryLimits] = useState<
    Partial<Record<ExpenseCategory, string>>
  >(initialCategoryLimits);
  const [manualTotal, setManualTotal] = useState(Boolean(summary && summary.totalBudget > 0));

  useDialogDraft(() => ({ totalBudget, categoryLimits }));

  const [error, setError] = useState<string | undefined>();

  const handleCategoryChange = (key: ExpenseCategory, val: string) => {
    const updatedLimits: Partial<Record<ExpenseCategory, string>> = {
      ...categoryLimits,
      [key]: val,
    };
    setCategoryLimits(updatedLimits);

    const calculatedTotal = Object.values(updatedLimits).reduce<number>(
      (sum, limitVal) => {
        if (!limitVal) return sum;
        const n = Number(limitVal);
        return !isNaN(n) && n > 0 ? sum + n : sum;
      },
      0,
    );

    if (!manualTotal) setTotalBudget(calculatedTotal > 0 ? String(calculatedTotal) : '');
    if (error) setError(undefined);
  };

  const numericTotalBudget = useMemo(() => {
    if (!totalBudget || isNaN(Number(totalBudget))) return 0;
    return Math.max(0, Number(totalBudget));
  }, [totalBudget]);

  const allocatedTotal = useMemo(() => {
    return Object.values(categoryLimits).reduce<number>((sum, val) => {
      if (!val) return sum;
      const n = Number(val);
      return !isNaN(n) && n > 0 ? sum + n : sum;
    }, 0);
  }, [categoryLimits]);

  const remainingToAllocate = numericTotalBudget - allocatedTotal;
  const isOverAllocated = remainingToAllocate < 0;
  const diffAmount = Math.abs(remainingToAllocate);
  const allocatedRatio = numericTotalBudget > 0 ? allocatedTotal / numericTotalBudget : 0;
  const allocatedPercent = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(allocatedRatio);
  const allocationTone = isOverAllocated ? 'error' : remainingToAllocate > 0 ? 'warning' : numericTotalBudget ? 'success' : 'inherit';
  const allocationMessage = isOverAllocated
    ? tDialog('warningOverAllocated', { amount: formatCurrency(diffAmount, tripCurrency, locale) })
    : remainingToAllocate > 0
      ? tDialog('remainingUnallocated', { amount: formatCurrency(remainingToAllocate, tripCurrency, locale) })
      : tDialog('exactAllocated');

  const overLabel = isOverAllocated && diffAmount >= 1_000_000
    ? tDialog('warningOverAllocated', {
        amount: new Intl.NumberFormat(locale, { notation: 'compact', compactDisplay: 'long', maximumFractionDigits: 1 })
          .format(diffAmount) + ' ' + tripCurrency,
      })
    : allocationMessage;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (isOverAllocated) return;
    if (
      totalBudget.trim() === '' ||
      isNaN(Number(totalBudget)) ||
      Number(totalBudget) < 0
    ) {
      setError(tForm('errors.totalBudgetRequired'));
      return;
    }

    const parsedLimits: Partial<Record<ExpenseCategory, number>> = {};
    CATEGORY_KEYS.forEach((key) => {
      const val = categoryLimits[key];
      if (val !== undefined && val.trim() !== '') {
        const num = Number(val);
        if (!isNaN(num) && num >= 0) {
          parsedLimits[key] = num;
        }
      } else if (initialCategoryLimits[key]) {
        parsedLimits[key] = 0;
      }
    });

    onSubmit({
      totalBudget: Number(totalBudget),
      currency: tripCurrency,
      categoryLimits: parsedLimits,
    });
  };

  return (
    <Box
      component="form"
      id={formId}
      onSubmit={handleSubmit}
      noValidate
      sx={financeFormSx}
    >
      <Stack spacing={1} sx={{ minWidth: 0 }}>
        <AppNumberInput
          emphasis="primary"
          size="small"
          label={tDialog('totalBudgetLabel')}
          placeholder="0"
          currencySuffix={tripCurrency}
          value={totalBudget}
          onChange={(e) => {
            setTotalBudget(e.target.value);
            setManualTotal(e.target.value.trim() !== '');
            if (error) setError(undefined);
          }}
          error={Boolean(error) || isOverAllocated}
          helperText={error}
          disabled={isLoading}
        />
      </Stack>

      <Divider />

      <Typography
        sx={{
          fontSize: '13px',
          fontWeight: 600,
          color: 'text.primary',
        }}
      >
        {tDialog('categoryLimitsTitle')}
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        {categories.map((cat) => (
          <Box
            key={cat.key}
            sx={{
              flex: '1 1 calc(50% - 6px)',
              // Two columns when space permits; wrap on very narrow sheets.
              minWidth: 'min(148px, 100%)',
            }}
          >
            <AppNumberInput
              size="small"
              label={cat.label}
              disabled={isLoading}
              currencySuffix={tripCurrency}
              value={categoryLimits[cat.key] ?? ''}
              onChange={(e) => handleCategoryChange(cat.key, e.target.value)}
            />
          </Box>
        ))}
      </Box>

      {footer && createPortal(
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1.5, pt: 1.25, pb: 0.5, borderTop: 1, borderColor: 'divider' }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography component="div" variant="caption" noWrap title={isOverAllocated ? allocationMessage : undefined} sx={{ color: isOverAllocated ? 'error.main' : 'text.secondary',
                fontWeight: isOverAllocated ? 700 : 400 }} role="status"
              aria-label={numericTotalBudget || allocatedTotal ? allocationMessage : undefined}>
              {isOverAllocated ? overLabel : tDialog('allocationStatus')}
              {!isOverAllocated && numericTotalBudget > 0 && <Box component="span" sx={{ color: `${allocationTone}.dark`, fontWeight: 700 }}> · {allocatedPercent}</Box>}
            </Typography>
            <Typography sx={{ fontSize: 15, fontWeight: 700, overflowWrap: 'anywhere' }}>
              {formatCurrency(allocatedTotal, tripCurrency, locale)}
            </Typography>
            <AppLinearProgress value={allocatedRatio * 100} height={4} sx={{ mt: 0.5 }}
              barColor={allocationTone === 'inherit' ? 'action.disabled' : `${allocationTone}.main`}
              aria-label={tDialog('allocationStatus')} aria-valuetext={allocatedPercent} />
          </Box>
          <AppButton type="submit" form={formId} intent="primary" loading={isLoading} disabled={isOverAllocated}
            sx={{ width: '48%', minHeight: 46, px: 1 }} wrapLabel>
            {tDialog('saveBudget')}
          </AppButton>
        </Stack>, footer)}
    </Box>
  );
};

export default SetBudgetForm;
