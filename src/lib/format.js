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

export function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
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
