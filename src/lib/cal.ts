export const DEFAULT_CAL_LINK = "spectrum-ogd3lb/secret";

export const CAL_LINK =
  process.env.NEXT_PUBLIC_CAL_LINK?.trim() || DEFAULT_CAL_LINK;

export const CAL_FALLBACK_URL = `https://cal.com/${CAL_LINK}`;

export const CAL_BRAND_COLOR = "#D3101B";

export const CAL_INLINE_NAMESPACE = "project-consultation-inline";
export const CAL_MODAL_NAMESPACE = "project-consultation";
