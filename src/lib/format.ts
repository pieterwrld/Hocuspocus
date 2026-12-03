/**
 * Shared formatting. This module carries no client directive, so server
 * components may call it directly; cart.tsx re-exports it so the client
 * components that already import it from there keep working.
 */
export const formatPrice = (value: number) =>
  new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
  }).format(value);
