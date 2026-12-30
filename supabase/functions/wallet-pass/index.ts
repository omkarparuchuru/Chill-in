// Supabase Edge Function: wallet-pass
// Phase B scaffold for Google Wallet & Apple Wallet loyalty pass signing.
// Honestly returns status: 'pending_external_setup' until issuer accounts,
// certificates, and signing secrets are configured in Supabase Edge Function Secrets.
//
// Google Wallet secrets: GOOGLE_WALLET_ISSUER_ID, GOOGLE_WALLET_SERVICE_ACCOUNT_JSON
// Apple Wallet secrets:  APPLE_PASS_TYPE_ID, APPLE_TEAM_ID, APPLE_PASS_CERT_P12_BASE64, APPLE_PASS_CERT_PASSWORD

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  try {
    const { provider } = await req.json().catch(() => ({}));
    const googleReady = Boolean(
      Deno.env.get('GOOGLE_WALLET_ISSUER_ID') &&
      Deno.env.get('GOOGLE_WALLET_SERVICE_ACCOUNT_JSON')
    );
    const appleReady = Boolean(
      Deno.env.get('APPLE_PASS_TYPE_ID') &&
      Deno.env.get('APPLE_TEAM_ID') &&
      Deno.env.get('APPLE_PASS_CERT_P12_BASE64')
    );

    if (provider === 'google' && !googleReady) {
      return new Response(
        JSON.stringify({
          ok: false,
          status: 'pending_external_setup',
          provider: 'google',
          message: 'Google Wallet requires Issuer ID and Service Account JSON in Supabase Edge Function Secrets.',
        }),
        { status: 501, headers: { ...CORS, 'Content-Type': 'application/json' } }
      );
    }

    if (provider === 'apple' && !appleReady) {
      return new Response(
        JSON.stringify({
          ok: false,
          status: 'pending_external_setup',
          provider: 'apple',
          message: 'Apple Wallet requires Apple Developer Pass Type ID, Team ID, and signed .p12 certificate.',
        }),
        { status: 501, headers: { ...CORS, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true, googleReady, appleReady }),
      { headers: { ...CORS, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error)?.message || 'Wallet error' }), {
      status: 500,
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }
});
