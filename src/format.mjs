/** 1161 becomes "1.2k", as in the Shields.io badges. */
export const short = (count) =>
	new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(count).replace('K', 'k');

/** In full up to a million. From there, 1629818352 becomes "1.63B", so that it fits. */
export const number = (count) =>
	new Intl.NumberFormat('en', count < 1_000_000 ? {} : { notation: 'compact', maximumFractionDigits: 2 }).format(count);
