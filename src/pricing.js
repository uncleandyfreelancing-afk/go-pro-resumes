const configuredPrice = Number(import.meta.env.VITE_RESUME_PRICE_KES || 300);
export const PRICE_PER_RESUME = Number.isInteger(configuredPrice) && configuredPrice > 0 ? configuredPrice : 300;
