'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import LeadsTable from './admin/LeadsTable';
import TrafficSourcesTable from './admin/TrafficSourcesTable';
import FunnelAnalytics from './admin/funnel-analytics';
import VSLDropoffAnalytics from './admin/vsl-dropoff-analytics';
import ScrollDropoffAnalytics from './admin/scroll-dropoff-analytics';
import CustomerJourneyAnalytics from './admin/customer-journey-analytics';
import AbandonedFunnelAnalytics from './admin/abandoned-funnel-analytics';
import PaymentsAnalytics from './admin/payments-analytics';
import { RevenueIntelligence } from './admin/RevenueIntelligence';
import { CustomerLifetimeValue } from './admin/CustomerLifetimeValue';
import { RevtrackDashboard } from './admin/RevtrackDashboard';
import ApplicationsTable from './admin/ApplicationsTable';
import FormSubmissionsTable from './admin/FormSubmissionsTable';
import { WorkWithMeLeads } from './admin/WorkWithMeLeads';
import WaitlistDashboard from './admin/waitlist/WaitlistDashboard';

type Tab = 'dashboard' | 'revtrack' | 'revenue' | 'clv' | 'applications' | 'formSubmissions' | 'leads' | 'traffic' | 'funnel' | 'vsl' | 'scroll' | 'journey' | 'abandoned' | 'payments' | 'workWithMe' | 'emailLeads' | 'waitlist';

