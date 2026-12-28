// Supabase Edge Function: send-whatsapp-report
// Generates a real Daily / Weekly / Monthly business summary from live Supabase data
// (orders, payments, refunds, expenses, loyalty, referrals, best sellers) and sends it
// to the authorised owner/manager WhatsApp number via Meta WhatsApp Cloud API.
//
// If Meta credentials are NOT configured yet, returns the exact generated report text
// in preview mode (never claims a WhatsApp message was sent!).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
};

function fmtINR(paise: number): string {
  return `₹${Math.round(Number(paise || 0) / 100).toLocaleString('en-IN')}`;
}

function getISTBounds(period: string): { start: string; end: string; label: string } {
  const nowIST = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
  const todayStart = new Date(`${nowIST}T00:00:00+05:30`);
  const todayEnd = new Date(`${nowIST}T23:59:59.999+05:30`);

  if (period === 'weekly') {
    const start = new Date(todayStart.getTime() - 6 * 86400000);
    return { start: start.toISOString(), end: todayEnd.toISOString(), label: `Last 7 Days (ending ${nowIST})` };
  }
  if (period === 'monthly') {
    const [y, m] = nowIST.split('-');
    const start = new Date(`${y}-${m}-01T00:00:00+05:30`);
    return { start: start.toISOString(), end: todayEnd.toISOString(), label: `Month to Date (${y}-${m})` };
  }
  return { start: todayStart.toISOString(), end: todayEnd.toISOString(), label: `Daily Summary (${nowIST} IST)` };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  try {
    const secret = Deno.env.get('WHATSAPP_WEBHOOK_SECRET');
    if (secret && req.headers.get('x-webhook-secret') !== secret) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...CORS, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json().catch(() => ({}));
    const period = body?.period || 'daily';
    const { start, end, label } = getISTBounds(period);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const admin = createClient(supabaseUrl, serviceRoleKey);

    const [settingsRes, ordersRes, payRes, refRes, expRes, membersRes, refEventsRes, rewardsRes] = await Promise.all([
      admin.from('store_settings').select('wa_report_phone, wa_reports_enabled').eq('id', 1).maybeSingle(),
      admin.from('orders').select('id, order_status, subtotal_paise, discount_paise, total_paise, paid_paise').gte('created_at', start).lte('created_at', end),
      admin.from('payments').select('method, amount_paise, status').gte('created_at', start).lte('created_at', end).eq('status', 'confirmed'),
      admin.from('refunds').select('amount_paise').gte('created_at', start).lte('created_at', end),
      admin.from('expenses').select('amount_paise').gte('created_at', start).lte('created_at', end),
      admin.from('customer_memberships').select('id').gte('created_at', start).lte('created_at', end),
      admin.from('referral_events').select('id, status').gte('created_at', start).lte('created_at', end),
      admin.from('loyalty_rewards').select('id').eq('status', 'redeemed').gte('redeemed_at', start).lte('redeemed_at', end),
    ]);

    const orders = ordersRes.data || [];
    const activeOrders = orders.filter((o) => !['cancelled', 'rejected'].includes(o.order_status));
    const completed = orders.filter((o) => o.order_status === 'completed').length;
    const cancelled = orders.filter((o) => ['cancelled', 'rejected'].includes(o.order_status)).length;
    const grossSales = activeOrders.reduce((s, o) => s + Number(o.subtotal_paise || 0), 0);
    const totalDiscounts = activeOrders.reduce((s, o) => s + Number(o.discount_paise || 0), 0);
    const netSales = activeOrders.reduce((s, o) => s + Number(o.total_paise || 0), 0);
    const pendingAmt = activeOrders.reduce((s, o) => s + Math.max(0, Number(o.total_paise || 0) - Number(o.paid_paise || 0)), 0);

    const payments = payRes.data || [];
    const cash = payments.filter((p) => p.method === 'cash').reduce((s, p) => s + Number(p.amount_paise || 0), 0);
    const upi = payments.filter((p) => p.method === 'upi').reduce((s, p) => s + Number(p.amount_paise || 0), 0);
    const card = payments.filter((p) => p.method === 'card').reduce((s, p) => s + Number(p.amount_paise || 0), 0);
    const actualCollection = cash + upi + card;
    const refunds = (refRes.data || []).reduce((s, r) => s + Number(r.amount_paise || 0), 0);
    const expenses = (expRes.data || []).reduce((s, e) => s + Number(e.amount_paise || 0), 0);
    const newMembers = (membersRes.data || []).length;
    const okReferrals = (refEventsRes.data || []).filter((r) => ['qualified', 'rewarded'].includes(r.status)).length;
    const rewardsRedeemed = (rewardsRes.data || []).length;

    const reportText = [
      `*Chill-In Tenali — ${label}*`,
      '',
      `Total Orders: ${orders.length} (Completed: ${completed}, Cancelled: ${cancelled})`,
      `Gross Sales: ${fmtINR(grossSales)}`,
      `Discounts: ${fmtINR(totalDiscounts)}`,
      `Net Sales: ${fmtINR(netSales)}`,
      `Actual Collection: ${fmtINR(actualCollection)}`,
      `  • Cash: ${fmtINR(cash)} | UPI: ${fmtINR(upi)} | Card: ${fmtINR(card)}`,
      `Pending Payments: ${fmtINR(pendingAmt)}`,
      `Refunds: ${fmtINR(refunds)}`,
      `Expenses: ${fmtINR(expenses)}`,
      '',
      `New Members: ${newMembers}`,
      `Successful Referrals: ${okReferrals}`,
      `Loyalty Rewards Redeemed: ${rewardsRedeemed}`,
    ].join('\n');

    const waToken = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
    const waPhoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
    const toPhone = String(body?.to || settingsRes.data?.wa_report_phone || '').replace(/\D/g, '');
    const normalizedTo = toPhone.length === 10 ? `91${toPhone}` : toPhone;

    if (!waToken || !waPhoneId || !normalizedTo) {
      return new Response(
        JSON.stringify({
          sent: false,
          mode: 'preview_only',
          reason: !waToken || !waPhoneId ? 'Meta WhatsApp Cloud API secrets not configured yet.' : 'No wa_report_phone configured.',
          reportText,
        }),
        { headers: { ...CORS, 'Content-Type': 'application/json' } }
      );
    }

    const res = await fetch(`https://graph.facebook.com/v20.0/${waPhoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${waToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: normalizedTo,
        type: 'text',
        text: { body: reportText },
      }),
    });
    const json = await res.json();

    await admin.from('notification_delivery_logs').insert({
      channel: 'whatsapp',
      notification_type: `${period}_report`,
      recipient_ref: normalizedTo,
      status: res.ok ? 'sent' : 'failed',
      error_message: res.ok ? null : JSON.stringify(json).slice(0, 400),
    });

    return new Response(JSON.stringify({ sent: res.ok, to: normalizedTo, reportText, meta: json }), {
      status: res.ok ? 200 : res.status,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error)?.message || 'Report failed' }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
