export interface SplitResult {
  aliadoAmount: number;
  portalAmount: number;
  total: number;
}

export const calculateSplit = (totalAmount: number): SplitResult => {
  const portalPercent = 0.10;
  const aliadoPercent = 0.90;
  return {
    aliadoAmount: totalAmount * aliadoPercent,
    portalAmount: totalAmount * portalPercent,
    total: totalAmount,
  };
};
