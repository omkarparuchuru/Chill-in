export const BUSINESS_TZ = 'Asia/Kolkata';

export function formatINR(paise, { showDecimals = false } = {}) {
  const num = Number(paise || 0) / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
}

export function formatINRCompact(paise) {
  const num = Number(paise || 0) / 100;
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function rupeesToPaise(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(n * 100);
}

export function paiseToRupees(paise) {
  if (paise === null || paise === undefined) return '';
  return Number((Number(paise) / 100).toFixed(2));
}

export function formatISTDateTime(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: BUSINESS_TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
}

export function formatISTDate(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: BUSINESS_TZ,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(iso));
}

export function formatISTTime(iso) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: BUSINESS_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
}

export function getTodayISTDateString() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const d = parts.find((p) => p.type === 'day')?.value;
  return `${y}-${m}-${d}`;
}

export function getDateRangeIST(preset, customStart = '', customEnd = '') {
  const todayStr = getTodayISTDateString();
  const [y, m, d] = todayStr.split('-').map(Number);

  const makeStart = (yr, mo, dy) =>
    new Date(`${yr}-${String(mo).padStart(2, '0')}-${String(dy).padStart(2, '0')}T00:00:00+05:30`);
  const makeEnd = (yr, mo, dy) =>
    new Date(`${yr}-${String(mo).padStart(2, '0')}-${String(dy).padStart(2, '0')}T23:59:59.999+05:30`);

  const todayStart = makeStart(y, m, d);
  const todayEnd = makeEnd(y, m, d);

  switch (preset) {
    case 'yesterday': {
      const s = new Date(todayStart.getTime() - 86400000);
      const e = new Date(todayEnd.getTime() - 86400000);
      return { start: s.toISOString(), end: e.toISOString(), label: 'Yesterday' };
    }
    case 'last7': {
      const s = new Date(todayStart.getTime() - 6 * 86400000);
      return { start: s.toISOString(), end: todayEnd.toISOString(), label: 'Last 7 Days' };
    }
    case 'last30': {
      const s = new Date(todayStart.getTime() - 29 * 86400000);
      return { start: s.toISOString(), end: todayEnd.toISOString(), label: 'Last 30 Days' };
    }
    case 'thisMonth': {
      const s = makeStart(y, m, 1);
      return { start: s.toISOString(), end: todayEnd.toISOString(), label: 'This Month' };
    }
    case 'lastMonth': {
      const prevMo = m === 1 ? 12 : m - 1;
      const prevYr = m === 1 ? y - 1 : y;
      const lastDay = new Date(y, m - 1, 0).getDate();
      return {
        start: makeStart(prevYr, prevMo, 1).toISOString(),
        end: makeEnd(prevYr, prevMo, lastDay).toISOString(),
        label: 'Last Month',
      };
    }
    case 'custom': {
      if (customStart && customEnd) {
        return {
          start: new Date(`${customStart}T00:00:00+05:30`).toISOString(),
          end: new Date(`${customEnd}T23:59:59.999+05:30`).toISOString(),
          label: `${customStart} to ${customEnd}`,
        };
      }
      return { start: todayStart.toISOString(), end: todayEnd.toISOString(), label: 'Today' };
    }
    case 'today':
    default:
      return { start: todayStart.toISOString(), end: todayEnd.toISOString(), label: 'Today' };
  }
}

export function elapsedMinutes(iso) {
  if (!iso) return 0;
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
}

let sharedAudioCtx = null;

function getSharedAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

export function isOrderAudioReady() {
  return Boolean(sharedAudioCtx && sharedAudioCtx.state === 'running');
}

export const RINGTONE_OPTIONS = [
  { id: 'swiggy', label: 'Swiggy / Zomato Style Bell (Default)' },
  { id: 'siren', label: 'Urgent Double Siren' },
  { id: 'kitchen', label: 'Classic Kitchen Service Bell' },
  { id: 'custom', label: 'Custom Uploaded Ringtone' },
];

