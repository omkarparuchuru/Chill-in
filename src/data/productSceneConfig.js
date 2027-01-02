import { getFlavourTheme } from '../lib/flavourThemes';

// ============================================================================
// UNIFIED PRODUCT SCENE & ANIMATION CONFIG
// Keyed by category ID, with optional per-item overrides by `menu_item.id`.
// STRICT RULE: Zero emojis or sticker art. Only real transparent WebP/PNG
// paths under `/images/ingredients/` and `/images/effects/` (missing files
// simply skip rendering via onError).
// ============================================================================

const DEPTH_SLOTS = {
  bgLeft:   { layer: 'bg', dt: { top: '10%', left: '8%' },   mb: { top: '6%', left: '4%' },    size: 76, rot: -16, dur: 5.8, delay: 0.0,  hideOnMobile: false },
  bgRight:  { layer: 'bg', dt: { top: '14%', right: '10%' }, mb: { top: '8%', right: '4%' },   size: 68, rot: 20,  dur: 6.4, delay: 0.5,  hideOnMobile: false },
  midLeft:  { layer: 'fg', dt: { bottom: '24%', left: '4%' },mb: { bottom: '22%', left: '2%' },size: 84, rot: -10, dur: 5.1, delay: 0.25, hideOnMobile: false },
  fgRight:  { layer: 'fg', dt: { bottom: '18%', right: '4%' },mb: { bottom: '20%', right: '2%' },size: 78, rot: 14, dur: 5.5, delay: 0.85, hideOnMobile: true },
  farTop:   { layer: 'bg', dt: { top: '4%', left: '42%' },   mb: { top: '2%', left: '44%' },   size: 56, rot: -22, dur: 7.0, delay: 1.1,  hideOnMobile: true },
};

const EFFECT_PRESETS = {
  pineapple:    { label: 'juice',     color: 'rgba(253, 224, 71, 0.30)' },
  mango:        { label: 'juice',     color: 'rgba(251, 191, 36, 0.30)' },
  strawberry:   { label: 'cream',     color: 'rgba(251, 113, 133, 0.28)' },
  blueLagoon:   { label: 'juice',     color: 'rgba(56, 189, 248, 0.30)' },
  greenApple:   { label: 'juice',     color: 'rgba(74, 222, 128, 0.26)' },
  orange:       { label: 'juice',     color: 'rgba(251, 146, 60, 0.30)' },
  blackCurrant: { label: 'juice',     color: 'rgba(192, 132, 252, 0.28)' },
  chocolate:    { label: 'chocolate', color: 'rgba(120, 53, 15, 0.32)' },
  vanilla:      { label: 'milk',      color: 'rgba(254, 243, 199, 0.32)' },
  pizza:        { label: 'cheese',    color: 'rgba(251, 146, 60, 0.28)' },
  mojito:       { label: 'juice',     color: 'rgba(94, 234, 212, 0.28)' },
  waffle:       { label: 'chocolate', color: 'rgba(217, 119, 6, 0.28)' },
  cookie:       { label: 'crumbs',    color: 'rgba(180, 83, 9, 0.28)' },
  royal:        { label: 'milk',      color: 'rgba(134, 239, 172, 0.24)' },
  cola:         { label: 'fizz',      color: 'rgba(180, 83, 9, 0.32)' },
};

