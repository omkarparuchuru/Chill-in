import { useState, useEffect, useCallback } from 'react';
import { MENU_CATEGORIES, FRONT_PAGE_SECTIONS } from '../data/menuData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const IMAGE_VER = '?v=20270101';

const UPDATED_ITEM_IMAGES = {
  'shake-mango': '/images/items/shake-mango.jpg',
  'shake-pineapple': '/images/items/shake-pineapple.jpg',
  'shake-orange': '/images/items/shake-orange.jpg',
  'shake-choco-chips': '/images/items/shake-chocochips.jpg',
  'mock-kiwi': '/images/items/kiwi-mocktail.jpg',
};

const FRESH_IMAGE_PATHS = new Set([
  '/images/items/cookie-bowl-dark.jpg',
  '/images/items/cookie-bowl-nutella.jpg',
  '/images/items/cookie-bowl-peanut-butter.jpg',
  '/images/items/shake-oreo.jpg',
  '/images/items/shake-chocolate.jpg',
  '/images/items/strawberry-shake.jpg',
  '/images/items/shake-mango.jpg',
  '/images/items/shake-pineapple.jpg',
  '/images/items/kiwi-mocktail.jpg',
  '/images/items/mocktail-cola.jpg',
  '/images/items/mojito-mint.jpg',
  '/images/items/mocktail-mango.jpg',
  '/images/items/mocktail-strawberry.jpg',
]);

function resolveItemImage(itemId, rawUrl) {
  const base = UPDATED_ITEM_IMAGES[itemId] || rawUrl;
  if (!base) return base;
  return FRESH_IMAGE_PATHS.has(base) ? `${base}${IMAGE_VER}` : base;
}

const DEFAULT_STORE_SETTINGS = {
  restaurant_name: 'Chill-In Ice Cream Rolls',
  short_name: 'Chill-In',
  logo_url: '/images/logo.jpg',
  phone: '6305544902',
  whatsapp_phone: '6305544902',
  address: 'Tenali, Andhra Pradesh',
  business_hours: '11:00 AM – 11:00 PM',
  is_store_open: true,
  orders_paused: false,
  scheduled_ordering_enabled: false,
  store_closed_message:
    'We are currently closed. You can browse our menu and visit us during business hours.',
  accepted_order_types: ['dine_in', 'takeaway'],
  gst_enabled: false,
  gst_percent: 0,
  prep_time_standard_mins: 15,
  prep_time_pizza_mins: 20,
};

function buildFrontSectionsFromCategories(categories) {
  const coveredIds = new Set();
  const sections = FRONT_PAGE_SECTIONS.map((sec) => {
    const matched = categories.filter((c) => sec.categoryIds.includes(c.id));
    for (const c of matched) coveredIds.add(c.id);
    return {
      ...sec,
      _hasCategory: matched.length > 0,
      isPaused: matched.length > 0 && matched.every((c) => c.isPaused),
    };
  }).filter((sec) => sec._hasCategory);

  // Dynamically include any newly added DB category not listed in FRONT_PAGE_SECTIONS
  for (const cat of categories) {
    if (coveredIds.has(cat.id)) continue;
    const prices = (cat.items || [])
      .flatMap((it) => (it.variants || []).map((v) => v.price))
      .filter((p) => typeof p === 'number' && !Number.isNaN(p));
    const priceRange =
      prices.length === 0
        ? 'See Menu'
        : Math.min(...prices) === Math.max(...prices)
          ? `₹${Math.min(...prices)}`
          : `₹${Math.min(...prices)} – ₹${Math.max(...prices)}`;

    sections.push({
      id: cat.frontSectionId || cat.id,
      title: cat.title,
      tagline: cat.subtitle || `${cat.items?.length || 0} items available`,
      priceRange,
      badge: cat.badge || `${cat.items?.length || 0} Items`,
      image: cat.image || '/images/logo.jpg',
      categoryIds: [cat.id],
      isPaused: Boolean(cat.isPaused),
    });
  }

  return sections;
}

const PLAIN_WAFFLE_IDS = new Set(['waffle-plain-dark', 'waffle-plain-milk', 'waffle-plain-white']);
const DEFAULT_WAFFLE_DIPS = ['Dark Chocolate', 'Milk Chocolate', 'White Chocolate'];

