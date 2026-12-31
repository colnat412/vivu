'use client';

import { useId, useState, type MouseEvent, type ReactNode } from 'react';
import { Box, FormHelperText, Stack, Typography } from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import AppTimeWheel from './AppTimeWheel';
import { useTranslations } from 'next-intl';
import AppSegmentedControl from './AppSegmentedControl';
import AppButton from './AppButton';
import AppDialog from './AppDialog';
import AppPickerField from './AppPickerField';
import { formatPickerTimeRange, isTimeRangeValid, parsePickerTime, type TimeRange } from '@/base/utils/time';

interface AppTimePickerContextParams {
    value: string;
    onOpen: () => void;
    open: boolean;
    dialogId: string;
    disabled?: boolean;
  }

interface CommonTimePickerProps {
  label: string;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  // Thay ô nhập mặc định bằng nút tuỳ ý (ví dụ nhãn giờ trên thẻ hoạt động).
  renderTrigger?: (context: AppTimePickerContextParams) => ReactNode;
}

export interface AppTimePickerSingleProps extends CommonTimePickerProps {
  mode?: 'single'; value: string; onChange: (value: string) => void;
}

export interface AppTimePickerRangeProps extends CommonTimePickerProps {
  mode: 'range'; value: TimeRange; onChange: (value: TimeRange) => void;
}

export type AppTimePickerProps = AppTimePickerSingleProps | AppTimePickerRangeProps;

const AppTimePicker = (props: AppTimePickerProps) => {
  const { label, disabled, required = false, error, helperText, renderTrigger } = props;
  const t = useTranslations('timePicker');
  const dialogId = useId();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<TimeRange>(['', '']);
  const [active, setActive] = useState<0 | 1>(0);
  const range = props.mode === 'range';
  const valid = range ? isTimeRangeValid(draft, required)
    : (!required && !draft[0]) || !!parsePickerTime(draft[0]);
  const invalidOrder = !!draft[0] && !!draft[1] && draft[1] < draft[0];

  const openPicker = () => {
    if (disabled) return;
    setDraft(props.mode === 'range' ? [...props.value] : [props.value, '']);
    setActive(0);
    setOpen(true);
  };
  const apply = () => {
    if (!valid || disabled) return;
    if (props.mode === 'range') props.onChange(draft);
    else props.onChange(draft[0]);
    setOpen(false);
  };
  const clearActive = (event: MouseEvent<HTMLButtonElement>) => {
    setDraft(previous => active === 0 ? ['', previous[1]] : [previous[0], '']);
    // Clearing disables this button. Keep focus inside the popup so Escape
    // and keyboard navigation continue working instead of falling to <body>.
    event.currentTarget.closest<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true });
  };

  return (
    <>
      <Box sx={{ minWidth: 0 }}>
        {renderTrigger ? renderTrigger({
          value: props.mode === 'range' ? formatPickerTimeRange(props.value) : props.value,
          onOpen: openPicker,
          open,
          dialogId,
          disabled,
        }) : (
          <AppPickerField
            label={label}
            value={props.mode === 'range' ? formatPickerTimeRange(props.value) : props.value}
            placeholder={range ? t('rangePlaceholder') : t('placeholder')}
            disabled={disabled}
            required={required}
            error={error}
            helperText={helperText}
            open={open}
            dialogId={dialogId}
            onOpen={openPicker}
            icon={<AccessTimeRoundedIcon color="action" />}
          />
        )}
      </Box>
      <AppDialog open={open} onClose={() => setOpen(false)} title={label}
        mobilePresentation="dialog" headerNavigation="close" titleAlign="left"
        paperSx={{ maxWidth: 340, width: '100%' }}
        actions={<Box sx={{ display: 'flex', gap: 1, width: '100%' }}>
          {!required && <AppButton intent="text" size="small" onClick={clearActive}
            aria-label={t(range ? active === 0 ? 'clearStart' : 'clearEnd' : 'clear')}
            disabled={disabled || !draft[active]} sx={{ flex: 1, minWidth: 0, minHeight: 42, fontSize: 14, px: 1 }}>{t('clear')}</AppButton>}
          <AppButton onClick={apply} size="small" disabled={!valid || disabled}
            sx={{ flex: 1, minWidth: 0, minHeight: 42, fontSize: 14, px: 1 }}>{t('apply')}</AppButton>
        </Box>}
      >
        {open && (
          <Stack id={dialogId} spacing={1} sx={{ minWidth: 0 }}>
            {range && (
              <AppSegmentedControl<0 | 1>
                value={active}
                onChange={setActive}
                label={t('rangeLabel')}
                disabled={disabled}
                buttonSx={{ minHeight: 32, px: 0.5, py: 0.25 }}
                options={([0, 1] as const).map(index => ({
                  value: index,
                  ariaLabel: t(index === 0 ? 'start' : 'end'),
                  label: <Stack direction="row" spacing={0.5} sx={{ minWidth: 0, alignItems: 'center' }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{draft[index] || '--:--'}</Typography>
                  </Stack>,
                }))}
              />
            )}
            <AppTimeWheel key={active} value={draft[active]} hours={t('hours')} minutes={t('minutes')}
              disabled={disabled} onChange={time => setDraft(previous =>
                active === 0 ? [time, previous[1]] : [previous[0], time])} />
            {invalidOrder && <FormHelperText error role="alert">{t('invalidOrder')}</FormHelperText>}
          </Stack>
        )}
      </AppDialog>
    </>
  );
};

export default AppTimePicker;