const RINGTONE_URL = '/sounds/chillin-order-ringtone.wav';
const RINGTONE_ID_KEY = 'chillin-adm-ringtone';
const RINGTONE_VOL_KEY = 'chillin-adm-ringtone-vol';
const RINGTONE_LOOP_KEY = 'chillin-adm-ringtone-loop';
const RINGTONE_CUSTOM_KEY = 'chillin-adm-custom-ringtone';
const RINGTONE_CUSTOM_NAME_KEY = 'chillin-adm-custom-ringtone-name';

let sharedRingtoneAudio = null;
let lastAudioSrc = '';
let ringtoneLoopActive = false;
let ringtoneVibrateTimer = null;
let ringtoneSynthTimer = null;
let ringtoneAutoStopTimer = null;

export function getRingtoneSettings() {
  try {
    const id = localStorage.getItem(RINGTONE_ID_KEY) || 'swiggy';
    const rawVol = Number(localStorage.getItem(RINGTONE_VOL_KEY));
    const volume = Number.isFinite(rawVol) && rawVol >= 0.2 && rawVol <= 1 ? rawVol : 1;
    const loop = localStorage.getItem(RINGTONE_LOOP_KEY) !== 'off';
    const customName = localStorage.getItem(RINGTONE_CUSTOM_NAME_KEY) || '';
    const hasCustom = Boolean(localStorage.getItem(RINGTONE_CUSTOM_KEY));
    return { id, volume, loop, customName, hasCustom };
  } catch {
    return { id: 'swiggy', volume: 1, loop: true, customName: '', hasCustom: false };
  }
}

export function saveRingtoneSettings({ id, volume, loop }) {
  try {
    if (id) localStorage.setItem(RINGTONE_ID_KEY, id);
    if (volume !== undefined) localStorage.setItem(RINGTONE_VOL_KEY, String(volume));
    if (loop !== undefined) localStorage.setItem(RINGTONE_LOOP_KEY, loop ? 'on' : 'off');
  } catch {
    // ignore storage errors
  }
}

export function saveCustomRingtone(dataUrl, fileName) {
  localStorage.setItem(RINGTONE_CUSTOM_KEY, dataUrl);
  localStorage.setItem(RINGTONE_CUSTOM_NAME_KEY, fileName || 'Custom Sound');
  localStorage.setItem(RINGTONE_ID_KEY, 'custom');
  sharedRingtoneAudio = null;
  lastAudioSrc = '';
}

export function clearCustomRingtone() {
  try {
    localStorage.removeItem(RINGTONE_CUSTOM_KEY);
    localStorage.removeItem(RINGTONE_CUSTOM_NAME_KEY);
    if (localStorage.getItem(RINGTONE_ID_KEY) === 'custom') {
      localStorage.setItem(RINGTONE_ID_KEY, 'swiggy');
    }
    sharedRingtoneAudio = null;
    lastAudioSrc = '';
  } catch {
    // ignore
  }
}

function getRingtoneAudio() {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
  const { id, volume } = getRingtoneSettings();
  let targetSrc = RINGTONE_URL;
  if (id === 'custom') {
    const customData = localStorage.getItem(RINGTONE_CUSTOM_KEY);
    if (customData) targetSrc = customData;
  }
  if (!sharedRingtoneAudio || lastAudioSrc !== targetSrc) {
    if (sharedRingtoneAudio) {
      try { sharedRingtoneAudio.pause(); } catch { /* ignore */ }
    }
    sharedRingtoneAudio = new Audio(targetSrc);
    sharedRingtoneAudio.preload = 'auto';
    lastAudioSrc = targetSrc;
  }
  sharedRingtoneAudio.volume = volume;
  return sharedRingtoneAudio;
}

