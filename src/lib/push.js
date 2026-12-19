import { supabase } from './supabase';

export const isPushConfigured = Boolean(import.meta.env.VITE_VAPID_PUBLIC_KEY);

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

export function isPushSupported() {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

export async function getExistingPushSubscription(registration) {
  if (!isPushSupported() || !registration) return null;
  try {
    return await registration.pushManager.getSubscription();
  } catch {
    return null;
  }
}

export async function subscribeAdminPush({ registration, userId }) {
  if (!isPushConfigured) {
    throw new Error(
      'Background Web Push is not configured yet. Add VITE_VAPID_PUBLIC_KEY and deploy supabase/functions/send-order-push first.'
    );
  }
  if (!isPushSupported()) {
    throw new Error('This browser does not support Web Push notifications.');
  }
  if (!registration || !supabase || !userId) {
    throw new Error('Admin service worker or staff session is not ready yet.');
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    throw new Error('Notification permission denied in browser settings.');
  }

  const sub =
    (await registration.pushManager.getSubscription()) ||
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(import.meta.env.VITE_VAPID_PUBLIC_KEY),
    }));

  const json = sub.toJSON();
  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: userId,
      endpoint: sub.endpoint,
      p256dh: json.keys?.p256dh || '',
      auth: json.keys?.auth || '',
      user_agent: navigator.userAgent.slice(0, 240),
      is_active: true,
    },
    { onConflict: 'endpoint' }
  );

  if (error) throw error;
  return sub;
}

export async function unsubscribeAdminPush(registration) {
  if (!isPushSupported() || !registration) return;
  const sub = await registration.pushManager.getSubscription();
  if (!sub) return;
  const endpoint = sub.endpoint;
  await sub.unsubscribe();
  if (supabase) {
    await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint);
  }
}
