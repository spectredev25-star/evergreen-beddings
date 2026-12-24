export const SITE = {
  name: "Evergreen",
  tagline: "Comfort, elevated.",
  whatsappNumber: "2347036131649",
  currency: "NGN",
  locale: "en-NG"
} as const;

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat(SITE.locale, { style: "currency", currency: SITE.currency, maximumFractionDigits: 0 }).format(amount);
}

export function whatsappUrl(message: string): string {
  const query = new URLSearchParams({ text: message });
  return `https://wa.me/${SITE.whatsappNumber}?${query.toString()}`;
}