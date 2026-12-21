// Supabase Edge Function: send-order-whatsapp
// Sends an automatic WhatsApp order confirmation message with FULL details
// (greeting, order number, IST time, itemized list, cost breakdown, live tracking link)
// via the official Meta WhatsApp Cloud API whenever a row is inserted into public.orders.
//
// Required Edge Function Secrets (Supabase Dashboard -> Edge Functions -> Secrets):
//   WHATSAPP_ACCESS_TOKEN       - Meta permanent system user access token (SERVER ONLY!)
//   WHATSAPP_PHONE_NUMBER_ID    - Meta WhatsApp Business Phone Number ID
//   WHATSAPP_WEBHOOK_SECRET     - Random secret checked in x-webhook-secret header
//   PUBLIC_SITE_URL             - e.g. https://chill-in-tenali1.vercel.app
//   SUPABASE_URL                - Provided automatically
//   SUPABASE_SERVICE_ROLE_KEY   - Provided automatically (SERVER ONLY!)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
};

function normalizeIndianPhone(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits.length >= 10 ? digits : '';
}

function formatINR(paise: number): string {
  return `₹${Math.round(Number(paise || 0) / 100).toLocaleString('en-IN')}`;
}

function formatISTDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(iso));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS });
  }

  try {
    const webhookSecret = Deno.env.get('WHATSAPP_WEBHOOK_SECRET');
    if (webhookSecret && req.headers.get('x-webhook-secret') !== webhookSecret) {
      return new Response(JSON.stringify({ error: 'Unauthorized webhook' }), {
        status: 401,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const token = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
    const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
    const siteUrl = Deno.env.get('PUBLIC_SITE_URL') || 'https://chill-in-tenali1.vercel.app';
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!token || !phoneNumberId || !supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({
          error: 'Meta WhatsApp Cloud API secrets not configured yet (WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID).',
        }),
        { status: 500, headers: { ...CORS, 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    const record = body?.record || body;
    if (!record?.id) {
      return new Response(JSON.stringify({ error: 'Missing order record.' }), {
        status: 400,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const toPhone = normalizeIndianPhone(record.customer_phone);
    if (!toPhone) {
      return new Response(JSON.stringify({ skipped: true, reason: 'No valid WhatsApp number on order' }), {
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: items } = await adminClient
      .from('order_items')
      .select('quantity, item_name_snapshot, variant_label_snapshot, line_total_paise')
      .eq('order_id', record.id)
      .order('created_at', { ascending: true });

    const itemLines = (items || [])
      .map(
        (it) =>
          `• ${it.quantity}× ${it.item_name_snapshot}${it.variant_label_snapshot ? ` (${it.variant_label_snapshot})` : ''} — ${formatINR(it.line_total_paise)}`
      )
      .join('\n');

    const orderTypeLabel = record.order_type === 'takeaway' ? 'Takeaway' : 'Dine-In';
    const greeting = `Hello ${record.customer_name || 'Guest'}! 👋`;
    const whenText = formatISTDateTime(record.created_at || new Date().toISOString());
    const trackUrl = record.order_token ? `\n\nTrack Live Status: ${siteUrl}/order/${record.order_token}` : '';

    const messageText = [
      greeting,
      'Thank you for ordering at *Chill-In Tenali*! 🍦',
      '',
      `*Order No:* ${record.order_number}`,
      `*Order Type:* ${orderTypeLabel}`,
      `*Date & Time:* ${whenText}`,
      '',
      '*Your Order:*',
      itemLines || 'Order confirmed',
      '',
      `Subtotal: ${formatINR(record.subtotal_paise)}`,
      record.parcel_paise > 0 ? `Parcel Charge: ${formatINR(record.parcel_paise)}` : null,
      record.discount_paise > 0 ? `Discount: −${formatINR(record.discount_paise)}` : null,
      record.tax_paise > 0 ? `GST: ${formatINR(record.tax_paise)}` : null,
      `*Total Amount: ${formatINR(record.total_paise)}*${trackUrl}`,
      '',
      "We're preparing your order fresh and will update you as soon as it's ready!",
    ]
      .filter((l) => l !== null)
      .join('\n');

    const waRes = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: toPhone,
        type: 'text',
        text: { body: messageText },
      }),
    });

    const waJson = await waRes.json();
    if (!waRes.ok) {
      return new Response(JSON.stringify({ error: 'Meta WhatsApp API error', details: waJson }), {
        status: waRes.status,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ sent: true, to: toPhone, meta: waJson }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error)?.message || 'WhatsApp send failed' }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
