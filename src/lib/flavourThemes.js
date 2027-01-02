// Reusable per-flavour cinematic theme system for Chill-In Tenali.
// Every flavour gets its own gradient world, watermark word, contrast tokens, and subtle ingredient chips.

export const FLAVOUR_THEME_PRESETS = {
  pineapple: {
    id: 'pineapple',
    bg: 'radial-gradient(circle at 50% 42%, #FDE047 0%, #F59E0B 48%, #B45309 100%)',
    accent: '#FFFBEB',
    ink: '#78350F',
    text: '#1C1917',
    muted: 'rgba(28, 25, 23, 0.78)',
    orbColor: 'rgba(255, 248, 214, 0.65)',
    wmColor: 'rgba(120, 53, 15, 0.14)',
    wm: 'PINEAPPLE',
    notes: ['Tropical Juice', 'Crushed Ice', 'Fresh Mint'],
    elements: ['🍍', '🧊', '🌿', '🍋', '🍍'],
  },
  mango: {
    id: 'mango',
    bg: 'radial-gradient(circle at 50% 42%, #FCD34D 0%, #F59E0B 52%, #C2410C 100%)',
    accent: '#FFF7ED',
    ink: '#7C2D12',
    text: '#1C1917',
    muted: 'rgba(28, 25, 23, 0.78)',
    orbColor: 'rgba(255, 237, 213, 0.65)',
    wmColor: 'rgba(124, 45, 18, 0.15)',
    wm: 'MANGO',
    notes: ['Alphonso Notes', 'Chilled Cream', 'Golden Drizzle'],
    elements: ['🥭', '🧊', '🌿', '🍯', '🥭'],
  },
  strawberry: {
    id: 'strawberry',
    bg: 'radial-gradient(circle at 50% 42%, #FB7185 0%, #E11D48 54%, #881337 100%)',
    accent: '#FFF1F2',
    ink: '#881337',
    text: '#FFFFFF',
    muted: 'rgba(255, 241, 242, 0.88)',
    orbColor: 'rgba(255, 205, 215, 0.55)',
    wmColor: 'rgba(255, 255, 255, 0.14)',
    wm: 'BERRY',
    notes: ['Fresh Berry', 'Cream Swirl', 'Ruby Drizzle'],
    elements: ['🍓', '🌿', '🍓', '🍦', '🍓'],
  },
  blueLagoon: {
    id: 'blueLagoon',
    bg: 'radial-gradient(circle at 50% 42%, #38BDF8 0%, #0284C7 52%, #0C4A6E 100%)',
    accent: '#F0F9FF',
    ink: '#0C4A6E',
    text: '#FFFFFF',
    muted: 'rgba(240, 249, 255, 0.88)',
    orbColor: 'rgba(186, 230, 253, 0.58)',
    wmColor: 'rgba(255, 255, 255, 0.15)',
    wm: 'LAGOON',
    notes: ['Sparkling Fizz', 'Citrus Lime', 'Crystal Ice'],
    elements: ['🧊', '🍋', '🌿', '💧', '🫐'],
  },
  greenApple: {
    id: 'greenApple',
    bg: 'radial-gradient(circle at 50% 42%, #86EFAC 0%, #16A34A 52%, #14532D 100%)',
    accent: '#F0FDF4',
    ink: '#14532D',
    text: '#FFFFFF',
    muted: 'rgba(240, 253, 244, 0.88)',
    orbColor: 'rgba(220, 252, 231, 0.58)',
    wmColor: 'rgba(255, 255, 255, 0.14)',
    wm: 'FRESH',
    notes: ['Crisp Lime', 'Garden Mint', 'Chilled Fizz'],
    elements: ['🥝', '🌿', '🧊', '🍋', '🍏'],
  },
  orange: {
    id: 'orange',
    bg: 'radial-gradient(circle at 50% 42%, #FDBA74 0%, #EA580C 52%, #9A3412 100%)',
    accent: '#FFF7ED',
    ink: '#7C2D12',
    text: '#FFFFFF',
    muted: 'rgba(255, 247, 237, 0.9)',
    orbColor: 'rgba(254, 215, 170, 0.6)',
    wmColor: 'rgba(255, 255, 255, 0.16)',
    wm: 'CITRUS',
    notes: ['Zesty Orange', 'Amber Glow', 'Chilled Ice'],
    elements: ['🍊', '🌿', '🍊', '🧊', '🍋'],
  },
  blackCurrant: {
    id: 'blackCurrant',
    bg: 'radial-gradient(circle at 50% 42%, #C084FC 0%, #7E22CE 52%, #3B0764 100%)',
    accent: '#FAF5FF',
    ink: '#4C1D95',
    text: '#FFFFFF',
    muted: 'rgba(250, 245, 255, 0.88)',
    orbColor: 'rgba(233, 213, 255, 0.55)',
    wmColor: 'rgba(255, 255, 255, 0.14)',
    wm: 'BERRY',
    notes: ['Deep Violet', 'Tangy Spice', 'Ice Cold'],
    elements: ['🍇', '🫐', '🌿', '🧊', '🍇'],
  },
  chocolate: {
    id: 'chocolate',
    bg: 'radial-gradient(circle at 50% 42%, #9A5B36 0%, #562B16 54%, #241108 100%)',
    accent: '#FDE68A',
    ink: '#2A140A',
    text: '#FFFFFF',
    muted: 'rgba(254, 243, 199, 0.86)',
    orbColor: 'rgba(253, 230, 138, 0.4)',
    wmColor: 'rgba(255, 255, 255, 0.12)',
    wm: 'COCOA',
    notes: ['Rich Cocoa', 'Caramel Notes', 'Creamy Finish'],
    elements: ['🍫', '🍪', '🥜', '🍫', '✨'],
  },
  vanilla: {
    id: 'vanilla',
    bg: 'radial-gradient(circle at 50% 42%, #FDE68A 0%, #D99B38 56%, #78480E 100%)',
    accent: '#FFFBEB',
    ink: '#5C3408',
    text: '#1C1917',
    muted: 'rgba(28, 25, 23, 0.78)',
    orbColor: 'rgba(255, 251, 235, 0.65)',
    wmColor: 'rgba(92, 52, 8, 0.14)',
    wm: 'CLASSIC',
    notes: ['Pure Milk', 'Golden Saffron', 'Velvet Smooth'],
    elements: ['🍦', '🥜', '🥛', '✨', '🥜'],
  },
  pizza: {
    id: 'pizza',
    bg: 'radial-gradient(circle at 50% 42%, #FB923C 0%, #DC2626 54%, #7F1D1D 100%)',
    accent: '#FEF3C7',
    ink: '#7F1D1D',
    text: '#FFFFFF',
    muted: 'rgba(254, 243, 199, 0.9)',
    orbColor: 'rgba(254, 240, 138, 0.48)',
    wmColor: 'rgba(255, 255, 255, 0.15)',
    wm: 'PIZZA',
    notes: ['Melted Cheese', 'Crisp Crust', 'Oven Fresh'],
    elements: ['🧀', '🍅', '🫒', '🌿', '🌶️'],
  },
  mojito: {
    id: 'mojito',
    bg: 'radial-gradient(circle at 50% 42%, #5EEAD4 0%, #0D9488 52%, #134E4A 100%)',
    accent: '#F0FDFA',
    ink: '#134E4A',
    text: '#FFFFFF',
    muted: 'rgba(240, 253, 250, 0.88)',
    orbColor: 'rgba(204, 251, 241, 0.56)',
    wmColor: 'rgba(255, 255, 255, 0.14)',
    wm: 'MOJITO',
    notes: ['Fresh Mint', 'Lime Squeeze', 'Sparkling Soda'],
    elements: ['🌿', '🍋', '🧊', '🌿', '💧'],
  },
  waffle: {
    id: 'waffle',
    bg: 'radial-gradient(circle at 50% 42%, #FBBF24 0%, #B45309 58%, #6B2D05 100%)',
    accent: '#FFFBEB',
    ink: '#6B2D05',
    text: '#FFFFFF',
    muted: 'rgba(255, 251, 235, 0.88)',
    orbColor: 'rgba(254, 243, 199, 0.5)',
    wmColor: 'rgba(255, 255, 255, 0.14)',
    wm: 'WAFFLE',
    notes: ['Warm Batter', 'Crisp Golden', 'Choco Dip'],
    elements: ['🧇', '🍫', '🍯', '🍓', '✨'],
  },
  cookie: {
    id: 'cookie',
    bg: 'radial-gradient(circle at 50% 42%, #D99B66 0%, #8C4A22 56%, #451F0B 100%)',
    accent: '#FFFBEB',
    ink: '#451F0B',
    text: '#FFFFFF',
    muted: 'rgba(255, 247, 237, 0.88)',
    orbColor: 'rgba(254, 215, 170, 0.45)',
    wmColor: 'rgba(255, 255, 255, 0.14)',
    wm: 'COOKIE',
    notes: ['Warm Baked', 'Choco Chips', 'Gooey Core'],
    elements: ['🍪', '🍫', '🥜', '🍪', '🥛'],
  },
  royal: {
    id: 'royal',
    bg: 'radial-gradient(circle at 50% 42%, #86EFAC 0%, #2F6F4E 54%, #143625 100%)',
    accent: '#F0FDF4',
    ink: '#143625',
    text: '#FFFFFF',
    muted: 'rgba(240, 253, 244, 0.88)',
    orbColor: 'rgba(220, 252, 231, 0.5)',
    wmColor: 'rgba(255, 255, 255, 0.14)',
    wm: 'ROYAL',
    notes: ['Roasted Nuts', 'Pure Milk', 'Rich Cream'],
    elements: ['🥜', '🌿', '🍯', '🥥', '✨'],
  },
  cola: {
    id: 'cola',
    bg: 'radial-gradient(circle at 50% 42%, #B45309 0%, #451A03 52%, #1C0A00 100%)',
    accent: '#FEF3C7',
    ink: '#451A03',
    text: '#FFFFFF',
    muted: 'rgba(254, 243, 199, 0.88)',
    orbColor: 'rgba(253, 230, 138, 0.42)',
    wmColor: 'rgba(255, 255, 255, 0.13)',
    wm: 'MASALA',
    notes: ['Chaat Spice', 'Fresh Lime', 'Fizzy Cola'],
    elements: ['🍋', '🧊', '🌿', '🌶️', '🧊'],
  },
};