function playSynthPattern(patternId, volume = 1) {
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, ctx.currentTime);
    compressor.knee.setValueAtTime(10, ctx.currentTime);
    compressor.ratio.setValueAtTime(10, ctx.currentTime);
    const master = ctx.createGain();
    master.gain.setValueAtTime(Math.max(0.2, Math.min(1, volume)), ctx.currentTime);
    compressor.connect(master);
    master.connect(ctx.destination);

    if (patternId === 'siren') {
      // Urgent alternating high-low double siren
      const freqs = [960, 1440, 960, 1440, 1080, 1620];
      freqs.forEach((f, idx) => {
        const start = ctx.currentTime + idx * 0.28;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, start);
        g.gain.setValueAtTime(0.001, start);
        g.gain.exponentialRampToValueAtTime(0.75, start + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
        osc.connect(g);
        g.connect(compressor);
        osc.start(start);
        osc.stop(start + 0.27);
      });
      return true;
    }

    if (patternId === 'kitchen') {
      // Classic metallic counter service bell: 3 sharp resonant dings
      [0, 0.55, 1.1].forEach((offset) => {
        const start = ctx.currentTime + offset;
        [1396.9, 2793.8, 4186.0].forEach((f, hIdx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, start);
          const peak = hIdx === 0 ? 0.9 : hIdx === 1 ? 0.4 : 0.18;
          g.gain.setValueAtTime(peak, start);
          g.gain.exponentialRampToValueAtTime(0.001, start + (hIdx === 0 ? 0.7 : 0.38));
          osc.connect(g);
          g.connect(compressor);
          osc.start(start);
          osc.stop(start + 0.72);
        });
      });
      return true;
    }

    return playWebAudioAlarmBurst();
  } catch {
    return false;
  }
}

export async function unlockOrderAudio() {
  let ok = false;
  try {
    const ctx = getSharedAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended') await ctx.resume();
      ok = ctx.state === 'running';
    }
  } catch {
    // ignore
  }
  try {
    const audio = getRingtoneAudio();
    if (audio && !ringtoneLoopActive) {
      audio.muted = true;
      await audio.play().catch(() => {});
      audio.pause();
      audio.currentTime = 0;
      audio.muted = false;
      ok = true;
    }
  } catch {
    // ignore
  }
  return ok;
}

/**
 * Starts the selected order ringtone (loops continuously when enabled in Settings).
 */
export function startOrderRingtone() {
  if (ringtoneLoopActive) return true;
  ringtoneLoopActive = true;

  const { id, volume, loop } = getRingtoneSettings();

  const vibrateNow = () => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([450, 180, 450, 180, 650]);
      }
    } catch {
      // ignore
    }
  };

  vibrateNow();
  if (typeof window !== 'undefined') {
    if (loop) ringtoneVibrateTimer = window.setInterval(vibrateNow, 2400);
    ringtoneAutoStopTimer = window.setTimeout(() => stopOrderRingtone(), 120000);
  }

  if (id === 'siren' || id === 'kitchen') {
    playSynthPattern(id, volume);
    if (loop && typeof window !== 'undefined') {
      ringtoneSynthTimer = window.setInterval(() => playSynthPattern(id, volume), id === 'siren' ? 1900 : 2100);
    }
    return true;
  }

  try {
    const audio = getRingtoneAudio();
    if (audio) {
      audio.muted = false;
      audio.loop = loop;
      audio.volume = volume;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => playWebAudioAlarmBurst());
      }
      return true;
    }
  } catch {
    // fallback below
  }

  playWebAudioAlarmBurst();
  return true;
}

export function stopOrderRingtone() {
  ringtoneLoopActive = false;
  if (ringtoneVibrateTimer) {
    window.clearInterval(ringtoneVibrateTimer);
    ringtoneVibrateTimer = null;
  }
  if (ringtoneSynthTimer) {
    window.clearInterval(ringtoneSynthTimer);
    ringtoneSynthTimer = null;
  }
  if (ringtoneAutoStopTimer) {
    window.clearTimeout(ringtoneAutoStopTimer);
    ringtoneAutoStopTimer = null;
  }
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(0);
    }
  } catch {
    // ignore
  }
  try {
    if (sharedRingtoneAudio) {
      sharedRingtoneAudio.pause();
      sharedRingtoneAudio.loop = false;
      sharedRingtoneAudio.currentTime = 0;
    }
  } catch {
    // ignore
  }
}

