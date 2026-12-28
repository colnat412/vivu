'use client';

import { useRouter } from 'next/navigation';
import { Box, Stack, Typography } from '@mui/material';
import AppEditIcon from '@/base/components/ui/AppEditIcon';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import { useTranslations } from 'next-intl';
import { AppActionMenu } from '@/base/components/ui';
import TemplateCard from './TemplateCard';
import type { TemplateCardData } from '../types';

interface MyTemplateCardProps {
  template: TemplateCardData;
  isUnpublishing: boolean;
  onUnpublish: (id: string) => void;
}

const MyTemplateCard = ({
  template,
  isUnpublishing,
  onUnpublish,
}: MyTemplateCardProps) => {
  const t = useTranslations('planTemplate');
  const router = useRouter();
  const published = template.status === 'PUBLISHED';
  const location = template.destination?.trim() || template.description?.trim();
  return (
    <Stack spacing={0.75} sx={{ minWidth: 0 }}>
      <TemplateCard
        template={template}
        management={{
          header: (
            <Stack data-liquid-skip direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', pl: 1, minHeight: 44 }}>
              <Box component="span" sx={{
                display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, px: 0.75, py: 0.5,
                bgcolor: 'rgb(0 0 0 / 62%)', borderRadius: 'var(--app-radius-small)',
                fontSize: 11, fontWeight: 600, lineHeight: 1.3, overflowWrap: 'anywhere',
                '&::before': { content: '""', width: 6, height: 6, flexShrink: 0, borderRadius: '50%',
                  bgcolor: published ? 'success.light' : 'grey.400' },
              }}>
                {t(published ? 'statusPublished' : 'statusUnpublished')}
              </Box>
              {(template.sourceTripId || published) && (
                <AppActionMenu
                  ariaLabel={t('templateActions', { title: template.title })}
                  sheetTitle={template.title}
                  minTouchTarget
                  triggerSx={{
                    color: 'inherit', flexShrink: 0,
                    '&:hover': { color: 'inherit', bgcolor: 'rgb(0 0 0 / 48%)' },
                    '& .MuiSvgIcon-root': { bgcolor: 'rgb(0 0 0 / 42%)', borderRadius: 'var(--app-radius-control)', p: 0.5, fontSize: 30 },
                  }}
                  items={[
                    ...(template.sourceTripId ? [{
                      id: 'edit',
                      label: t(published ? 'edit' : 'republish'),
                      icon: <AppEditIcon fontSize="small" />,
                      onClick: () => router.push(`/plan?tripId=${encodeURIComponent(template.sourceTripId!)}&publish=1`),
                    }] : []),
                    ...(published ? [{
                      id: 'unpublish',
                      label: t('unpublish'),
                      icon: <VisibilityOffOutlinedIcon fontSize="small" />,
                      disabled: isUnpublishing,
                      danger: true,
                      onClick: () => onUnpublish(template.id),
                    }] : []),
                  ]}
                />
              )}
            </Stack>
          ),
          details: location && (
            <Typography noWrap title={location} sx={{ fontSize: 12, lineHeight: 1.4, color: 'inherit' }}>
              {location}
            </Typography>
          ),
        }}
      />
      <Stack sx={{ px: 0.5, fontSize: 12, lineHeight: 1.5, color: 'text.secondary', overflowWrap: 'anywhere' }}>
        <span>{t('summary', { days: template.durationDays, activities: template.activityCount })}</span>
        <span>{t('myUsage', { count: template.usageCount })}</span>
      </Stack>
    </Stack>
  );
};
export default MyTemplateCard;
