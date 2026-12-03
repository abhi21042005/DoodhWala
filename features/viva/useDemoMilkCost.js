'use client';

import { useMemo } from 'react';

export function useDemoMilkCost(litres, pricePerLitre = 62) {
  return useMemo(() => Number((litres * pricePerLitre).toFixed(2)), [litres, pricePerLitre]);
}
