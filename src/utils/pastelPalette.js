export const PRODUCT_PASTEL_PALETTES = [
  { bg: "#FCEEEF", rim: "#F6DBDD", border: "#ECCBCF", icon: "#A13A58" }, // Blush Rose
  { bg: "#EFF7E8", rim: "#DFECD4", border: "#CCE0BE", icon: "#2B5B32" }, // Soft Sage
  { bg: "#F4ECFA", rim: "#E7D8F3", border: "#D7C3E8", icon: "#5E3888" }, // Lavender
  { bg: "#FDF3E1", rim: "#F6E2C2", border: "#EBD3AE", icon: "#7E5119" }, // Warm Amber
  { bg: "#FCEEEB", rim: "#F5DDD8", border: "#ECCDC7", icon: "#944335" }, // Blush Peach
  { bg: "#EDF6E9", rim: "#DCECD6", border: "#C8DFBF", icon: "#22592E" }, // Mint Sage
  { bg: "#E4F4F6", rim: "#D2EBEE", border: "#B2DBE0", icon: "#145D63" }, // Aqua Mint
  { bg: "#FEF5DA", rim: "#F7E6B7", border: "#EAD08C", icon: "#7A520B" }, // Butter Cream
  { bg: "#E9F0FC", rim: "#D5E3F8", border: "#BACFEA", icon: "#274D86" }, // Soft Sky
  { bg: "#F3EFE4", rim: "#E6DFCE", border: "#D4C9B0", icon: "#554D27" }, // Warm Oat
];

const assignedPastels = new Map();
let lastPickedBg = null;

export function getProductPastelTheme(product, index = null) {
  const key =
    product?.id != null
      ? `id:${product.id}`
      : product?.slug
        ? `slug:${product.slug}`
        : product?.name
          ? `name:${product.name}`
          : index != null
            ? `idx:${index}`
            : null;

  if (key && assignedPastels.has(key)) {
    return assignedPastels.get(key);
  }

  const candidates = PRODUCT_PASTEL_PALETTES.filter(
    (entry) => entry.bg !== lastPickedBg
  );
  const pool =
    candidates.length > 0 ? candidates : PRODUCT_PASTEL_PALETTES;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  lastPickedBg = picked.bg;

  if (key) {
    assignedPastels.set(key, picked);
  }

  return picked;
}
