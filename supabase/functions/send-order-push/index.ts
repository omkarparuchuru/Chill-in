// Supabase Edge Function: send-order-push
// Sends standards-compliant Web Push alerts to all subscribed active Chill-In staff devices
// when a new order is inserted (call via Supabase Database Webhook on public.orders INSERT).
//
// Required Edge Function Secrets (set in Supabase Dashboard -> Edge Functions -> Secrets):
//   VAPID_PUBLIC_KEY       - Base64url VAPID public key (also add as VITE_VAPID_PUBLIC_KEY in Vercel)
//   VAPID_PRIVATE_KEY      - Base64url VAPID private key (SERVER ONLY — never put in frontend!)
//   VAPID_SUBJECT          - e.g. mailto:owner@chillintenali.com
//   PUSH_WEBHOOK_SECRET    - Random secret checked in x-webhook-secret header
//   SUPABASE_URL           - Provided automatically by Supabase runtime
//   SUPABASE_SERVICE_ROLE_KEY - Provided automatically by Supabase runtime (SERVER ONLY)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
import webpush from 'npm:web-push@3.6.7';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS });
  }

  try {
    const webhookSecret = Deno.env.get('PUSH_WEBHOOK_SECRET');
    if (webhookSecret && req.headers.get('x-webhook-secret') !== webhookSecret) {
      return new Response(JSON.stringify({ error: 'Unauthorized webhook' }), {
        status: 401,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY');
    const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY');
    const vapidSubject = Deno.env.get('VAPID_SUBJECT') || 'mailto:admin@chillintenali.com';
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!vapidPublic || !vapidPrivate || !supabaseUrl || !serviceRoleKey) {
      return new Response(
        JSON.stringify({
          error: 'Push secrets not configured (VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY).',
        }),
        { status: 500, headers: { ...CORS, 'Content-Type': 'application/json' } }
      );
    }

    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const body = await req.json();
    const record = body?.record || body;
    const orderNumber = record?.order_number || 'New Order';
    const tablePart = record?.table_number ? ` • Table ${record.table_number}` : '';
    const typePart = record?.order_type ? ` (${String(record.order_type).replace('_', '-')})` : '';

    const payload = JSON.stringify({
      title: `New Order: ${orderNumber}`,
      body: `Incoming order${typePart}${tablePart}. Tap to open Live Orders.`,
      url: '/admin/orders',
      tag: `order-${record?.id || Date.now()}`,
    });

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: subs, error: subErr } = await adminClient
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('is_active', true);

    if (subErr) throw subErr;
    if (!subs || subs.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: 'No active subscriptions' }), {
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    let sent = 0;
    const expiredIds: string[] = [];
    const failures: Array<{ status?: number; message: string }> = [];

    await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payload,
            {
              TTL: 60,
              urgency: 'high',
            }
          );
          sent += 1;
        } catch (err) {
          const status = (err as { statusCode?: number })?.statusCode;
          const message = (err as { body?: string; message?: string })?.body || (err as Error)?.message || 'Push error';
          failures.push({ status, message: String(message).slice(0, 180) });
          console.error('webpush send failed:', status, message);
          if (status === 404 || status === 410) {
            expiredIds.push(sub.id);
          }
        }
      })
    );

    if (expiredIds.length > 0) {
      await adminClient.from('push_subscriptions').delete().in('id', expiredIds);
    }

    return new Response(
      JSON.stringify({ sent, removedExpired: expiredIds.length, total: subs.length, failures }),
      { headers: { ...CORS, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error)?.message || 'Push failed' }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
