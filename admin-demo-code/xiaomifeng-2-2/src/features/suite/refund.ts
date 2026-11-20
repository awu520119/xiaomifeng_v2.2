/** Mock allocation in cents. The final commercial refund policy is pending confirmation. */
export function allocatePaidAmount(totalCents: number, pricesCents: number[]): number[] {
  if (!Number.isSafeInteger(totalCents) || totalCents < 0 || pricesCents.some(price => !Number.isSafeInteger(price) || price < 0)) {
    throw new Error('金额必须是非负整数分');
  }
  if (!pricesCents.length) {
    if (totalCents) throw new Error('没有可分摊的主题');
    return [];
  }
  const weight = pricesCents.reduce((sum, price) => sum + price, 0);
  const weights = weight ? pricesCents : pricesCents.map(() => 1);
  const denominator = weight || pricesCents.length;
  const exact = weights.map(value => totalCents * value / denominator);
  const result = exact.map(Math.floor);
  let remaining = totalCents - result.reduce((sum, value) => sum + value, 0);
  const order = exact.map((value, index) => ({ index, remainder: value - result[index] })).sort((a, b) => b.remainder - a.remainder || a.index - b.index);
  for (const item of order) {
    if (!remaining) break;
    result[item.index] += 1;
    remaining -= 1;
  }
  return result;
}
