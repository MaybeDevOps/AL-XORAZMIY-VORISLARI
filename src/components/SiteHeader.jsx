import React, { useState } from 'react';
import { Atom, ChevronDown, Languages, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { languages } from '../i18n';

export default function SiteHeader({ t, language, setLanguage, themePreference, setThemePreference, user, route, onNavigate, onAuth, onSignOut }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = [
    ['home', t('home')], ['courses', t('courses')], ['about', t('about')], ['events', t('events')],
  ];
  function go(page) {
    onNavigate(page);
    setMobileOpen(false);
  }

  return <header className="site-header">
    <a href="#home" className="brand-link" onClick={(event) => { event.preventDefault(); go('home'); }} aria-label="Al-Xorazmiy Vorislari">
      <span className="brand-mark"><Atom size={22}/></span><span className="brand-name"><strong>AL-XORAZMIY</strong><small>VORISLARI</small></span>
    </a>
    <button className="mobile-menu-button" aria-label={mobileOpen ? t('close') : t('menu')} aria-expanded={mobileOpen} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X/> : <Menu/>}</button>
    <nav className={`main-nav ${mobileOpen ? 'open' : ''}`} aria-label={t('mainNavigation')}>
      {nav.map(([id, label]) => <button key={id} className={route === id ? 'active' : ''} onClick={() => go(id)}>{label}</button>)}
      {user?.role === 'STUDENT' && <button className={route === 'student' ? 'active' : ''} onClick={() => go('student')}>{t('studentSpace')}</button>}
      {user?.role === 'TEACHER' && <button className={route === 'teacher' ? 'active' : ''} onClick={() => go('teacher')}>{t('teacherSpace')}</button>}
      {user?.role === 'ADMIN' && <button className={route === 'admin' ? 'active' : ''} onClick={() => go('admin')}>{t('adminSpace')}</button>}
    </nav>
    <div className={`header-controls ${mobileOpen ? 'open' : ''}`}>
      <label className="select-control" aria-label={t('language')}><Languages size={16}/><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t('language')}>{languages.map((item) => <option key={item.code} value={item.code}>{item.short}</option>)}</select><ChevronDown size={13}/></label>
      <label className="select-control theme-control" aria-label={t('theme')}>
        {themePreference === 'dark' ? <Moon size={16}/> : <Sun size={16}/>}
        <select value={themePreference} onChange={(event) => setThemePreference(event.target.value)} aria-label={t('theme')}>
          <option value="system">{t('system')}</option><option value="light">{t('light')}</option><option value="dark">{t('dark')}</option>
        </select><ChevronDown size={13}/>
      </label>
      {user ? <div className="account-control"><span className="account-avatar">{user.firstName?.[0] || user.email?.[0] || 'U'}</span><span className="account-name">{user.firstName || user.email}</span><button className="icon-button signout-button" aria-label={t('signOut')} onClick={onSignOut}><LogOut size={16}/></button></div>
        : <div className="auth-buttons"><button className="header-login" onClick={() => onAuth('login')}>{t('signIn')}</button><button className="button button-primary button-small" onClick={() => onAuth('register')}>{t('signUp')}</button></div>}
    </div>
  </header>;
}
