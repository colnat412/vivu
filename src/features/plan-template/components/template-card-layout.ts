export const templateCardGap = { xs: 1.5, sm: 2 } as const;

export const templateCardFlex = (embedded: boolean) => ({
  xs: '0 0 calc((100% - 12px) / 2)', sm: '0 0 calc((100% - 16px) / 2)',
  lg: embedded ? '0 0 calc((100% - 16px) / 2)' : '0 0 calc((100% - 32px) / 3)',
  xl: '0 0 calc((100% - 48px) / 4)',
});
