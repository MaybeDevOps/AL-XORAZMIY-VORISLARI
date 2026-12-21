import React, { useState } from 'react';
import { Atom, Eye, EyeOff, GraduationCap, LockKeyhole, UserRound } from 'lucide-react';

export default function AuthPage({ t, mode, onModeChange, onSubmit, busy, error, notice }) {
  const [accountType, setAccountType] = useState('STUDENT');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const isRegister = mode === 'register';

  function change(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    if (isRegister && form.password !== form.confirmPassword) {
      onSubmit(null, t('passwordMismatch'));
      return;
    }
    onSubmit({ ...form, accountType }, null);
  }

  return (
    <section className="auth-layout">
      <div className="auth-aside">
        <span className="brand-mark brand-mark-light"><Atom size={23}/></span>
        <span className="eyebrow">{t('heroEyebrow')}</span>
        <h1>{t('authWelcome')}</h1>
        <p>{t('authText')}</p>
        <div className="auth-aside-note"><LockKeyhole size={18}/><span>{t('secureSession')}</span></div>
      </div>
      <div className="auth-card-wrap">
        <div className="auth-card">
          <div className="auth-mode-tabs" role="tablist" aria-label={t('authWelcome')}>
            <button type="button" className={!isRegister ? 'active' : ''} onClick={() => onModeChange('login')}>{t('signIn')}</button>
            <button type="button" className={isRegister ? 'active' : ''} onClick={() => onModeChange('register')}>{t('signUp')}</button>
          </div>
          <h2>{isRegister ? t('createAccount') : t('signIn')}</h2>
          <p className="form-intro">{isRegister ? t('registrationIntro') : t('loginIntro')}</p>

          {isRegister && <div className="role-choice" role="group" aria-label={t('accountType')}>
            <button type="button" className={accountType === 'STUDENT' ? 'selected' : ''} onClick={() => setAccountType('STUDENT')}><GraduationCap size={18}/><span>{t('studentSignUp')}</span></button>
            <button type="button" className={accountType === 'TEACHER' ? 'selected' : ''} onClick={() => setAccountType('TEACHER')}><UserRound size={18}/><span>{t('teacherSignUp')}</span></button>
          </div>}

          {error && <div className="form-alert error" role="alert">{error}</div>}
          {notice && <div className="form-alert success" role="status">{notice}</div>}
          <form className="auth-form" onSubmit={submit}>
            {isRegister && <div className="form-two-col"><label>{t('firstName')}<input required minLength={2} maxLength={80} autoComplete="given-name" value={form.firstName} onChange={(event) => change('firstName', event.target.value)}/></label><label>{t('lastName')}<input required minLength={2} maxLength={80} autoComplete="family-name" value={form.lastName} onChange={(event) => change('lastName', event.target.value)}/></label></div>}
            <label>{t('email')}<input required type="email" maxLength={254} autoComplete="email" value={form.email} onChange={(event) => change('email', event.target.value)}/></label>
            <label>{t('password')}<span className="password-field"><input required type={showPassword ? 'text' : 'password'} minLength={isRegister ? 12 : 1} maxLength={128} autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={(event) => change('password', event.target.value)} placeholder={isRegister ? t('passwordHint') : ''}/><button type="button" aria-label={showPassword ? t('hidePassword') : t('showPassword')} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
            {isRegister && <label>{t('confirmPassword')}<input required type={showPassword ? 'text' : 'password'} minLength={12} maxLength={128} autoComplete="new-password" value={form.confirmPassword} onChange={(event) => change('confirmPassword', event.target.value)}/></label>}
            <button className="button button-primary full-width" type="submit" disabled={busy}>{busy ? t('pleaseWait') : isRegister ? (accountType === 'STUDENT' ? t('createStudent') : t('createTeacher')) : t('signIn')}</button>
          </form>
          <p className="auth-switch">{isRegister ? t('alreadyAccount') : t('noAccount')} <button type="button" onClick={() => onModeChange(isRegister ? 'login' : 'register')}>{isRegister ? t('signIn') : t('signUp')}</button></p>
          <p className="password-safety"><LockKeyhole size={14}/>{t('passwordNeverVisible')}</p>
        </div>
      </div>
    </section>
  );
}
