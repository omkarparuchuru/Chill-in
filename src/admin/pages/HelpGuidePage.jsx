import React, { useState } from 'react';
import { HelpCircle, Search } from 'lucide-react';

const GUIDE_SECTIONS = [
  {
    title: 'Dashboard & Live Orders',
    body: 'Track today’s sales, collections, pending/preparing/completed orders, and live incoming website/QR/POS orders. Accept orders promptly to silence the loud alarm, update prep status, confirm Cash/UPI payment manually, or cancel with a reason.',
  },
  {
    title: 'POS Billing (Dine-In & Takeaway)',
    body: 'Tap items to build a bill. Choose Dine-In (and select the active table) or Takeaway (table hidden, parcel charges applied). Enter Customer Name and 10-digit WhatsApp number. Supports Cash, UPI, Card, Split, or Pending payment, printable receipt, and WhatsApp bill sharing.',
  },
  {
    title: 'Kitchen Display (KDS)',
    body: 'Tablet-friendly view showing New, Accepted, Preparing, and Ready orders with elapsed timers and special instructions. Kitchen staff do not see financial or private customer contact data.',
  },
  {
    title: 'Tables, Takeaway QR & Service Requests',
    body: 'Create dine-in tables to generate unique validated QR codes (/?table=token). Download or print the dedicated Takeaway Counter QR (/?mode=takeaway). Handle live Call Waiter and Request Bill requests here, and close table sessions once settled.',
  },
  {
    title: 'Menu Items, Categories & Inventory',
    body: 'Pause or resume items/categories in real time — changes reflect instantly on the customer website with zero redeployment. Track ingredients, recipes, wastage, low-stock alerts, and expiry dates in Inventory.',
  },
  {
    title: 'Collections, Expenses & Reports',
    body: 'Confirm Cash/UPI/Card collections separately from sales revenue. Record daily expenses and cash closing. Export CSV/PDF/printable reports restricted to authorised roles.',
  },
  {
    title: 'Customers, Loyalty & Rewards',
    body: 'View consented member profiles and segments (New, Returning, Frequent, Inactive, Reward-Eligible). Loyalty rules remain inactive until approved and enabled by the Owner. Issue stamps only after a qualifying order is paid and completed.',
  },
  {
    title: 'Referrals, Coupons & Marketing Campaigns',
    body: 'Review referral events, block suspicious/self-referrals, and manage reward coupons (all start inactive until owner approval). Marketing reminders respect separate marketing consent and Asia/Kolkata timezone.',
  },
  {
    title: 'Store Settings, Ringtone & WhatsApp Reports',
    body: 'Open/close store, pause incoming orders, configure GST (off by default), choose/upload loud order ringtone, set your Google Review URL (+ printable QR), and configure automated daily WhatsApp report recipient & IST hour.',
  },
  {
    title: 'Notifications & External Setup Status',
    body: 'Foreground alerts & loud ringtones work while the Admin app is open. Closed-app Web Push, automated Meta WhatsApp Cloud API reports, and Google/Apple Wallet passes require deploying Edge Functions and adding external secrets in Supabase & Vercel.',
  },
];

export default function HelpGuidePage() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const visible = GUIDE_SECTIONS.filter(
    (s) => !q || s.title.toLowerCase().includes(q) || s.body.toLowerCase().includes(q)
  );

  return (
    <div style={{ maxWidth: 880 }}>
      <div className="adm-card" style={{ marginBottom: 16 }}>
        <div className="adm-card-header" style={{ marginBottom: 10 }}>
          <h2 className="adm-card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <HelpCircle size={19} color="var(--adm-primary)" />
            Admin Operations &amp; Help Guide
          </h2>
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--adm-muted)' }} />
          <input
            className="adm-input"
            style={{ width: '100%', paddingLeft: 32 }}
            placeholder="Search help topics (e.g. QR, POS, Loyalty, WhatsApp)…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {visible.map((sec) => (
          <div key={sec.title} className="adm-card">
            <h3 style={{ fontFamily: 'Fredoka, sans-serif', fontSize: '1rem', marginBottom: 6 }}>
              {sec.title}
            </h3>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.55, color: 'var(--adm-text-2)', margin: 0 }}>
              {sec.body}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