// Category-keyed animation & photorealistic asset config
export const CATEGORY_SCENE_CONFIG = {
  mocktails: {
    animPreset: 'mocktail',
    effectSrc: '/images/effects/liquid-splash-citrus.webp',
    showBubbles: true,
    ingredients: [
      { id: 'lime', src: '/images/ingredients/lime-wheel.png', alt: 'Lime slice', slot: DEPTH_SLOTS.bgLeft },
      { id: 'mint', src: '/images/ingredients/mint-leaf.png',  alt: 'Fresh mint', slot: DEPTH_SLOTS.bgRight },
      { id: 'ice',  src: '/images/ingredients/ice-cube.png',   alt: 'Ice cube',   slot: DEPTH_SLOTS.midLeft },
      { id: 'ice2', src: '/images/ingredients/ice-cube.png',   alt: 'Ice cube',   slot: DEPTH_SLOTS.fgRight },
    ],
  },
  shakes: {
    animPreset: 'shake',
    effectSrc: '/images/effects/milk-swirl.webp',
    showBubbles: false,
    ingredients: [
      { id: 'choco', src: '/images/ingredients/chocolate-chunk.webp', alt: 'Chocolate', slot: DEPTH_SLOTS.bgLeft },
      { id: 'ice',   src: '/images/ingredients/ice-cube.webp',        alt: 'Ice cube',  slot: DEPTH_SLOTS.bgRight },
      { id: 'crumb', src: '/images/ingredients/cookie-crumb.webp',    alt: 'Crumb',     slot: DEPTH_SLOTS.midLeft },
    ],
  },
  'badam-milk': {
    animPreset: 'badam',
    effectSrc: '/images/effects/milk-pour.webp',
    showBubbles: false,
    ingredients: [
      { id: 'almond',  src: '/images/ingredients/almond-slice.webp',   alt: 'Almond',  slot: DEPTH_SLOTS.bgLeft },
      { id: 'saffron', src: '/images/ingredients/saffron-strand.webp', alt: 'Saffron', slot: DEPTH_SLOTS.bgRight },
    ],
  },
  'pizza-burger': {
    animPreset: 'pizza',
    effectSrc: '/images/effects/cheese-melt.webp',
    showBubbles: false,
    ingredients: [
      { id: 'cheese',   src: '/images/ingredients/cheese-slice.webp', alt: 'Cheese',   slot: DEPTH_SLOTS.bgLeft },
      { id: 'olive',    src: '/images/ingredients/olive-slice.webp',  alt: 'Olive',    slot: DEPTH_SLOTS.bgRight },
      { id: 'jalapeno', src: '/images/ingredients/jalapeno.webp',     alt: 'Jalapeno', slot: DEPTH_SLOTS.midLeft },
    ],
  },
  scoops: {
    animPreset: 'scoop',
    effectSrc: '/images/effects/cream-splash.webp',
    showBubbles: false,
    ingredients: [],
  },
  'stick-waffles': {
    animPreset: 'waffle',
    effectSrc: '/images/effects/chocolate-drizzle.webp',
    showBubbles: false,
    ingredients: [
      { id: 'choco', src: '/images/ingredients/chocolate-chunk.webp', alt: 'Chocolate', slot: DEPTH_SLOTS.bgLeft },
    ],
  },
  desserts: {
    animPreset: 'dessert',
    effectSrc: '/images/effects/chocolate-drizzle.webp',
    showBubbles: false,
    ingredients: [
      { id: 'brownie', src: '/images/ingredients/brownie-chunk.webp', alt: 'Brownie', slot: DEPTH_SLOTS.bgLeft },
      { id: 'almond',  src: '/images/ingredients/almond-slice.webp',  alt: 'Almond',  slot: DEPTH_SLOTS.bgRight },
    ],
  },
  cookies: {
    animPreset: 'cookie',
    effectSrc: '/images/effects/cookie-crumbs.webp',
    showBubbles: false,
    ingredients: [
      { id: 'crumb', src: '/images/ingredients/cookie-crumb.webp',    alt: 'Cookie crumb', slot: DEPTH_SLOTS.bgLeft },
      { id: 'choco', src: '/images/ingredients/chocolate-chunk.webp', alt: 'Chocolate',    slot: DEPTH_SLOTS.bgRight },
    ],
  },
  'fries-snacks': {
    animPreset: 'fries',
    effectSrc: null,
    showBubbles: false,
    ingredients: [],
  },
  // Default for all 7 Ice Cream Roll sub-categories
  rolls: {
    animPreset: 'roll',
    effectSrc: '/images/effects/cream-splash.webp',
    showBubbles: false,
    ingredients: [
      { id: 'choco', src: '/images/ingredients/chocolate-chunk.webp', alt: 'Chocolate', slot: DEPTH_SLOTS.bgLeft },
    ],
  },
};

