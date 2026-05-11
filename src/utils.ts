export const fmt = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
export const fmtMoney = (n: number) => `${fmt.format(Math.round(n))} F`;
