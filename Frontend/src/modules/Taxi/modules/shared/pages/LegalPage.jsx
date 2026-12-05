import React, { useEffect, useState } from 'react';
import { FileText, ReceiptText, Scale, ScrollText, ShieldCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import api from '../../../shared/api/axiosInstance';
import { API_BASE_URL } from '../../../shared/api/runtimeConfig';
import InfoLayout from '../../../../LandingPage/site/InfoLayout';

// Terms and privacy written for the taxi rider or driver app (admin: Master settings, App terms).
const fetchAppLegal = async (app, kind) => {
  try {
    const base = String(API_BASE_URL).replace(/\/taxi\/?$/, '');
    const res = await fetch(`${base}/platform/legal/${app}/${kind}`);
    const body = await res.json();
    return body?.data?.content || '';
  } catch {
    return '';
  }
};

const DOCS = {
  terms: { title: 'Terms & Conditions', subtitle: 'The rules for using Gogo: your account, bookings, payments and what you can expect from us.', icon: ScrollText, key: 'terms_conditions', service: 'food', path: '/taxi/terms' },
  privacy: { title: 'Privacy Policy', subtitle: 'What information we collect, why we collect it and the choices you have.', icon: ShieldCheck, key: 'privacy_policy', service: 'shop', path: '/taxi/privacy' },
  refund: { title: 'Refund Policy', subtitle: 'When and how refunds are made for cancelled or failed orders, rides and bookings.', icon: ReceiptText, key: 'refund_policy', service: 'quick', path: '/taxi/refund' },
  cancellation: { title: 'Cancellation Policy', subtitle: 'How cancellations work across food, groceries, rides, parcels and shopping.', icon: Scale, key: 'cancellation_policy', service: 'taxi', path: '/taxi/cancellation' },
};

const getDocumentType = (pathname = '') => {
  const value = pathname.toLowerCase();
  if (value.includes('privacy')) return 'privacy';
  if (value.includes('terms')) return 'terms';
  if (value.includes('refund')) return 'refund';
  if (value.includes('cancellation')) return 'cancellation';
  return 'terms';
};

const Tabs = ({ current }) => (
  <div className="mx-auto max-w-7xl px-5 pt-8 sm:px-8">
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {Object.entries(DOCS).map(([id, doc]) => (
        <a key={id} href={doc.path} className={`shrink-0 rounded-full px-5 py-2.5 text-[14px] font-bold transition-all ${current === id ? 'bg-slate-900 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{doc.title}</a>
      ))}
    </div>
  </div>
);

const LegalPage = () => {
  const location = useLocation();
  const docType = getDocumentType(location.pathname);
  const doc = DOCS[docType] || FileText && DOCS.terms;
  const [state, setState] = useState({ html: '', loading: true });

  useEffect(() => {
    document.title = `${doc.title} | Gogo`;
  }, [doc.title]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        if (docType === 'terms' || docType === 'privacy') {
          const role = String(location.state?.role || '').toLowerCase();
          const isDriver = ['driver', 'owner'].includes(role) || location.pathname.includes('/driver');
          const own = await fetchAppLegal(isDriver ? 'taxi_driver' : 'taxi_user', docType);
          if (own) {
            if (!cancelled) setState({ html: own, loading: false });
            return;
          }
        }
        const res = await api.get('/common/landing-page/settings');
        if (!cancelled) setState({ html: res?.data?.pages?.[doc.key] || '', loading: false });
      } catch {
        if (!cancelled) setState({ html: '', loading: false });
      }
    };
    setState({ html: '', loading: true });
    load();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docType, location.pathname]);

  return (
    <InfoLayout
      path={doc.path}
      eyebrow="Legal"
      title={doc.title}
      subtitle={doc.subtitle}
      icon={doc.icon}
      service={doc.service}
      crumbs={[doc.title]}
      html={state.html}
      loading={state.loading}
      before={<Tabs current={docType} />}
      empty="This document is being updated. Please write to us if you need a copy."
      contactHeading="Questions about this policy?"
    />
  );
};

export default LegalPage;
