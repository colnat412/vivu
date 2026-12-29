'use client';

import { useState } from 'react';
import { Avatar } from '@mui/material';
import TrendingFlatRoundedIcon from '@mui/icons-material/TrendingFlatRounded';
import { useLocale, useTranslations } from 'next-intl';
import { formatCurrency, getUserInitials } from '@/base/utils';
import { useUserContext } from '@/features/user/context/UserContext';
import type { SuggestedSettlement } from '../types';
import SettlementStatusChip from './SettlementStatusChip';
import { settlementListStyles as listStyles } from './settlement-row.styles';
import SettlementTransferDetails from './SettlementTransferDetails';
import SettlementListRow from './SettlementListRow';

export interface SuggestedSettlementCardProps {
  tripId: string;
  settlement: SuggestedSettlement;
  pending?: boolean;
  onSettle?: (settlement: SuggestedSettlement) => void;
}

const SuggestedSettlementCard = ({ tripId, settlement, onSettle, pending = false }: SuggestedSettlementCardProps) => {
  const t = useTranslations('settlement');
  const locale = useLocale();
  const { user } = useUserContext();
  const isPayer = user?.id != null && String(user.id) === String(settlement.fromUserId);
  const isRecipient = user?.id != null && String(user.id) === String(settlement.toUserId);
  const payerName = isPayer ? t('you') : settlement.fromUserName;
  const recipientName = isRecipient ? t('you') : settlement.toUserName;
  const amount = formatCurrency(settlement.amount, settlement.currency, locale);
  const [expanded, setExpanded] = useState(false);

  const expandable = isRecipient || isPayer || !!onSettle;

  return (
    <SettlementListRow
      disclosure={expandable ? {
        label: t('paymentRow', { payer: payerName, recipient: recipientName, amount })
          + (pending ? `, ${t('statuses.PENDING')}` : ''),
        expanded,
        onToggle: () => setExpanded(value => !value),
      } : undefined}
      avatar={<Avatar sx={listStyles.avatar}>{getUserInitials(settlement.fromUserName)}</Avatar>}
      title={
        <>
          {payerName}
          <TrendingFlatRoundedIcon color="primary" sx={{ fontSize: 28, mx: 0.5, verticalAlign: 'middle' }} />
          {recipientName}
        </>
      }
      amount={formatCurrency(settlement.amount, settlement.currency, locale, false)}
      status={pending ? <SettlementStatusChip status="PENDING" compact /> : undefined}
    >
      {expandable && expanded && (
        <SettlementTransferDetails
          key={user?.id}
          tripId={tripId}
          recipientId={settlement.toUserId}
          canViewAccount={isRecipient || isPayer}
          ownAccount={isRecipient}
          amount={amount}
          onRecord={onSettle && !pending ? () => onSettle(settlement) : undefined}
        />
      )}
    </SettlementListRow>
  );
};

export default SuggestedSettlementCard;
