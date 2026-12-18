import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, BookOpen, CalendarClock, Check, Edit3, FilePlus2, Plus, Presentation, Save, Users } from 'lucide-react';
import { api } from '../lib/api';

const emptyCourse = { id: '', title: '', slug: '', description: '', priceUzs: '0' };
const emptyEvent = { id: '', type: 'TRAINING', title: '', description: '', scheduledAt: '', slides: [{ title: '', body: '' }] };
const emptyModule = { id: '', title: '', description: '' };
const emptyLesson = { id: '', moduleId: '', title: '', content: '', videoUrl: '', isPublished: false };

function makeSlug(value) {
  return value.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function toLocalDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export default function TeacherDashboard({ t, language, notify }) {
  const [tab, setTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [progressRows, setProgressRows] = useState([]);
  const [courseForm, setCourseForm] = useState(emptyCourse);
  const [contentCourse, setContentCourse] = useState(null);
  const [moduleForm, setModuleForm] = useState(emptyModule);
  const [lessonForm, setLessonForm] = useState(emptyLesson);
  const [contentBusy, setContentBusy] = useState(false);
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [busy, setBusy] = useState(false);

  const loadWorkspace = useCallback(async () => {
    try {
      const [courseRows, eventRows] = await Promise.all([api.get('/courses/mine'), api.get('/events/mine')]);
      setCourses(courseRows);
      setEvents(eventRows);
      if (!selectedCourse && courseRows[0]) setSelectedCourse(courseRows[0].id);
    } catch {
      notify(t('networkError'));
    }
  }, [notify, selectedCourse, t]);

  useEffect(() => { loadWorkspace(); }, [loadWorkspace]);

  async function openCourseContent(course) {
    try {
      const detail = await api.get(`/courses/${encodeURIComponent(course.id)}/content`);
      setContentCourse(detail);
      setModuleForm(emptyModule);
      setLessonForm(emptyLesson);
    } catch {
      notify(t('saveError'));
    }
  }

  async function refreshCourseContent() {
    if (!contentCourse) return;
    const detail = await api.get(`/courses/${encodeURIComponent(contentCourse.id)}/content`);
    setContentCourse(detail);
  }

  async function saveModule(event) {
    event.preventDefault();
    if (!contentCourse) return;
    setContentBusy(true);
    const payload = {
      title: moduleForm.title.trim(),
      description: moduleForm.description.trim(),
      position: moduleForm.id
        ? contentCourse.modules.find((module) => module.id === moduleForm.id)?.position || 1
        : contentCourse.modules.length + 1,
    };
    try {
      if (moduleForm.id) await api.patch(`/modules/${encodeURIComponent(moduleForm.id)}`, payload);
      else await api.post(`/courses/${encodeURIComponent(contentCourse.id)}/modules`, payload);
      setModuleForm(emptyModule);
      await refreshCourseContent();
      notify(t('saved'));
    } catch {
      notify(t('saveError'));
    } finally {
      setContentBusy(false);
    }
  }

  async function saveLesson(event) {
    event.preventDefault();
    const module = contentCourse?.modules.find((item) => item.id === lessonForm.moduleId);
    if (!module) return;
    setContentBusy(true);
    const payload = {
      title: lessonForm.title.trim(),
      content: lessonForm.content.trim() || undefined,
      videoUrl: lessonForm.videoUrl.trim() || undefined,
      isPublished: Boolean(lessonForm.isPublished),
      position: lessonForm.id
        ? module.lessons.find((lesson) => lesson.id === lessonForm.id)?.position || 1
        : module.lessons.length + 1,
    };
    try {
      if (lessonForm.id) await api.patch(`/lessons/${encodeURIComponent(lessonForm.id)}`, payload);
      else await api.post(`/modules/${encodeURIComponent(module.id)}/lessons`, payload);
      setLessonForm(emptyLesson);
      await refreshCourseContent();
      notify(t('saved'));
    } catch {
      notify(t('saveError'));
    } finally {
      setContentBusy(false);
    }
  }

  useEffect(() => {
    if (!selectedCourse) {
      setProgressRows([]);
      return;
    }
    let cancelled = false;
    api.get(`/courses/${encodeURIComponent(selectedCourse)}/progress`)
      .then((rows) => { if (!cancelled) setProgressRows(rows); })
      .catch(() => { if (!cancelled) setProgressRows([]); });
    return () => { cancelled = true; };
  }, [selectedCourse]);

  async function saveCourse(event) {
    event.preventDefault();
    setBusy(true);
    const payload = {
      title: courseForm.title.trim(),
      slug: (courseForm.slug || makeSlug(courseForm.title)).trim(),
      description: courseForm.description.trim(),
      priceUzs: Math.max(0, Number.parseInt(courseForm.priceUzs, 10) || 0),
    };
    try {
      let savedCourseId = courseForm.id;
      if (courseForm.id) {
        await api.patch(`/courses/${encodeURIComponent(courseForm.id)}`, payload);
        notify(t('saved'));
      } else {
        const created = await api.post('/courses', payload);
        savedCourseId = created.id;
        setContentCourse({ ...created, modules: [] });
        setModuleForm(emptyModule);
        setLessonForm(emptyLesson);
        notify(t('courseCreated'));
      }
      setCourseForm(emptyCourse);
      await loadWorkspace();
      if (savedCourseId && !courseForm.id) await openCourseContent({ id: savedCourseId });
    } catch {
      notify(t('saveError'));
    } finally {
      setBusy(false);
    }
  }

  async function publishCourse(course) {
    try {
      await api.patch(`/courses/${encodeURIComponent(course.id)}/publish`, {});
      notify(t('publishedToast'));
      await loadWorkspace();
    } catch {
      notify(t('publishError'));
    }
  }

  async function saveEvent(event) {
    event.preventDefault();
    setBusy(true);
    const payload = {
      type: eventForm.type,
      title: eventForm.title.trim(),
      description: eventForm.description.trim(),
      scheduledAt: eventForm.scheduledAt ? new Date(eventForm.scheduledAt).toISOString() : undefined,
      slides: eventForm.type === 'PRESENTATION' ? eventForm.slides.filter((slide) => slide.title.trim() || slide.body.trim()) : undefined,
    };
    try {
      if (eventForm.id) {
        const { scheduledAt, ...eventDetails } = payload;
        await api.patch(`/events/${encodeURIComponent(eventForm.id)}`, eventDetails);
        if (scheduledAt) await api.patch(`/events/${encodeURIComponent(eventForm.id)}/schedule`, { scheduledAt });
      } else await api.post('/events', payload);
      setEventForm(emptyEvent);
      notify(t('eventCreated'));
      await loadWorkspace();
    } catch {
      notify(t('saveError'));
    } finally {
      setBusy(false);
    }
  }

  async function publishEvent(event) {
    try {
      await api.patch(`/events/${encodeURIComponent(event.id)}/publish`, {});
      notify(t('publishedToast'));
      await loadWorkspace();
    } catch {
      notify(t('publishError'));
    }
  }

  function editEvent(event) {
    setEventForm({
      id: event.id,
      type: event.type,
      title: event.title,
      description: event.description,
      scheduledAt: toLocalDateTime(event.scheduledAt),
      slides: Array.isArray(event.slides) && event.slides.length ? event.slides : [{ title: '', body: '' }],
    });
    setTab('events');
  }

  function updateSlide(index, field, value) {
    setEventForm((current) => ({
      ...current,
      slides: current.slides.map((slide, slideIndex) => slideIndex === index ? { ...slide, [field]: value } : slide),
    }));
  }

  const dateLocale = language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-US';
  return (
    <section className="page-section workspace-page">
      <div className="page-intro workspace-intro"><div><span className="eyebrow eyebrow-ink">{t('teacherSpace')}</span><h1>{t('teacherWelcome')}</h1><p>{t('teacherWorkspaceIntro')}</p></div><span className="teacher-badge"><Users size={17}/>{courses.reduce((total, course) => total + (course._count?.enrollments || 0), 0)} {t('students')}</span></div>
      <div className="workspace-tabs" role="tablist" aria-label={t('teacherSpace')}>
        <button className={tab === 'courses' ? 'active' : ''} onClick={() => setTab('courses')}><BookOpenIcon/>{t('manageCourses')}</button>
        <button className={tab === 'progress' ? 'active' : ''} onClick={() => setTab('progress')}><BarChart3 size={17}/>{t('progress')}</button>
        <button className={tab === 'events' ? 'active' : ''} onClick={() => setTab('events')}><Presentation size={17}/>{t('trainingAndTalks')}</button>
      </div>

      {tab === 'courses' && <div className="teacher-columns">
        <div className="content-card teacher-list"><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('myCourses')}</span><h2>{t('manageCourses')}</h2></div><button className="button button-primary button-small" onClick={() => setCourseForm(emptyCourse)}><Plus size={16}/>{t('createCourse')}</button></div>
          {courses.length ? <div className="teacher-course-list">{courses.map((course) => <article className="teacher-course-row" key={course.id}><div className="teacher-course-icon"><BookOpenIcon/></div><div className="teacher-course-info"><strong>{course.title}</strong><span>{course._count?.enrollments || 0} {t('students')} · {course.priceUzs ? t('paid') : t('free')}</span></div><span className={`status-pill ${course.status?.toLowerCase()}`}>{course.status === 'PUBLISHED' ? t('published') : t('draft')}</span><button className="icon-button" aria-label={`${t('editCourse')}: ${course.title}`} onClick={() => setCourseForm({ id: course.id, title: course.title, slug: course.slug, description: course.description, priceUzs: String(course.priceUzs || 0) })}><Edit3 size={16}/></button><button className="icon-button" aria-label={`${t('manageCourseContent')}: ${course.title}`} onClick={() => openCourseContent(course)}><FilePlus2 size={16}/></button>{course.status !== 'PUBLISHED' && <button className="icon-button" aria-label={`${t('publish')}: ${course.title}`} onClick={() => publishCourse(course)}><Check size={16}/></button>}</article>)}</div> : <div className="empty-state compact-empty"><BookOpenIcon/><h3>{t('noTeacherCourses')}</h3><p>{t('createFirstCourse')}</p></div>}
        </div>
        <form className="content-card editor-card" onSubmit={saveCourse}><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('courseEditor')}</span><h2>{courseForm.id ? t('editCourse') : t('createCourse')}</h2></div></div>
          <label>{t('courseTitle')}<input required minLength={3} maxLength={160} value={courseForm.title} onChange={(event) => setCourseForm((current) => ({ ...current, title: event.target.value, slug: current.id ? current.slug : makeSlug(event.target.value) }))}/></label>
          <label>{t('slug')}<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={180} value={courseForm.slug} onChange={(event) => setCourseForm((current) => ({ ...current, slug: event.target.value }))}/></label>
          <label>{t('description')}<textarea required minLength={10} maxLength={10000} rows={5} value={courseForm.description} onChange={(event) => setCourseForm((current) => ({ ...current, description: event.target.value }))}/></label>
          <fieldset className="price-fieldset"><legend>{t('coursePrice')}</legend><label className="radio-line"><input type="radio" checked={Number(courseForm.priceUzs) === 0} onChange={() => setCourseForm((current) => ({ ...current, priceUzs: '0' }))}/>{t('freeCourse')}</label><label className="radio-line"><input type="radio" checked={Number(courseForm.priceUzs) > 0} onChange={() => setCourseForm((current) => ({ ...current, priceUzs: current.priceUzs === '0' ? '100000' : current.priceUzs }))}/>{t('paidCourse')}</label>{Number(courseForm.priceUzs) > 0 && <input type="number" min="1000" step="1000" required value={courseForm.priceUzs} onChange={(event) => setCourseForm((current) => ({ ...current, priceUzs: event.target.value }))} aria-label={t('priceUzs')}/>}</fieldset>
          {Number(courseForm.priceUzs) > 0 && <p className="inline-warning">{t('paymentSetupForPaid')}</p>}
          <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setCourseForm(emptyCourse)}>{t('cancel')}</button><button className="button button-primary" disabled={busy}><Save size={16}/>{busy ? t('pleaseWait') : t('save')}</button></div>
        </form>
      </div>}

      {tab === 'courses' && contentCourse && <div className="content-authoring">
        <div className="content-card"><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('manageCourseContent')}</span><h2>{contentCourse.title}</h2></div><button className="button button-outline button-small" onClick={() => setContentCourse(null)}>{t('cancel')}</button></div>
          <div className="module-list">{contentCourse.modules.length ? contentCourse.modules.map((module) => <article className="module-card" key={module.id}><div className="module-card-heading"><div><span className="module-number">{String(module.position).padStart(2, '0')}</span><div><strong>{module.title}</strong><small>{module.description || t('noCourseDescription')}</small></div></div><div className="module-actions"><button className="icon-button" aria-label={`${t('editModule')}: ${module.title}`} onClick={() => setModuleForm({ id: module.id, title: module.title, description: module.description || '' })}><Edit3 size={15}/></button><button className="button button-outline button-small" onClick={() => setLessonForm({ ...emptyLesson, moduleId: module.id })}><Plus size={14}/>{t('addLesson')}</button></div></div>
            {module.lessons.length ? <div className="lesson-list">{module.lessons.map((lesson) => <div className="lesson-row" key={lesson.id}><span className="lesson-dot"/><div><strong>{lesson.title}</strong><small>{lesson.isPublished ? t('published') : t('draft')}</small></div><button className="icon-button" aria-label={`${t('editLesson')}: ${lesson.title}`} onClick={() => setLessonForm({ id: lesson.id, moduleId: module.id, title: lesson.title, content: lesson.content || '', videoUrl: lesson.videoUrl || '', isPublished: lesson.isPublished })}><Edit3 size={14}/></button></div>)}</div> : <p className="module-empty">{t('noLessons')}</p>}
          </article>) : <div className="empty-state compact-empty"><BookOpenIcon/><p>{t('noModules')}</p></div>}</div>
        </div>
        <div className="authoring-forms">
          <form className="content-card editor-card" onSubmit={saveModule}><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('courseModules')}</span><h2>{moduleForm.id ? t('editModule') : t('addModule')}</h2></div><button className="button button-outline button-small" type="button" onClick={() => setModuleForm(emptyModule)}>{t('addModule')}</button></div><label>{t('moduleTitle')}<input required minLength={2} maxLength={160} value={moduleForm.title} onChange={(event) => setModuleForm((current) => ({ ...current, title: event.target.value }))}/></label><label>{t('moduleDescription')}<textarea rows={3} maxLength={5000} value={moduleForm.description} onChange={(event) => setModuleForm((current) => ({ ...current, description: event.target.value }))}/></label><button className="button button-primary" disabled={contentBusy}><Save size={15}/>{contentBusy ? t('pleaseWait') : t('saveContent')}</button></form>
          {lessonForm.moduleId && <form className="content-card editor-card" onSubmit={saveLesson}><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('courseModules')}</span><h2>{lessonForm.id ? t('editLesson') : t('addLesson')}</h2></div><button className="icon-button" type="button" aria-label={t('cancel')} onClick={() => setLessonForm(emptyLesson)}>×</button></div><label>{t('lessonTitle')}<input required minLength={2} maxLength={180} value={lessonForm.title} onChange={(event) => setLessonForm((current) => ({ ...current, title: event.target.value }))}/></label><label>{t('lessonContent')}<textarea rows={5} maxLength={30000} value={lessonForm.content} onChange={(event) => setLessonForm((current) => ({ ...current, content: event.target.value }))}/></label><label>{t('videoUrl')}<input type="url" maxLength={2048} placeholder="https://…" value={lessonForm.videoUrl} onChange={(event) => setLessonForm((current) => ({ ...current, videoUrl: event.target.value }))}/></label><label className="checkbox-line"><input type="checkbox" checked={lessonForm.isPublished} onChange={(event) => setLessonForm((current) => ({ ...current, isPublished: event.target.checked }))}/>{t('lessonPublished')}</label><button className="button button-primary" disabled={contentBusy}><Save size={15}/>{contentBusy ? t('pleaseWait') : t('saveContent')}</button></form>}
        </div>
      </div>}

      {tab === 'progress' && <div className="content-card progress-card"><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('progress')}</span><h2>{t('studentProgressTitle')}</h2></div><label className="select-field">{t('chooseCourse')}<select value={selectedCourse} onChange={(event) => setSelectedCourse(event.target.value)}><option value="">{t('chooseCourse')}</option>{courses.map((course) => <option value={course.id} key={course.id}>{course.title}</option>)}</select></label></div>
        {!courses.length || !selectedCourse ? <div className="empty-state compact-empty"><BarChart3/><p>{t('selectCourseForProgress')}</p></div> : progressRows.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>{t('student')}</th><th>{t('email')}</th><th>{t('progressPercent')}</th><th>{t('lessons')}</th></tr></thead><tbody>{progressRows.map((row) => <tr key={row.studentId}><td>{row.firstName} {row.lastName}</td><td>{row.email}</td><td><div className="progress-cell"><span className="progress-track"><i style={{ width: `${row.progress}%` }}/></span><b>{row.progress}%</b></div></td><td>{row.completedLessons}/{row.totalLessons} {t('lessons')}</td></tr>)}</tbody></table></div> : <div className="empty-state compact-empty"><Users/><h3>{t('noProgress')}</h3></div>}
      </div>}

      {tab === 'events' && <div className="teacher-columns events-columns">
        <div className="content-card teacher-list"><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('trainingAndTalks')}</span><h2>{t('myEvents')}</h2></div><button className="button button-primary button-small" onClick={() => setEventForm(emptyEvent)}><Plus size={16}/>{t('createEvent')}</button></div>
          {events.length ? <div className="teacher-event-list">{events.map((event) => <article className="teacher-event-row" key={event.id}><div className="teacher-course-icon"><CalendarClock size={18}/></div><div className="teacher-course-info"><strong>{event.title}</strong><span>{event.type === 'PRESENTATION' ? t('presentation') : t('training')} · {event.scheduledAt ? new Intl.DateTimeFormat(dateLocale, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(event.scheduledAt)) : t('dateToBeAnnounced')}</span></div><span className={`status-pill ${event.status.toLowerCase()}`}>{t(event.status === 'PUBLISHED' ? 'published' : event.status === 'SCHEDULED' ? 'scheduled' : 'draft')}</span><button className="icon-button" aria-label={`${t('editEvent')}: ${event.title}`} onClick={() => editEvent(event)}><Edit3 size={16}/></button>{event.status !== 'PUBLISHED' && <button className="icon-button" aria-label={`${t('publishEvent')}: ${event.title}`} onClick={() => publishEvent(event)}><Check size={16}/></button>}</article>)}</div> : <div className="empty-state compact-empty"><Presentation/><h3>{t('noEvents')}</h3></div>}
        </div>
        <form className="content-card editor-card" onSubmit={saveEvent}><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('eventEditor')}</span><h2>{eventForm.id ? t('editEvent') : t('createEvent')}</h2></div></div>
          <label>{t('eventType')}<select value={eventForm.type} onChange={(event) => setEventForm((current) => ({ ...current, type: event.target.value, slides: event.target.value === 'PRESENTATION' ? current.slides : [] }))}><option value="TRAINING">{t('training')}</option><option value="PRESENTATION">{t('presentation')}</option></select></label>
          <label>{t('eventTitle')}<input required minLength={3} maxLength={160} value={eventForm.title} onChange={(event) => setEventForm((current) => ({ ...current, title: event.target.value }))}/></label>
          <label>{t('eventDescription')}<textarea required minLength={5} maxLength={10000} rows={3} value={eventForm.description} onChange={(event) => setEventForm((current) => ({ ...current, description: event.target.value }))}/></label>
          <label>{t('dateTime')}<input type="datetime-local" value={eventForm.scheduledAt} onChange={(event) => setEventForm((current) => ({ ...current, scheduledAt: event.target.value }))}/></label>
          {eventForm.type === 'PRESENTATION' && <div className="slides-editor"><div className="slides-heading"><strong>{t('slides')}</strong><button type="button" className="link-button" onClick={() => setEventForm((current) => ({ ...current, slides: [...current.slides, { title: '', body: '' }] }))}><Plus size={15}/>{t('addSlide')}</button></div>{eventForm.slides.map((slide, index) => <div className="slide-edit-card" key={index}><span>{t('slide')} {index + 1}</span><input maxLength={180} placeholder={t('slideTitle')} value={slide.title} onChange={(event) => updateSlide(index, 'title', event.target.value)}/><textarea rows={3} maxLength={5000} placeholder={t('slideBody')} value={slide.body} onChange={(event) => updateSlide(index, 'body', event.target.value)}/></div>)}</div>}
          <p className="hint-text">{eventForm.scheduledAt ? t('eventScheduledHint') : t('draftHint')}</p>
          <div className="form-actions"><button type="button" className="button button-outline" onClick={() => setEventForm(emptyEvent)}>{t('cancel')}</button><button className="button button-primary" disabled={busy}><Save size={16}/>{busy ? t('pleaseWait') : t('save')}</button></div>
        </form>
      </div>}
    </section>
  );
}

function BookOpenIcon() { return <BookOpen aria-hidden="true" size={17}/>; }