// Optional per-item overrides keyed strictly by unique Supabase `menu_item.id`
export const ITEM_SCENE_OVERRIDES = {
  'mock-pineapple': {
    effectSrc: '/images/effects/liquid-splash-tropical.webp',
    ingredients: [
      { id: 'pineapple', src: '/images/ingredients/pineapple-chunk.webp', alt: 'Pineapple', slot: DEPTH_SLOTS.bgLeft },
      { id: 'mint',      src: '/images/ingredients/mint-leaf.webp',       alt: 'Mint',      slot: DEPTH_SLOTS.bgRight },
      { id: 'ice',       src: '/images/ingredients/ice-cube.webp',        alt: 'Ice cube',  slot: DEPTH_SLOTS.midLeft },
    ],
  },
  'mock-strawberry': {
    effectSrc: '/images/effects/liquid-splash-berry.webp',
    ingredients: [
      { id: 'strawberry', src: '/images/ingredients/strawberry-slice.webp', alt: 'Strawberry', slot: DEPTH_SLOTS.bgLeft },
      { id: 'mint',       src: '/images/ingredients/mint-leaf.webp',        alt: 'Mint',       slot: DEPTH_SLOTS.bgRight },
      { id: 'ice',        src: '/images/ingredients/ice-cube.webp',         alt: 'Ice cube',   slot: DEPTH_SLOTS.midLeft },
    ],
  },
  'mock-mango': {
    effectSrc: '/images/effects/liquid-splash-tropical.webp',
    ingredients: [
      { id: 'mango', src: '/images/ingredients/mango-chunk.webp', alt: 'Mango',    slot: DEPTH_SLOTS.bgLeft },
      { id: 'mint',  src: '/images/ingredients/mint-leaf.webp',   alt: 'Mint',     slot: DEPTH_SLOTS.bgRight },
      { id: 'ice',   src: '/images/ingredients/ice-cube.webp',    alt: 'Ice cube', slot: DEPTH_SLOTS.midLeft },
    ],
  },
  'mock-kiwi': {
    effectSrc: '/images/effects/liquid-splash-citrus.webp',
    ingredients: [
      { id: 'kiwi', src: '/images/ingredients/kiwi-slice.webp', alt: 'Kiwi',     slot: DEPTH_SLOTS.bgLeft },
      { id: 'lime', src: '/images/ingredients/lime-wheel.png', alt: 'Lime',     slot: DEPTH_SLOTS.bgRight },
      { id: 'ice',  src: '/images/ingredients/ice-cube.webp',   alt: 'Ice cube', slot: DEPTH_SLOTS.midLeft },
    ],
  },
  'mock-blueberry': {
    effectSrc: '/images/effects/liquid-splash-berry.webp',
    ingredients: [
      { id: 'blueberry', src: '/images/ingredients/blueberry.webp', alt: 'Blueberry', slot: DEPTH_SLOTS.bgLeft },
      { id: 'mint',      src: '/images/ingredients/mint-leaf.webp', alt: 'Mint',      slot: DEPTH_SLOTS.bgRight },
      { id: 'ice',       src: '/images/ingredients/ice-cube.webp',  alt: 'Ice cube',  slot: DEPTH_SLOTS.midLeft },
    ],
  },
  'mock-masala-thumsup': {
    effectSrc: '/images/effects/bubbles-fizz.webp',
    ingredients: [
      { id: 'lime', src: '/images/ingredients/lime-wheel.png', alt: 'Lime',     slot: DEPTH_SLOTS.bgLeft },
      { id: 'ice',  src: '/images/ingredients/ice-cube.webp',   alt: 'Ice cube', slot: DEPTH_SLOTS.bgRight },
      { id: 'mint', src: '/images/ingredients/mint-leaf.webp',  alt: 'Mint',     slot: DEPTH_SLOTS.midLeft },
    ],
  },
  'mock-mojito-mint': {
    effectSrc: '/images/effects/liquid-splash-citrus.webp',
    ingredients: [
      { id: 'mint',  src: '/images/ingredients/mint-leaf.webp',  alt: 'Mint',     slot: DEPTH_SLOTS.bgLeft },
      { id: 'lime',  src: '/images/ingredients/lime-wheel.webp', alt: 'Lime',     slot: DEPTH_SLOTS.bgRight },
      { id: 'ice',   src: '/images/ingredients/ice-cube.webp',   alt: 'Ice cube', slot: DEPTH_SLOTS.midLeft },
      { id: 'mint2', src: '/images/ingredients/mint-leaf.webp',  alt: 'Mint',     slot: DEPTH_SLOTS.fgRight },
    ],
  },
  'fries-cheese': {
    animPreset: 'fries',
    effectSrc: '/images/effects/cheese-melt.webp',
  },
};

export function parseVariantSizeScale(variantLabel = '') {
  const s = String(variantLabel || '').toLowerCase();
  if (s.includes('triple') || s.includes('5 pc')) return 1.1;
  if (s.includes('large') || s.includes('thick') || s.includes('jumbo') || s.includes('full') || s.includes('4 pc')) return 1.06;
  if (s.includes('double') || s.includes('2 pc') || s.includes('2 slice')) return 0.96;
  if (s.includes('small') || s.includes('mini') || s.includes('1 pc')) return 0.92;
  return 1;
}

export function getProductSceneConfig(item = {}, category = {}) {
  const theme = getFlavourTheme(item, category);
  const effect = EFFECT_PRESETS[theme.id] || EFFECT_PRESETS.strawberry;
  const catId = String(category.id || '').toLowerCase();
  const isRoll = catId.includes('roll') && catId !== 'fries-snacks';
  const baseCfg =
    CATEGORY_SCENE_CONFIG[catId] ||
    (isRoll ? CATEGORY_SCENE_CONFIG.rolls : CATEGORY_SCENE_CONFIG.mocktails);
  const override = (item.id && ITEM_SCENE_OVERRIDES[item.id]) || {};

  const animPreset = override.animPreset || baseCfg.animPreset;
  const effectSrc = override.effectSrc !== undefined ? override.effectSrc : baseCfg.effectSrc;
  const showBubbles = override.showBubbles !== undefined ? override.showBubbles : baseCfg.showBubbles;
  const rawIngs = override.ingredients || baseCfg.ingredients || [];

  const ingredients = rawIngs.map((entry) => ({
    id: `${item.id || 'item'}-${entry.id}`,
    layer: entry.slot.layer,
    imageSrc: entry.src,
    alt: entry.alt || '',
    desktop: entry.slot.dt,
    mobile: entry.slot.mb,
    size: entry.slot.size,
    rot: entry.slot.rot,
    delay: entry.slot.delay,
    dur: entry.slot.dur,
    hideOnMobile: Boolean(entry.slot.hideOnMobile),
  }));

  return {
    productId: item.id || null,
    animPreset,
    theme,
    effect,
    effectSrc,
    showBubbles,
    ingredients,
  };
}