function shortWatermark(name, fallback) {
  const cleaned = String(name || '')
    .replace(/\([^)]*\)/g, '')
    .replace(/mini|scoopable|cookie bowl|ice cream|milk shake|thick shake|fresh|special|spl/gi, '')
    .trim()
    .split(/\s+/)[0];
  if (cleaned && cleaned.length >= 3 && cleaned.length <= 10) {
    return cleaned.toUpperCase();
  }
  return fallback;
}

export function getFlavourTheme(item = {}, category = {}) {
  const hay = `${item.name || ''} ${item.id || ''} ${category.id || ''} ${category.title || ''}`.toLowerCase();
  let preset = FLAVOUR_THEME_PRESETS.strawberry;

  if (hay.includes('pineapple')) preset = FLAVOUR_THEME_PRESETS.pineapple;
  else if (hay.includes('mango')) preset = FLAVOUR_THEME_PRESETS.mango;
  else if (hay.includes('strawberry') || hay.includes('watermelon') || hay.includes('rose') || hay.includes('cherry') || hay.includes('red velvet'))
    preset = FLAVOUR_THEME_PRESETS.strawberry;
  else if (hay.includes('blue lagoon')) preset = FLAVOUR_THEME_PRESETS.blueLagoon;
  else if (hay.includes('blueberry') || hay.includes('blue berry') || hay.includes('black currant') || hay.includes('blackcurrant') || hay.includes('neredu') || hay.includes('jamun') || hay.includes('grape'))
    preset = FLAVOUR_THEME_PRESETS.blackCurrant;
  else if (hay.includes('kiwi') || hay.includes('green apple') || hay.includes('apple') || hay.includes('guava'))
    preset = FLAVOUR_THEME_PRESETS.greenApple;
  else if (hay.includes('mojito') || hay.includes('mint') || hay.includes('mocktail'))
    preset = FLAVOUR_THEME_PRESETS.mojito;
  else if (hay.includes('masala') || hay.includes('thums') || hay.includes('cola'))
    preset = FLAVOUR_THEME_PRESETS.cola;
  else if (hay.includes('orange') || hay.includes('peri peri'))
    preset = FLAVOUR_THEME_PRESETS.orange;
  else if (hay.includes('pizza') || hay.includes('burger') || hay.includes('fries') || hay.includes('snack'))
    preset = FLAVOUR_THEME_PRESETS.pizza;
  else if (hay.includes('waffle') || hay.includes('conical') || hay.includes('popsicle'))
    preset = FLAVOUR_THEME_PRESETS.waffle;
  else if (hay.includes('cookie'))
    preset = FLAVOUR_THEME_PRESETS.cookie;
  else if (hay.includes('badam') || hay.includes('vanilla') || hay.includes('butterscotch') || hay.includes('butter scotch') || hay.includes('sithafal') || hay.includes('sapota'))
    preset = FLAVOUR_THEME_PRESETS.vanilla;
  else if (hay.includes('pista') || hay.includes('cashew') || hay.includes('almond') || hay.includes('dry fruit'))
    preset = FLAVOUR_THEME_PRESETS.royal;
  else if (hay.includes('chocolate') || hay.includes('choco') || hay.includes('nutella') || hay.includes('oreo') || hay.includes('kitkat') || hay.includes('brownie') || hay.includes('coffee') || hay.includes('dessert') || hay.includes('bourbon') || hay.includes('snickers'))
    preset = FLAVOUR_THEME_PRESETS.chocolate;

  return {
    ...preset,
    wm: shortWatermark(item.name, preset.wm),
  };
}
