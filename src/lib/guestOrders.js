const HISTORY_KEY = 'chillin_order_history';
const LAST_KEY = 'chillin_last_order';
const MAX_ORDERS = 20;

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
          placed_at: last.placed_at || Date.now(),
        });
      }
    }

    return list
      .filter((x) => x && x.order_token)
      .sort((a, b) => Number(b.placed_at || 0) - Number(a.placed_at || 0))
      .slice(0, MAX_ORDERS);
  } catch {
    return [];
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
