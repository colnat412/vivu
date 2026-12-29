'use client';

import type { ReactNode } from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
import { settlementListStyles as styles } from './settlement-row.styles';

interface SettlementListRowProps {
  avatar: ReactNode;
  title: ReactNode;
  amount: string;
  status?: ReactNode;
  action?: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  disclosure?: { label: string; expanded: boolean; onToggle: () => void };
}

const SettlementListRow = ({ avatar, title, amount, status, action, subtitle, children, disclosure }: SettlementListRowProps) => {
  const content = (
    <>
      {avatar}
      <Box sx={styles.identity}>
        <Typography sx={styles.name}>{title}</Typography>
        {subtitle && <Box sx={styles.secondary}>{subtitle}</Box>}
      </Box>
      <Box sx={{ ...styles.trailing, ...(action && { flexWrap: 'nowrap', maxWidth: '70%' }) }}>
        {status}
        {action}
        <Typography sx={styles.amount}>{amount}</Typography>
      </Box>
    </>
  );

  return (
    <Box role="listitem" sx={styles.item}>
      {disclosure ? (
        <ButtonBase
          component="div"
          disableRipple
          aria-label={disclosure.label}
          aria-expanded={disclosure.expanded}
          onClick={disclosure.onToggle}
          sx={{
            ...styles.row, color: 'text.primary', borderRadius: 'var(--app-radius-control)',
            '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' },
          }}
        >
          {content}
        </ButtonBase>
      ) : (
        <Box sx={{ ...styles.row, ...(action && { py: 0 }) }}>{content}</Box>
      )}
      {children && <Box sx={styles.details}>{children}</Box>}
    </Box>
  );
};

export default SettlementListRow;
