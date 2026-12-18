import React, { useCallback, useEffect, useState } from 'react';
import { Check, ShieldCheck, Users } from 'lucide-react';
import { api } from '../lib/api';

export default function AdminDashboard({ t, notify, language }) {
  const [users, setUsers] = useState([]);
  const [busyId, setBusyId] = useState('');

  const loadUsers = useCallback(async () => {
    try {
      setUsers(await api.get('/admin/users'));
    } catch {
      notify(t('networkError'));
    }
  }, [notify, t]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  async function approve(user) {
    setBusyId(user.id);
    try {
      await api.patch(`/admin/users/${encodeURIComponent(user.id)}/approve`, {});
      notify(t('saved'));
      await loadUsers();
    } catch {
      notify(t('saveError'));
    } finally {
      setBusyId('');
    }
  }

  const dateLocale = language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-US';
  return <section className="page-section workspace-page">
    <div className="page-intro"><span className="eyebrow eyebrow-ink">{t('adminSpace')}</span><h1>{t('adminTitle')}</h1><p>{t('adminDescription')}</p></div>
    <div className="security-notice"><ShieldCheck size={20}/><p>{t('adminSecurity')}</p></div>
    <div className="content-card admin-users"><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('accounts')}</span><h2>{users.length} {t('accounts').toLocaleLowerCase()}</h2></div><span className="teacher-badge"><Users size={17}/>{t('protected')}</span></div>
      {users.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>{t('loginName')}</th><th>{t('role')}</th><th>{t('accountStatus')}</th><th>{t('created')}</th><th>{t('actions')}</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td><strong>{user.firstName} {user.lastName}</strong><small className="table-subline">{user.email}</small></td><td>{t(user.role.toLowerCase())}</td><td><span className={`status-pill ${user.status.toLowerCase()}`}>{t(user.status === 'ACTIVE' ? 'active' : user.status === 'PENDING' ? 'pending' : 'suspended')}</span></td><td>{new Intl.DateTimeFormat(dateLocale, { dateStyle: 'medium' }).format(new Date(user.createdAt))}</td><td>{user.status === 'PENDING' && <button className="button button-outline button-small" disabled={busyId === user.id} onClick={() => approve(user)}><Check size={15}/>{t('approve')}</button>}</td></tr>)}</tbody></table></div> : <div className="empty-state compact-empty"><Users/><p>{t('noAccounts')}</p></div>}
    </div>
  </section>;
}