const WHATSAPP_BASE = 'https://web.whatsapp.com';
const formatMoney = (cents: number) => `$${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const timeAgo = (dateStr: string | null) => {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
};

const stageLabel = (event: string | null) => {
  if (!event) return '';
  if (event === 'pricing_plan_selected') return 'Selected a plan';
  if (event === 'checkout_initiated' || event === 'stripe_checkout_initiated') return 'Reached checkout';
  if (event === 'pricing_view') return 'Viewed pricing';
  if (event === 'email_submit') return 'Submitted email';
  if (event === 'vsl_start') return 'Started VSL';
  if (event === 'concierge_deposit_paid') return 'Paid deposit';
  if (event === 'la2027_deposit_paid') return 'Paid deposit (LA 2027)';
  if (event === 'payment_complete') return 'Paid in full';
  return event;
};

const navItems: { key: Tab; label: string }[] = [
  { key: 'dashboard', label: 'Overview' },
  { key: 'revtrack', label: 'Revtrack' },
  { key: 'payments', label: 'Payments' },
  { key: 'leads', label: 'Leads' },
  { key: 'funnel', label: 'Funnel' },
  { key: 'traffic', label: 'Traffic' },
  { key: 'revenue', label: 'Revenue' },
  { key: 'clv', label: 'LTV' },
  { key: 'vsl', label: 'VSL' },
  { key: 'scroll', label: 'Scroll' },
  { key: 'journey', label: 'Journey' },
  { key: 'abandoned', label: 'Abandoned' },
  { key: 'waitlist', label: 'Waitlist' },
  { key: 'applications', label: 'Applications' },
  { key: 'workWithMe', label: '3weeks' },
  { key: 'emailLeads', label: 'Email' },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState({ monthRevenue: 0, todayRevenue: 0, newLeads: 0, newLeadsThisMonth: 0, newCustomers: 0, readyToJoin: 0, newClients: 0, hotLeadsCount: 0, visitorsToday: 0, visitorsWeek: 0, ytViews: 0, ytClicks: 0, ytCvr: 0, salesUnique: 0, salesOfferDoc: 0, salesEmails: 0 });
  const [groups, setGroups] = useState({ newLeads: [], readyToJoin: [], newClients: [], newCustomers: [], hotLeads: [] });
  const [dismissedClients, setDismissedClients] = useState<Set<string>>(new Set());
  const dismissClient = async (id: string) => {
    await fetch('/api/admin/dismiss-lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: id }) });
    setDismissedClients(prev => new Set(prev).add(id));
  };

  const [unreadCount, setUnreadCount] = useState(0);
  const [programmeLive, setProgrammeLive] = useState<boolean | null>(null);
  const [programmeSaving, setProgrammeSaving] = useState(false);
  const [programmeExpanded, setProgrammeExpanded] = useState(false);
  const [conciergeLive, setConciergeLive] = useState<boolean | null>(null);
  const [conciergeSaving, setConciergeSaving] = useState(false);
  const [la2027Live, setLa2027Live] = useState<boolean | null>(null);
  const [la2027Saving, setLa2027Saving] = useState(false);

  useEffect(() => { fetchStats(); }, []);

  // Load programme live state
  useEffect(() => {
    fetch('/api/admin/programme-state?key=programme_live')
      .then(res => res.json())
      .then(data => {
        if (typeof data.live === 'boolean') setProgrammeLive(data.live);
      })
      .catch(() => {});
    fetch('/api/admin/programme-state?key=programme_live_concierge')
      .then(res => res.json())
      .then(data => {
        if (typeof data.live === 'boolean') setConciergeLive(data.live);
      })
      .catch(() => {});
    fetch('/api/admin/programme-state?key=programme_live_la2027')
      .then(res => res.json())
      .then(data => {
        if (typeof data.live === 'boolean') setLa2027Live(data.live);
      })
      .catch(() => {});
  }, []);

  const toggleProgrammeLive = async () => {
    if (programmeLive === null || programmeSaving) return;
    const next = !programmeLive;
    setProgrammeSaving(true);
    try {
      const res = await fetch('/api/admin/programme-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ live: next, key: 'programme_live' }),
      });
      if (!res.ok) throw new Error('Failed to save');
      setProgrammeLive(next);
    } catch (err) {
      console.error('[programme-state] Toggle failed:', err);
      alert('Failed to update programme state. Please try again.');
    } finally {
      setProgrammeSaving(false);
    }
  };

  const toggleConciergeLive = async () => {
    if (conciergeLive === null || conciergeSaving) return;
    const next = !conciergeLive;
    setConciergeSaving(true);
    try {
      const res = await fetch('/api/admin/programme-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ live: next, key: 'programme_live_concierge' }),
      });
      if (!res.ok) throw new Error('Failed to save');
      setConciergeLive(next);
    } catch (err) {
      console.error('[programme-state] Concierge toggle failed:', err);
      alert('Failed to update concierge state. Please try again.');
    } finally {
      setConciergeSaving(false);
    }
  };

  const toggleLa2027Live = async () => {
    if (la2027Live === null || la2027Saving) return;
    const next = !la2027Live;
    setLa2027Saving(true);
    try {
      const res = await fetch('/api/admin/programme-state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ live: next, key: 'programme_live_la2027' }),
      });
      if (!res.ok) throw new Error('Failed to save');
      setLa2027Live(next);
    } catch (err) {
      console.error('[programme-state] Lifestyle Athlete 2027 toggle failed:', err);
      alert('Failed to update Lifestyle Athlete 2027 state. Please try again.');
    } finally {
      setLa2027Saving(false);
    }
  };

  async function fetchStats() {
    try {
      const res = await fetch('/api/admin/stats');
      if (!res.ok) return;
      const d = await res.json();
      setStats({
        monthRevenue: d.revenue?.month || 0,
        todayRevenue: d.revenue?.today || 0,
        newLeads: d.counts?.newLeads || 0,
        newLeadsThisMonth: d.counts?.newLeadsThisMonth || 0,
        newCustomers: d.counts?.newCustomers || 0,
        readyToJoin: d.counts?.readyToJoin || 0,
        newClients: d.counts?.newClients || 0,
        hotLeadsCount: d.counts?.hotLeads || 0,
        visitorsToday: d.visitors?.today || 0,
        visitorsWeek: d.visitors?.last7Days || 0,
        ytViews: d.marketing?.ytViews || 0,
        ytClicks: d.marketing?.ytClicks || 0,
        ytCvr: d.marketing?.cvr || 0,
        salesUnique: d.salesPage?.uniqueVisitors || 0,
        salesOfferDoc: d.salesPage?.offerDocViews || 0,
        salesEmails: d.salesPage?.emailsCaptured || 0,
      });
      setGroups(d.groups || { newLeads: [], readyToJoin: [], newClients: [], newCustomers: [], hotLeads: [] });
      setUnreadCount(d.counts?.newLeadsThisMonth || 0);
      // Track which leads have been dismissed for UI hiding
      const dismissed = new Set(d.dismissedIds || []);
      setDismissedClients(dismissed);
    } catch (_) {}
  }

  const renderLeadRow = (lead: any) => {
    const name = [lead.firstName, lead.lastName].filter(Boolean).join(' ') || lead.email;
    const initial = (lead.firstName || lead.email || '?').charAt(0).toUpperCase();
    return (
      <div key={lead.id} className="flex items-center justify-between px-4 py-3 border-b border-gray-800 last:border-0 hover:bg-gray-800/30" style={{ backgroundColor: '#0A0D14' }}>
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 text-white" style={{ backgroundColor: '#940909' }}>
            {initial}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-white text-sm font-medium truncate">{name}</span>
              {lead.tier ? (
                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: '#2563eb' }}>{lead.tier}</span>
              ) : (
                <span className="text-[11px] font-bold px-1.5 py-0.5 rounded text-white" style={{ backgroundColor: '#940909' }}>{lead.leadScore}</span>
              )}
            </div>
            <div className="text-xs text-gray-500 truncate">{lead.email}</div>
          </div>
        </div>
        {lead.latestEvent && (
          <div className="text-xs text-gray-400 shrink-0 mr-4">{stageLabel(lead.latestEvent)}</div>
        )}
        {lead.latestEventAt && (
          <div className="text-xs text-gray-600 shrink-0 w-12 text-right">{timeAgo(lead.latestEventAt)}</div>
        )}
        {!lead.tier && (
        <a href={WHATSAPP_BASE} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:text-blue-300 shrink-0 ml-3 font-medium">
          Message →
        </a>
        )}
        <button onClick={() => dismissClient(lead.id)} className="text-xs text-gray-600 hover:text-gray-400 shrink-0 ml-2 font-medium">
          ✕
        </button>
      </div>
    );
  };

  const EmptyState = ({ text }: { text: string }) => (
    <div className="flex items-center justify-center h-40 text-gray-600 text-xs">{text}</div>
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#050A0F' }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-white font-bold text-base" style={{ fontFamily: 'Neuemontreal, sans-serif' }}>Limitless</span>
          <span className="text-gray-600 text-xs font-medium ml-2">/ admin</span>
        </div>
        <div className="flex items-center gap-1">
          {navItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                activeTab === item.key
                  ? 'bg-gray-800 text-white'
                  : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main area */}
      <div className="flex-1 overflow-y-auto p-8">
        {activeTab === 'dashboard' ? (
          <div className="max-w-6xl mx-auto">

            {/* Programme status — collapsed header, expand to reveal both toggles */}
            <div className="rounded-xl border border-gray-800 overflow-hidden mb-8" style={{ backgroundColor: '#0A0D14' }}>
              <button
                onClick={() => setProgrammeExpanded(v => !v)}
                className="w-full flex items-center justify-between px-5 py-3 hover:bg-gray-800/30 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className="text-white text-sm font-semibold">Programme status</span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        programmeLive === null ? 'bg-gray-500' : programmeLive ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      title="Lifestyle Athlete Cohort"
                    />
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        conciergeLive === null ? 'bg-gray-500' : conciergeLive ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      title="Limitless Concierge"
                    />
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        la2027Live === null ? 'bg-gray-500' : la2027Live ? 'bg-green-500' : 'bg-red-500'
                      }`}
                      title="Lifestyle Athlete 2027 Plan"
                    />
                  </span>
                  <span className="text-gray-600 text-xs">
                    {programmeLive === null ? '…' : programmeLive ? 'LIVE' : 'OFF'}
                    {' · '}
                    {conciergeLive === null ? '…' : conciergeLive ? 'LIVE' : 'OFF'}
                    {' · '}
                    {la2027Live === null ? '…' : la2027Live ? 'LIVE' : 'OFF'}
                  </span>
                </div>
                <svg
                  className={`w-4 h-4 text-gray-500 transition-transform ${programmeExpanded ? 'rotate-180' : ''}`}
                  fill="none" stroke="currentColor" viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {programmeExpanded && (
                <div className="border-t border-gray-800 divide-y divide-gray-800">
                  {/* Lifestyle Athlete Cohort */}
                  <div className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-white text-sm font-semibold">Lifestyle Athlete Cohort</p>
                      <p className="text-gray-600 text-xs mt-0.5">
                        {programmeLive === null
                          ? 'Loading...'
                          : programmeLive
                          ? 'Cohort is live — offer docs show the start date and deposit CTA.'
                          : 'Cohort is off — offer docs show "closed" and a waitlist form.'}
                      </p>
                    </div>
                    <button
                      onClick={toggleProgrammeLive}
                      disabled={programmeLive === null || programmeSaving}
                      className={`px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        programmeLive
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-[#940909] hover:bg-[#7b0707] text-white'
                      }`}
                    >
                      {programmeSaving
                        ? 'Saving...'
                        : programmeLive === null
                        ? '...'
                        : programmeLive
                        ? 'LIVE — click to turn off'
                        : 'OFF — click to go live'}
                    </button>
                  </div>

                  {/* Limitless Concierge */}
                  <div className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-white text-sm font-semibold">Limitless Concierge</p>
                      <p className="text-gray-600 text-xs mt-0.5">
                        {conciergeLive === null
                          ? 'Loading...'
                          : conciergeLive
                          ? 'Concierge is live — the invitation shows the deposit CTA.'
                          : 'Concierge is off — the invitation shows a closed notice.'}
                      </p>
                    </div>
                    <button
                      onClick={toggleConciergeLive}
                      disabled={conciergeLive === null || conciergeSaving}
                      className={`px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        conciergeLive
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-[#940909] hover:bg-[#7b0707] text-white'
                      }`}
                    >
                      {conciergeSaving
                        ? 'Saving...'
                        : conciergeLive === null
                        ? '...'
                        : conciergeLive
                        ? 'LIVE — click to turn off'
                        : 'OFF — click to go live'}
                    </button>
                  </div>

                  {/* Lifestyle Athlete 2027 Plan */}
                  <div className="flex items-center justify-between px-5 py-4">
                    <div>
                      <p className="text-white text-sm font-semibold">Lifestyle Athlete 2027 Plan</p>
                      <p className="text-gray-600 text-xs mt-0.5">
                        {la2027Live === null
                          ? 'Loading...'
                          : la2027Live
                          ? '2027 Plan is live — the offer doc shows the deposit CTA.'
                          : '2027 Plan is off — the offer doc shows a closed notice.'}
                      </p>
                    </div>
                    <button
                      onClick={toggleLa2027Live}
                      disabled={la2027Live === null || la2027Saving}
                      className={`px-4 py-2 rounded-lg text-sm font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                        la2027Live
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-[#940909] hover:bg-[#7b0707] text-white'
                      }`}
                    >
                      {la2027Saving
                        ? 'Saving...'
                        : la2027Live === null
                        ? '...'
                        : la2027Live
                        ? 'LIVE — click to turn off'
                        : 'OFF — click to go live'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Top metrics row — revenue left, marketing, leads, sales page right */}
            <div className="flex items-start justify-between mb-10">
              {/* Revenue */}
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-widest mb-2">Revenue this month</p>
                <div className="flex items-end gap-4">
                  <span className="text-5xl font-bold text-white tracking-tight">{formatMoney(stats.monthRevenue)}</span>
                  {stats.todayRevenue > 0 && (
                    <span className="text-green-500 text-base font-medium mb-1">+{formatMoney(stats.todayRevenue)} today</span>
                  )}
                </div>
              </div>

              {/* Marketing */}
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-widest mb-3 text-center">Marketing this month</p>
                <div className="flex gap-3">
                  <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">YT views</p>
                    <span className="text-2xl font-bold text-white">{stats.ytViews.toLocaleString()}</span>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">YT clicks</p>
                    <span className="text-2xl font-bold text-white">{stats.ytClicks.toLocaleString()}</span>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">CVR</p>
                    <span className="text-2xl font-bold text-white">{stats.ytCvr}%</span>
                  </div>
                </div>
              </div>

              {/* Leads */}
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-widest mb-3 text-center">Leads</p>
                <div className="flex gap-6 items-center">
                  <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">This month</p>
                    <span className="text-2xl font-bold text-white">{stats.newLeadsThisMonth.toLocaleString()}</span>
                  </div>
                  <div className="text-center relative">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">New</p>
                    <div className="flex items-center gap-1 justify-center">
                      <span className="text-2xl font-bold text-white">{unreadCount}</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">Total leads</p>
                    <span className="text-2xl font-bold text-white">{stats.newLeads.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Sales page */}
              <div>
                <p className="text-gray-500 text-xs font-medium uppercase tracking-widest mb-3 text-center">Sales page this month</p>
                <div className="flex gap-3">
                  <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">Unique visitors</p>
                    <span className="text-2xl font-bold text-white">{stats.salesUnique.toLocaleString()}</span>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">Offer doc views</p>
                    <span className="text-2xl font-bold text-white">{stats.salesOfferDoc.toLocaleString()}</span>
                  </div>
                  <div className="text-center">
                    <p className="text-gray-500 text-[10px] uppercase tracking-wider mb-1">Emails captured</p>
                    <span className="text-2xl font-bold text-white">{stats.salesEmails.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 2x2 grid of people sections */}
            <div className="grid grid-cols-2 gap-5">
              {[
                { title: 'Applicants (deposit paid)', desc: 'Deposit paid — ready to onboard', count: groups.readyToJoin.filter((l: any) => !dismissedClients.has(l.id)).length, data: groups.readyToJoin.filter((l: any) => !dismissedClients.has(l.id)), color: '#1a5c2a' },
                { title: 'New clients', desc: 'Paid for full coaching programme', count: groups.newClients.filter((l: any) => !dismissedClients.has(l.id)).length, data: groups.newClients.filter((l: any) => !dismissedClients.has(l.id)), color: '#1a5c2a' },
                { title: 'Hottest leads', desc: 'Almost there — just need a push', count: groups.hotLeads.filter((l: any) => !dismissedClients.has(l.id)).length, data: groups.hotLeads.filter((l: any) => !dismissedClients.has(l.id)), color: '#940909' },
                { title: 'New customers', desc: 'Purchased a course or event ticket', count: groups.newCustomers.filter((l: any) => !dismissedClients.has(l.id)).length, data: groups.newCustomers.filter((l: any) => !dismissedClients.has(l.id)), color: '#6366f1' },
              ].map((section) => (
                <div key={section.title} className="rounded-xl border border-gray-800 overflow-hidden" style={{ backgroundColor: '#0A0D14' }}>
                  <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
                    <div>
                      <h3 className="text-white text-sm font-semibold">{section.title}</h3>
                      <p className="text-gray-600 text-xs mt-0.5">{section.desc}</p>
                    </div>
                    <span className="text-xs font-bold px-2 py-1 rounded text-white" style={{ backgroundColor: section.color }}>{section.count}</span>
                  </div>
                  <div className="divide-y divide-gray-800">
                    {section.data.length === 0 ? (
                      <div className="flex items-center justify-center h-40 text-gray-600 text-xs">No data yet</div>
                    ) : (
                      section.data.map(renderLeadRow)
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : activeTab === 'revtrack' ? (
          <RevtrackDashboard />
        ) : activeTab === 'leads' ? (
          <LeadsTable />
        ) : (
          <div className="max-w-6xl mx-auto">
            {activeTab === 'revenue' && <RevenueIntelligence />}
            {activeTab === 'clv' && <CustomerLifetimeValue />}
            {activeTab === 'funnel' && <FunnelAnalytics />}
            {activeTab === 'vsl' && <VSLDropoffAnalytics />}
            {activeTab === 'scroll' && <ScrollDropoffAnalytics />}
            {activeTab === 'journey' && <CustomerJourneyAnalytics />}
            {activeTab === 'abandoned' && <AbandonedFunnelAnalytics />}
            {activeTab === 'payments' && <PaymentsAnalytics />}
            {activeTab === 'applications' && <ApplicationsTable />}
            {activeTab === 'formSubmissions' && <FormSubmissionsTable />}
            {activeTab === 'traffic' && <TrafficSourcesTable />}
            {activeTab === 'workWithMe' && <WorkWithMeLeads />}
            {activeTab === 'waitlist' && <WaitlistDashboard />}
            {activeTab === 'emailLeads' && (
              <div className="p-10 rounded-xl border border-gray-800 text-center" style={{ backgroundColor: '#0A0D14' }}>
                <p className="text-white text-lg font-bold mb-2">Email Course Leads</p>
                <p className="text-gray-500 text-sm mb-5">View email engagement data from the 30-day course</p>
                <Link href="/admin/leads/email" className="inline-block bg-red-700 text-white px-5 py-2 rounded-lg text-sm font-medium">Open Email Course Leads</Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
