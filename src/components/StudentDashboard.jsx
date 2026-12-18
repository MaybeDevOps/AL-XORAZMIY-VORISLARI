import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap } from 'lucide-react';
import { api } from '../lib/api';

export default function StudentDashboard({ t, onBrowse, notify }) {
  const [enrollments, setEnrollments] = useState([]);
  const [busy, setBusy] = useState(true);
  const [learningCourse, setLearningCourse] = useState(null);
  const [lessonBusy, setLessonBusy] = useState('');

  const loadEnrollments = useCallback(async () => {
    setBusy(true);
    try {
      setEnrollments(await api.get('/me/enrollments'));
    } catch {
      notify(t('networkError'));
    } finally {
      setBusy(false);
    }
  }, [notify, t]);

  useEffect(() => { loadEnrollments(); }, [loadEnrollments]);

  async function openCourse(courseId) {
    try {
      setLearningCourse(await api.get(`/courses/${encodeURIComponent(courseId)}/learning`));
    } catch {
      notify(t('learningViewComing'));
    }
  }

  async function completeLesson(lessonId) {
    setLessonBusy(lessonId);
    try {
      await api.post(`/lessons/${encodeURIComponent(lessonId)}/complete`, {});
      if (learningCourse) await openCourse(learningCourse.id);
      await loadEnrollments();
    } catch {
      notify(t('saveError'));
    } finally {
      setLessonBusy('');
    }
  }

  if (learningCourse) return <section className="page-section workspace-page">
    <button className="back-link" onClick={() => setLearningCourse(null)}>← {t('backToMyCourses')}</button>
    <div className="page-intro"><span className="eyebrow eyebrow-ink">{t('myLearning')}</span><h1>{learningCourse.title}</h1><p>{learningCourse.description}</p></div>
    <div className="learning-module-list">{learningCourse.modules.map((module) => <article className="content-card learning-module" key={module.id}><div className="card-heading"><div><span className="eyebrow eyebrow-ink">{t('courseModules')} {String(module.position).padStart(2, '0')}</span><h2>{module.title}</h2></div></div>{module.lessons.map((lesson) => <section className="learning-lesson" key={lesson.id}><div className="learning-lesson-heading"><div><span className={`lesson-status ${lesson.completed ? 'done' : ''}`}><CheckCircle2 size={16}/></span><strong>{lesson.title}</strong></div><button className="button button-outline button-small" disabled={lesson.completed || lessonBusy === lesson.id} onClick={() => completeLesson(lesson.id)}>{lesson.completed ? t('lessonCompleted') : lessonBusy === lesson.id ? t('pleaseWait') : t('markLessonComplete')}</button></div>{lesson.content && <p className="lesson-material">{lesson.content}</p>}{lesson.videoUrl && <a className="lesson-video-link" href={lesson.videoUrl} target="_blank" rel="noreferrer">{t('watchLesson')} ↗</a>}</section>)}</article>)}</div>
  </section>;

  return <section className="page-section workspace-page">
    <div className="page-intro"><span className="eyebrow eyebrow-ink">{t('studentSpace')}</span><h1>{t('myLearning')}</h1><p>{t('studentWorkspaceIntro')}</p></div>
    <div className="student-summary"><div><span className="summary-icon"><GraduationCap/></span><small>{t('enrolledCourses')}</small><strong>{enrollments.length}</strong></div><div><span className="summary-icon aqua"><CheckCircle2/></span><small>{t('completedLessons')}</small><strong>{enrollments.reduce((total, item) => total + Math.round(item.course.modules.reduce((count, module) => count + module.lessons.length, 0) * item.progress / 100), 0)}</strong></div></div>
    <div className="section-heading student-heading"><div><span className="eyebrow eyebrow-ink">{t('myCourses')}</span><h2>{t('continueLearning')}</h2></div><button className="button button-outline" onClick={onBrowse}>{t('exploreCourses')} <ArrowRight size={15}/></button></div>
    {busy ? <div className="empty-state"><span className="loading-ring"/><p>{t('pleaseWait')}</p></div> : enrollments.length ? <div className="student-course-list">{enrollments.map((item) => {
      const lessonTotal = item.course.modules.reduce((sum, module) => sum + module.lessons.length, 0);
      return <article className="student-course-card" key={item.id}><div className="student-course-icon"><BookOpen size={20}/></div><div className="student-course-content"><div className="student-course-title"><h3>{item.course.title}</h3><span>{item.status === 'COMPLETED' ? t('completed') : t('active')}</span></div><div className="progress-track"><i style={{ width: `${item.progress}%` }}/></div><small>{item.progress}% · {item.progress ? Math.round(lessonTotal * item.progress / 100) : 0}/{lessonTotal} {t('lessons')}</small></div><button className="button button-primary button-small" onClick={() => openCourse(item.course.id)}>{t('openCourse')} <ArrowRight size={15}/></button></article>;
    })}</div> : <div className="empty-state"><GraduationCap size={34}/><h3>{t('noEnrollments')}</h3><p>{t('chooseCourseHint')}</p><button className="button button-primary" onClick={onBrowse}>{t('exploreCourses')} <ArrowRight size={15}/></button></div>}
  </section>;
}