function normalizeStaticCategories() {
  return MENU_CATEGORIES.map((cat) => ({
    ...cat,
    isPaused: false,
    items: cat.items.map((item) => ({
      ...item,
      isAvailable: true,
      categoryPaused: false,
      unavailableReason: null,
    })),
  }));
}

export function isWithinScheduleIST(fromTime, untilTime) {
  if (!fromTime || !untilTime) return true;
  const nowStr = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date());
  return nowStr >= fromTime && nowStr <= untilTime;
}

export function usePublicMenu() {
  const [categories, setCategories] = useState(() =>
    isSupabaseConfigured ? [] : normalizeStaticCategories()
  );
  const [storeSettings, setStoreSettings] = useState(DEFAULT_STORE_SETTINGS);
  const [activeOffers, setActiveOffers] = useState([]);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [source, setSource] = useState(isSupabaseConfigured ? 'database' : 'local-fallback');
  const [error, setError] = useState('');

  const fetchFromDatabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    try {
      const [catRes, itemRes, varRes, addonRes, settingsRes, offersRes] = await Promise.all([
        supabase
          .from('categories')
          .select('*')
          .eq('is_archived', false)
          .order('display_order', { ascending: true }),
        supabase
          .from('public_menu_items')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('public_menu_variants')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('menu_addons')
          .select('*')
          .eq('is_available', true)
          .order('display_order', { ascending: true }),
        supabase.from('public_store_settings').select('*').maybeSingle(),
        supabase
          .from('offers')
          .select('id, title, description, offer_type, coupon_code, discount_percent, discount_paise, min_order_paise, ends_at')
          .eq('is_active', true)
          .eq('show_on_menu', true),
      ]);

      if (catRes.error) throw catRes.error;
      if (itemRes.error) throw itemRes.error;
      if (varRes.error) throw varRes.error;

      // If DB schema exists but menu hasn't been seeded yet, keep fallback safely with warning
      if (!catRes.data || catRes.data.length === 0) {
        setCategories(normalizeStaticCategories());
        setSource('local-unseeded');
        setLoading(false);
        return;
      }

      const variantsByItem = new Map();
      for (const v of varRes.data || []) {
        if (!variantsByItem.has(v.menu_item_id)) variantsByItem.set(v.menu_item_id, []);
        variantsByItem.get(v.menu_item_id).push(v);
      }

      const addonsByItem = new Map();
      const addonsByVariant = new Map();
      for (const a of addonRes.data || []) {
        const mapped = {
          id: a.addon_key,
          name: a.name,
          price: Math.round(Number(a.price_paise || 0) / 100),
          pricePaise: Number(a.price_paise || 0),
        };
        if (a.variant_id) {
          if (!addonsByVariant.has(a.variant_id)) addonsByVariant.set(a.variant_id, []);
          addonsByVariant.get(a.variant_id).push(mapped);
        } else {
          if (!addonsByItem.has(a.menu_item_id)) addonsByItem.set(a.menu_item_id, []);
          addonsByItem.get(a.menu_item_id).push(mapped);
        }
      }

      const itemsByCat = new Map();
      const catById = new Map();
      for (const c of catRes.data) catById.set(c.id, c);

      for (const row of itemRes.data || []) {
        const cat = catById.get(row.category_id);
        if (!cat) continue;

        const rawVars = variantsByItem.get(row.id) || [];
        const variants =
          rawVars.length > 0
            ? rawVars.map((v) => ({
                id: v.id,
                label: v.label,
                price: v.price_paise !== null && v.price_paise !== undefined ? Math.round(v.price_paise / 100) : null,
                pricePaise: v.price_paise,
                priceLabel: v.price_label || undefined,
                parcelCharge:
                  v.parcel_charge_paise !== null && v.parcel_charge_paise !== undefined
                    ? Math.round(v.parcel_charge_paise / 100)
                    : undefined,
                image: v.image_url || undefined,
                isAvailable: v.is_available !== false,
                addOns: addonsByVariant.get(v.id) || undefined,
              }))
            : [
                {
                  label: 'Standard',
                  price:
                    row.selling_price_paise !== null && row.selling_price_paise !== undefined
                      ? Math.round(row.selling_price_paise / 100)
                      : null,
                  pricePaise: row.selling_price_paise,
                  isAvailable: true,
                },
              ];

        const catSchedOk = isWithinScheduleIST(cat.available_from, cat.available_until);
        const itemSchedOk = isWithinScheduleIST(row.available_from, row.available_until);
        const limitReached = row.daily_limit !== null && row.sold_today >= row.daily_limit;

        let unavailableReason = null;
        if (cat.is_paused) unavailableReason = 'Category Paused';
        else if (!catSchedOk) unavailableReason = 'Unavailable Now';
        else if (!row.is_available) unavailableReason = 'Sold Out';
        else if (!itemSchedOk) unavailableReason = 'Unavailable Now';
        else if (limitReached) unavailableReason = 'Sold Out Today';

        const mappedItem = {
          id: row.id,
          name: row.name,
          localName: row.local_name || undefined,
          description: row.description || '',
          image: resolveItemImage(row.id, row.image_url || cat.image_url),
          parcelCharge:
            row.parcel_charge_paise !== null && row.parcel_charge_paise !== undefined
              ? Math.round(row.parcel_charge_paise / 100)
              : Math.round((cat.parcel_charge_paise || 0) / 100),
          noParcel: Boolean(row.no_parcel),
          popular: Boolean(row.is_popular),
          weekendOnly: Boolean(row.is_weekend_only),
          seasonal: Boolean(row.is_seasonal),
          featured: Boolean(row.is_featured),
          customizable: Boolean(row.scoop_slots),
          hasChocolateDip:
            row.category_id === 'stick-waffles' &&
            !PLAIN_WAFFLE_IDS.has(row.id) &&
            !String(row.name || '').toLowerCase().startsWith('plain '),
          scoopSlots: row.scoop_slots || undefined,
          scoopOptions: row.scoop_options || undefined,
          addOns: addonsByItem.get(row.id) || undefined,
          variants,
          isAvailable: !unavailableReason,
          categoryPaused: Boolean(cat.is_paused),
          unavailableReason,
          prepTimeMins: row.prep_time_mins,
        };

        if (!itemsByCat.has(row.category_id)) itemsByCat.set(row.category_id, []);
        itemsByCat.get(row.category_id).push(mappedItem);
      }

      const mappedCategories = catRes.data.map((c) => ({
        id: c.id,
        title: c.title,
        group: c.group_name,
        frontSectionId: c.front_section_id,
        subtitle: c.subtitle,
        badge: c.badge,
        image: c.image_url,
        parcelCharge: Math.round((c.parcel_charge_paise || 0) / 100),
        prepTime: c.id === 'scoops' ? '< 5 mins' : c.prep_time_label,
        isPaused: Boolean(c.is_paused),
        waffleOptions: c.waffle_bases?.length
          ? { bases: c.waffle_bases, chocolates: DEFAULT_WAFFLE_DIPS }
          : undefined,
        items: itemsByCat.get(c.id) || [],
      }));

      setCategories(mappedCategories);
      if (settingsRes.data) setStoreSettings({ ...DEFAULT_STORE_SETTINGS, ...settingsRes.data });
      if (offersRes.data) setActiveOffers(offersRes.data);
      setSource('database');
      setError('');
    } catch (err) {
      setError(err?.message || 'Unable to load live menu from database.');
      // Do NOT hide DB error silently if configured; still keep existing menu readable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFromDatabase();
  }, [fetchFromDatabase]);

  // Real-time synchronization for menu availability, prices, store status, offers
  // Debounced (400ms) so bulk updates or rapid changes trigger only ONE fetch.
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let timer = null;
    const scheduleRefresh = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        fetchFromDatabase();
      }, 400);
    };

    const channel = supabase
      .channel('public-menu-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_items' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_variants' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'menu_addons' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'store_settings' }, scheduleRefresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'offers' }, scheduleRefresh)
      .subscribe();

    const onFocus = () => scheduleRefresh();
    window.addEventListener('focus', onFocus);

    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('focus', onFocus);
      supabase.removeChannel(channel);
    };
  }, [fetchFromDatabase]);

  return {
    categories,
    frontSections: buildFrontSectionsFromCategories(categories),
    storeSettings,
    activeOffers,
    loading,
    source,
    error,
    refresh: fetchFromDatabase,
  };
}
