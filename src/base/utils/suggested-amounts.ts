export function suggestedAmounts(currency: string | undefined, amount?: number): number[] {
  if (!currency) return [];
  if (!amount) {
    if (currency === 'VND') return [50000, 100000, 200000, 500000];
    return currency === 'JPY' || currency === 'KRW' ? [1000, 5000, 10000, 50000] : [10, 20, 50, 100];
  }
  if (!Number.isSafeInteger(amount) || amount < 0) return [];
  // Complete a short VND prefix with thousands, then append only the remaining zeros.
  if (currency === 'VND' && amount < 1000) {
    return [1000, 10000, 100000].map(scale => amount * scale);
  }
  const limit = currency === 'VND' ? 10000000 : currency === 'JPY' || currency === 'KRW' ? 1000000 : 10000;
  return [10, 100, 1000].map(scale => amount * scale).filter(value => value < limit);
}
