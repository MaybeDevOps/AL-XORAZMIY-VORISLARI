import React from 'react';
import { ArrowLeft, CreditCard, LockKeyhole, Smartphone } from 'lucide-react';

const paymentOptions = [
  { id: 'uzcard-humo', label: 'UZCARD · HUMO', icon: CreditCard },
  { id: 'google-pay', label: 'Google Pay', icon: Smartphone },
  { id: 'apple-pay', label: 'Apple Pay', icon: Smartphone },
];

export default function PaymentPage({ course, t, onBack }) {
  return <section className="page-section payment-page">
    <button className="back-link" onClick={onBack}><ArrowLeft size={16}/>{t('backToCourses')}</button>
    <div className="payment-layout">
      <div className="content-card payment-card"><span className="eyebrow eyebrow-ink">{t('paymentTitle')}</span><h1>{t('paymentTitle')}</h1><p>{t('paymentText')}</p>
        <div className="payment-options">{paymentOptions.map(({ id, label, icon: Icon }) => <button type="button" className="payment-option" key={id} disabled><span className="payment-option-icon"><Icon size={19}/></span><strong>{label}</strong><span className="payment-option-status">{t('notConnected')}</span></button>)}</div>
        <div className="security-notice payment-notice"><LockKeyhole size={19}/><p>{t('paymentUnavailable')}</p></div>
        <button className="button button-primary full-width" disabled><LockKeyhole size={16}/>{t('payNow')}</button>
      </div>
      <aside className="content-card order-card"><span className="eyebrow eyebrow-ink">{t('orderSummary')}</span><h2>{course?.title}</h2><div className="order-total"><span>{t('total')}</span><strong>{new Intl.NumberFormat('uz-UZ', { style: 'currency', currency: 'UZS', maximumFractionDigits: 0 }).format(course?.priceUzs || 0)}</strong></div><p>{t('paymentProviderRequirement')}</p></aside>
    </div>
  </section>;
}
