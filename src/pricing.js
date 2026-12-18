const priceSetting = import.meta.env.VITE_RESUME_PRICE_KES;
const configuredPrice = priceSetting === undefined ? 300 : Number(priceSetting);
export const PRICE_PER_RESUME = Number.isInteger(configuredPrice) && configuredPrice >= 0 ? configuredPrice : 300;