function playWebAudioAlarmBurst() {
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, ctx.currentTime);
    compressor.knee.setValueAtTime(10, ctx.currentTime);
    compressor.ratio.setValueAtTime(10, ctx.currentTime);
    compressor.attack.setValueAtTime(0.002, ctx.currentTime);
    compressor.release.setValueAtTime(0.16, ctx.currentTime);

    const master = ctx.createGain();
    master.gain.setValueAtTime(1.0, ctx.currentTime);
    compressor.connect(master);
    master.connect(ctx.destination);

    // Swiggy/Zomato-style rising partner-bell double burst
    const notes = [
      { t: 0.0, f: 987.77 },
      { t: 0.14, f: 1318.51 },
      { t: 0.28, f: 1567.98 },
      { t: 0.5, f: 1318.51 },
      { t: 0.64, f: 1760.0 },
      { t: 1.15, f: 987.77 },
      { t: 1.29, f: 1318.51 },
      { t: 1.43, f: 1567.98 },
      { t: 1.65, f: 1318.51 },
      { t: 1.79, f: 1760.0 },
    ];

    notes.forEach(({ t, f }) => {
      const start = ctx.currentTime + t;
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      over.type = 'sawtooth';
      over.frequency.setValueAtTime(f * 2, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.exponentialRampToValueAtTime(0.85, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(g);
      over.connect(g);
      g.connect(compressor);
      osc.start(start);
      over.start(start);
      osc.stop(start + 0.3);
      over.stop(start + 0.3);
    });

    return ctx.state === 'running';
  } catch {
    return false;
  }
}

/**
 * Plays ONE loud cycle of the Swiggy/Zomato-style order ringtone (great for Test button).
 */
export function playNewOrderAlarm() {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([320, 140, 320, 140, 480]);
    }
    const audio = getRingtoneAudio();
    if (audio && !ringtoneLoopActive) {
      audio.muted = false;
      audio.loop = false;
      audio.volume = 1.0;
      audio.currentTime = 0;
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => playWebAudioAlarmBurst());
      }
      return true;
    }
  } catch {
    // fallback below
  }
  return playWebAudioAlarmBurst();
}

export function playNotificationChime() {
  try {
    const ctx = getSharedAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.32, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.52);
  } catch {
    // Browser autoplay policies may block sound before user interaction
  }
}

export function randomIdempotencyKey(prefix = 'req') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function formatOrderType(type) {
  const map = {
    dine_in: 'Dine-In',
    'dine-in': 'Dine-In',
    takeaway: 'Takeaway',
    parcel: 'Takeaway',
    counter: 'Counter',
    delivery: 'Delivery',
  };
  return map[type] || type;
}

export function formatStatusLabel(status) {
  const map = {
    new: 'New',
    accepted: 'Accepted',
    preparing: 'Preparing',
    ready: 'Ready',
    served: 'Served',
    completed: 'Completed',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    unpaid: 'Unpaid',
    partial: 'Partial',
    paid: 'Paid',
    refunded: 'Refunded',
  };
  return map[status] || status;
}

export function playOrderReadyChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = ctx.currentTime + idx * 0.12;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.35);
    });
  } catch {
    // Browser autoplay policies may block sound before user interaction
  }
}

export function normalizeIndianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits.length >= 10 ? digits : '';
}

