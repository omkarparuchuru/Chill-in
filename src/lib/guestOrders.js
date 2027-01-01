const HISTORY_KEY = 'chillin_order_history';
const LAST_KEY = 'chillin_last_order';
const MAX_ORDERS = 20;
const COMPLETED_TTL_MS = 3 * 24 * 60 * 60 * 1000; // Auto-hide completed orders after 3 days on user side

export function getGuestOrderHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    let list = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(list)) list = [];

    // Migrate legacy single last-order reference if present
    const lastRaw = localStorage.getItem(LAST_KEY);
    if (lastRaw) {
      const last = JSON.parse(lastRaw);
      if (last?.order_token && !list.some((x) => x.order_token === last.order_token)) {
        list.unshift({
          order_number: last.order_number || 'Order',
          order_token: last.order_token,
          total_paise: last.total_paise ?? null,
          order_type: last.order_type || null,
          table_number: last.table_number || null,
          status: last.status || null,
          completed_at: last.completed_at || null,
          placed_at: last.placed_at || Date.now(),
        });
      }
    }

    const now = Date.now();
    const cleaned = list
      .filter((x) => {
        if (!x || !x.order_token) return false;
        const done = x.status === 'completed' || x.status === 'cancelled';
        if (done) {
          const refTime = Number(x.completed_at || x.placed_at || 0);
          if (refTime > 0 && now - refTime > COMPLETED_TTL_MS) return false;
        }
        return true;
      })
      .sort((a, b) => Number(b.placed_at || 0) - Number(a.placed_at || 0))
      .slice(0, MAX_ORDERS);

    if (cleaned.length !== list.length) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(cleaned));
    }
    return cleaned;
  } catch {
    return [];
  }
}

export function updateGuestOrderStatus(orderToken, status) {
  if (!orderToken || !status) return;
  try {
    const prev = getGuestOrderHistory();
    let changed = false;
    const next = prev.map((x) => {
      if (x.order_token !== orderToken) return x;
      if (x.status === status) return x;
      changed = true;
      const isDone = status === 'completed' || status === 'cancelled';
      return {
        ...x,
        status,
        completed_at: isDone ? (x.completed_at || Date.now()) : x.completed_at,
      };
    });
    if (changed) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event('chillin-order-placed'));
    }
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

export function addGuestOrder(entry) {
  if (!entry?.order_token) return;
  try {
    const record = {
      order_number: entry.order_number || 'Order',
      order_token: entry.order_token,
      total_paise: entry.total_paise ?? null,
      order_type: entry.order_type || null,
      table_number: entry.table_number || null,
      status: entry.status || 'new',
      completed_at: null,
      placed_at: entry.placed_at || Date.now(),
    };

    localStorage.setItem(LAST_KEY, JSON.stringify(record));

    const prev = getGuestOrderHistory().filter((x) => x.order_token !== record.order_token);
    const next = [record, ...prev].slice(0, MAX_ORDERS);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('chillin-order-placed'));
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}
