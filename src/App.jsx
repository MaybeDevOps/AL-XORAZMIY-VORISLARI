import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Atom, CheckCircle2 } from 'lucide-react';
import AuthPage from './components/AuthPage';
import AdminDashboard from './components/AdminDashboard';
import PaymentPage from './components/PaymentPage';
import SiteHeader from './components/SiteHeader';
import StudentDashboard from './components/StudentDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import {
  AboutPage,
  CourseDetails,
  CoursesPage,
  EventsPage,
  HomePage,
} from './components/PublicPages';
import { api } from './lib/api';
import { translate } from './i18n';

function readSetting(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}

export default function App() {
  const [language, setLanguageState] = useState(() => readSetting('ak_language', 'uz'));
  const [themePreference, setThemePreference] = useState(() => readSetting('ak_theme', 'system'));
  const [systemDark, setSystemDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false);
  const [route, setRoute] = useState('home');
  const [authMode, setAuthMode] = useState('login');
  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [courses, setCourses] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const t = useCallback((key) => translate(language, key), [language]);
  const resolvedTheme = themePreference === 'system' ? (systemDark ? 'dark' : 'light') : themePreference;

  const notify = useCallback((message) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3200);
  }, []);

  const loadPublicData = useCallback(async () => {
    const [courseResult, eventResult] = await Promise.allSettled([
      api.courses.list(),
      api.get('/events/public'),
    ]);
    if (courseResult.status === 'fulfilled') setCourses(courseResult.value);
    if (eventResult.status === 'fulfilled') setEvents(eventResult.value);
  }, []);

  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return undefined;
    const handleChange = (event) => setSystemDark(event.matches);
    media.addEventListener?.('change', handleChange);
    return () => media.removeEventListener?.('change', handleChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.lang = language;
    document.documentElement.style.colorScheme = resolvedTheme;
    try {
      localStorage.setItem('ak_language', language);
      localStorage.setItem('ak_theme', themePreference);
    } catch { /* Browser storage may be disabled; the current session still works. */ }
  }, [language, resolvedTheme, themePreference]);

  useEffect(() => {
    let mounted = true;
    Promise.allSettled([api.auth.me(), loadPublicData()]).then(([profile]) => {
      if (mounted && profile.status === 'fulfilled') setAuthUser(profile.value);
      if (mounted) setAuthLoading(false);
    });
    return () => { mounted = false; };
  }, [loadPublicData]);

  function startAuth(mode) {
    setAuthMode(mode);
    setAuthError('');
    setAuthNotice('');
    setRoute('auth');
  }

  function navigate(nextRoute) {
    const neededRole = nextRoute === 'teacher' ? 'TEACHER' : nextRoute === 'student' ? 'STUDENT' : nextRoute === 'admin' ? 'ADMIN' : null;
    if (neededRole && authUser?.role !== neededRole && !(nextRoute === 'teacher' && authUser?.role === 'ADMIN')) {
      startAuth('login');
      setAuthError(t('unauthorized'));
      return;
    }
    setRoute(nextRoute);
    setAuthError('');
    setAuthNotice('');
  }

  async function handleAuthSubmit(form, validationError) {
    setAuthError('');
    setAuthNotice('');
    if (validationError) {
      setAuthError(validationError);
      return;
    }
    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const registration = await api.auth.register({
          accountType: form.accountType,
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
        });
        if (registration.user?.status !== 'ACTIVE') {
          setAuthNotice(t('pendingApproval'));
          return;
        }
      }

      await api.auth.login({ email: form.email, password: form.password });
      const profile = await api.auth.me();
      setAuthUser(profile);
      setRoute(profile.role === 'ADMIN' ? 'admin' : profile.role === 'TEACHER' ? 'teacher' : 'student');
      await loadPublicData();
    } catch (error) {
      setAuthError(error.status === 0 ? t('networkError') : t('authError'));
    } finally {
      setAuthBusy(false);
    }
  }

  async function signOut() {
    try { await api.auth.logout(); } catch { /* Clear the local view even if the API is unavailable. */ }
    setAuthUser(null);
    setRoute('home');
    notify(t('signedOut'));
  }

  function openCourse(course) {
    setSelectedCourse(course);
    setRoute('course');
  }

  async function enroll(course) {
    if (!authUser || authUser.role !== 'STUDENT') {
      startAuth('login');
      return;
    }
    try {
      await api.post(`/courses/${encodeURIComponent(course.id)}/enroll`, {});
      notify(t('enrolled'));
      setRoute('student');
    } catch (error) {
      notify(error.status === 0 ? t('networkError') : t('enrollError'));
    }
  }

  function startPayment(course) {
    if (!authUser || authUser.role !== 'STUDENT') {
      startAuth('login');
      return;
    }
    setSelectedCourse(course);
    setRoute('payment');
  }

  if (authLoading) {
    return <div className="boot-screen"><span className="brand-mark"><Atom size={23}/></span><span className="loading-ring"/><p>{t('pleaseWait')}</p></div>;
  }

  return <div className="app-shell" data-theme={resolvedTheme}>
    <SiteHeader
      t={t}
      language={language}
      setLanguage={setLanguageState}
      themePreference={themePreference}
      setThemePreference={setThemePreference}
      user={authUser}
      route={route}
      onNavigate={navigate}
      onAuth={startAuth}
      onSignOut={signOut}
    />
    <main id="main-content">
      {route === 'home' && <HomePage language={language} t={t} courses={courses} events={events} onNavigate={navigate} onOpenCourse={openCourse}/>}
      {route === 'courses' && <CoursesPage language={language} t={t} courses={courses} onOpenCourse={openCourse}/>}
      {route === 'about' && <AboutPage t={t}/>}
      {route === 'events' && <EventsPage t={t} language={language} events={events}/>}
      {route === 'auth' && <AuthPage t={t} mode={authMode} onModeChange={setAuthMode} onSubmit={handleAuthSubmit} busy={authBusy} error={authError} notice={authNotice}/>}
      {route === 'course' && selectedCourse && <CourseDetails course={selectedCourse} language={language} t={t} onBack={() => navigate('courses')} onEnroll={() => enroll(selectedCourse)} onPay={() => startPayment(selectedCourse)}/>}
      {route === 'payment' && selectedCourse && <PaymentPage course={selectedCourse} t={t} onBack={() => navigate('courses')}/>}
      {route === 'teacher' && authUser && (authUser.role === 'TEACHER' || authUser.role === 'ADMIN') && <TeacherDashboard t={t} language={language} notify={notify}/>}
      {route === 'student' && authUser?.role === 'STUDENT' && <StudentDashboard t={t} onBrowse={() => navigate('courses')} notify={notify}/>}
      {route === 'admin' && authUser?.role === 'ADMIN' && <AdminDashboard t={t} language={language} notify={notify}/>}
    </main>
    {route !== 'auth' && <footer className="site-footer"><div className="footer-brand"><span className="brand-mark"><Atom size={19}/></span><span><strong>AL-XORAZMIY</strong><small>VORISLARI</small></span></div><span>© 2026 · {t('footer')}</span><button className="footer-link" onClick={() => navigate('about')}>{t('about')}</button></footer>}
    {toast && <div className="toast-message" role="status" aria-live="polite"><CheckCircle2 size={18}/>{toast}</div>}
  </div>;
}