export function getISTGreeting() {
  const hourStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: BUSINESS_TZ,
    hour: '2-digit',
    hour12: false,
  }).format(new Date());
  const hour = Number(hourStr);
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function buildPosOrderWhatsAppUrl(bill, origin = '') {
  const waPhone = normalizeIndianPhone(bill?.customerPhone || bill?.customer_phone);
  if (!waPhone) return null;
  const name = (bill.customerName || bill.customer_name || '').trim();
  const greeting = `${getISTGreeting()}${name ? ` ${name}` : ''}! 👋`;
  const orderTypeLabel = formatOrderType(bill.orderType || bill.order_type);
  const whenText = formatISTDateTime(bill.createdAt || bill.created_at || new Date().toISOString());
  const itemLines = (bill.items || [])
    .map((it) => {
      const qty = it.qty || it.quantity || 1;
      const label = it.variant_label || it.variant_label_snapshot;
      const extras = [
        label && label !== 'Standard' ? `(${label})` : '',
        it.waffle_base ? `[${it.waffle_base}]` : '',
        it.addon_names?.length ? `+ ${it.addon_names.join(', ')}` : '',
      ].filter(Boolean).join(' ');
      const lineTotal = (it.unit_paise ?? it.unit_price_paise ?? 0) * qty;
      return `• ${qty}× ${it.name || it.item_name_snapshot}${extras ? ` ${extras}` : ''} — ${formatINR(lineTotal)}`;
    })
    .join('\n');

  const subtotalPaise = bill.subtotal_paise ?? bill.subtotalPaise;
  const parcelPaise = bill.parcel_paise ?? bill.parcelPaise ?? 0;
  const discountPaise = bill.discount_paise ?? bill.discountPaise ?? 0;
  const taxPaise = bill.tax_paise ?? bill.taxPaise ?? 0;
  const totalText = formatINR(bill.total_paise ?? bill.totalPaise ?? 0);

  const costLines = [
    subtotalPaise !== undefined ? `Subtotal: ${formatINR(subtotalPaise)}` : null,
    parcelPaise > 0 ? `Parcel Charge: ${formatINR(parcelPaise)}` : null,
    discountPaise > 0 ? `Discount: −${formatINR(discountPaise)}` : null,
    taxPaise > 0 ? `GST: ${formatINR(taxPaise)}` : null,
    `*Total Amount: ${totalText}*`,
  ].filter(Boolean).join('\n');

  const paymentText = bill.payMode ? `\n*Payment:* ${String(bill.payMode).toUpperCase()}` : '';
  const trackingUrl = origin && bill.order_token ? `\n\nTrack Live Status: ${origin}/order/${bill.order_token}` : '';

  const text = `${greeting}\nThank you for ordering at *Chill-In Tenali*! 🍦\n\n*Order No:* ${bill.order_number}\n*Order Type:* ${orderTypeLabel}\n*Date & Time:* ${whenText}\n\n*Your Order:*\n${itemLines || 'Order confirmed'}\n\n${costLines}${paymentText}${trackingUrl}\n\nWe're preparing your order fresh and will notify you as soon as it's ready! 😊`;
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
}

export function buildOrderReadyWhatsAppUrl(order, origin = '') {
  const waPhone = normalizeIndianPhone(order?.customer_phone);
  if (!waPhone) return null;
  const greeting = order.customer_name ? `Hi ${order.customer_name}! ` : 'Hi! ';
  const isReady = order.order_status === 'ready';
  const where =
    order.order_type === 'dine_in' && order.table_number
      ? `We'll bring it to Table ${order.table_number} shortly.`
      : 'Please collect it fresh at the Chill-In counter.';
  const trackingUrl = origin && order.order_token ? `\nTrack: ${origin}/order/${order.order_token}` : '';
  const text = isReady
    ? `${greeting}Your Chill-In order *${order.order_number}* is *READY*! 🎉\n${where}${trackingUrl}\n\nThank you for chilling with us! 🍦`
    : `${greeting}Update on your Chill-In order *${order.order_number}*: Status is now *${formatStatusLabel(order.order_status).toUpperCase()}*.${trackingUrl}`;
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
}

export function sendBrowserNotification(title, body, tag = 'chillin-order') {
  try {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission !== 'granted') return false;
    new Notification(title, {
      body,
      icon: '/images/logo.jpg',
      badge: '/images/logo.jpg',
      tag,
      renotify: true,
    });
    return true;
  } catch {
    return false;
  }
}
