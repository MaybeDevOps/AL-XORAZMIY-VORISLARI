import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Atom, BookOpen, Code2, GraduationCap, Layers3, Monitor, Sparkles, Users } from 'lucide-react';
import { api } from '../lib/api';

const sampleCourses = [
  {
    id: 'sample-digital', slug: 'digital-savodxonlik', categoryKey: 'digitalCategory', icon: Monitor, color: 'sky',
    weeks: 8, lessonCount: 24, levelKey: 'beginner', priceUzs: 0,
    title: { uz: 'Raqamli savodxonlik', ru: 'Цифровая грамотность', en: 'Digital literacy' },
    description: {
      uz: 'Kompyuter, internet va raqamli vositalardan ishonchli foydalanish asoslari.',
      ru: 'Основы уверенной работы с компьютером, интернетом и цифровыми инструментами.',
      en: 'Build confidence with computers, the internet, and essential digital tools.',
    },
    outcomes: {
      uz: ['Fayllar va hujjatlarni tartib bilan boshqarish', 'Internetda xavfsiz ishlash', 'Hamkorlik vositalaridan foydalanish'],
      ru: ['Управлять файлами и документами', 'Безопасно работать в интернете', 'Использовать инструменты совместной работы'],
      en: ['Organize files and documents', 'Use the internet safely', 'Work with collaboration tools'],
    },
  },
  {
    id: 'sample-frontend', slug: 'web-dasturlash-asoslari', categoryKey: 'programmingCategory', icon: Code2, color: 'violet',
    weeks: 12, lessonCount: 36, levelKey: 'beginner', priceUzs: 0,
    title: { uz: 'Web dasturlash asoslari', ru: 'Основы веб-разработки', en: 'Web development foundations' },
    description: {
      uz: 'HTML, CSS va JavaScript bilan zamonaviy, moslashuvchan veb-sahifalar yarating.',
      ru: 'Создавайте современные адаптивные страницы с HTML, CSS и JavaScript.',
      en: 'Build modern, responsive web pages with HTML, CSS, and JavaScript.',
    },
    outcomes: {
      uz: ['Semantik HTML sahifalar tuzish', 'Moslashuvchan CSS maketlar yaratish', 'JavaScript bilan interaktivlik qo‘shish'],
      ru: ['Создавать семантические HTML-страницы', 'Верстать адаптивные интерфейсы', 'Добавлять интерактивность на JavaScript'],
      en: ['Structure semantic HTML pages', 'Build responsive CSS layouts', 'Add interactions with JavaScript'],
    },
  },
  {
    id: 'sample-python', slug: 'python-va-algoritmlar', categoryKey: 'programmingCategory', icon: Atom, color: 'amber',
    weeks: 10, lessonCount: 30, levelKey: 'intermediate', priceUzs: 450000,
    title: { uz: 'Python va algoritmlar', ru: 'Python и алгоритмы', en: 'Python and algorithms' },
    description: {
      uz: 'Python sintaksisi, algoritmik fikrlash va kichik amaliy dasturlar.',
      ru: 'Синтаксис Python, алгоритмическое мышление и небольшие практические проекты.',
      en: 'Learn Python syntax, algorithmic thinking, and small practical projects.',
    },
    outcomes: {
      uz: ['Python dasturlarini yozish', 'Masalalarni bosqichlarga ajratish', 'Ma’lumotlar bilan ishlaydigan loyiha yaratish'],
      ru: ['Писать программы на Python', 'Разбивать задачи на шаги', 'Создать проект для работы с данными'],
      en: ['Write Python programs', 'Break problems into clear steps', 'Create a small data project'],
    },
  },
  {
    id: 'sample-logic', slug: 'algoritmik-fikrlash', categoryKey: 'algorithmsCategory', icon: Layers3, color: 'mint',
    weeks: 6, lessonCount: 18, levelKey: 'beginner', priceUzs: 0,
    title: { uz: 'Algoritmik fikrlash', ru: 'Алгоритмическое мышление', en: 'Algorithmic thinking' },
    description: {
      uz: 'Murakkab vazifalarni mantiqiy qadamlarga ajratib, yechimni aniq ifodalang.',
      ru: 'Разбивайте сложные задачи на логические шаги и ясно описывайте решения.',
      en: 'Break complex tasks into logical steps and explain solutions clearly.',
    },
    outcomes: {
      uz: ['Algoritmlarni chizma orqali ifodalash', 'Shartlar va takrorlashlardan foydalanish', 'Yechimni tekshirib takomillashtirish'],
      ru: ['Представлять алгоритмы схемами', 'Использовать условия и циклы', 'Проверять и улучшать решения'],
      en: ['Represent algorithms visually', 'Use conditions and loops', 'Test and improve solutions'],
    },
  },
];

export function getSampleCourses(language) {
  return sampleCourses.map((course) => ({
    ...course,
    isPreview: true,
    title: course.title[language],
    description: course.description[language],
    outcomes: course.outcomes[language],
  }));
}

function formatPrice(price, language) {
  if (!price) return null;
  return new Intl.NumberFormat(language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-US', {
    style: 'currency', currency: 'UZS', maximumFractionDigits: 0,
  }).format(price);
}

function CourseCard({ course, language, t, onOpen }) {
  const Icon = course.icon || BookOpen;
  const category = course.isPreview ? t(course.categoryKey) : (course.category || t('programmingCategory'));
  return (
    <article className="course-card">
      <button className="course-card-open" onClick={() => onOpen(course)} aria-label={`${t('courseDetails')}: ${course.title}`}>
        <div className={`course-art ${course.color || 'sky'}`}>
          <span>{category}</span><Icon size={31} strokeWidth={1.7} aria-hidden="true" />
          <div className="course-art-copy"><h3>{course.title}</h3><span>{course.isPreview ? t('preview') : (course.status || t('published'))}</span></div>
        </div>
      </button>
      <div className="course-card-body">
        <div className="course-card-heading"><h3>{course.title}</h3><span className={course.priceUzs ? 'price-tag paid' : 'price-tag free'}>{course.priceUzs ? t('paid') : t('free')}</span></div>
        <p>{course.description}</p>
        <div className="course-card-meta"><span>{course.weeks ? `${course.weeks} ${t('weeks')}` : t('published')}</span><span>{course.lessonCount || course._count?.modules || 0} {t('lessons')}</span></div>
        <button className="link-button" onClick={() => onOpen(course)}>{t('courseDetails')} <ArrowRight size={15} /></button>
        {course.priceUzs > 0 && <small className="course-price">{formatPrice(course.priceUzs, language)}</small>}
      </div>
    </article>
  );
}

export function HomePage({ language, t, courses, events, onNavigate, onOpenCourse }) {
  const displayed = courses.length ? courses.slice(0, 3) : getSampleCourses(language).slice(0, 3);
  return (
    <>
      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={15} /> {t('heroEyebrow')}</span>
          <h1>{t('heroTitle')}</h1>
          <p>{t('heroText')}</p>
          <div className="hero-actions">
            <button className="button button-primary" onClick={() => onNavigate('courses')}>{t('exploreCourses')} <ArrowRight size={17} /></button>
            <button className="button button-ghost" onClick={() => onNavigate('about')}>{t('learnMore')}</button>
          </div>
          <div className="hero-proof"><span><GraduationCap size={18} /> {t('practicalLearning')}</span><span><Users size={18} /> {t('communityLearning')}</span></div>
        </div>
        <div className="hero-visual" aria-hidden="true"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-core"><Atom size={88}/></div><div className="hero-chip chip-top">{t('learn')}</div><div className="hero-chip chip-bottom">{t('create')}</div></div>
      </section>

      <section className="intro-strip" aria-label={t('platformOverview')}>
        <div><strong>01</strong><span>{t('qualityLearning')}</span></div><div><strong>02</strong><span>{t('realProjects')}</span></div><div><strong>03</strong><span>{t('expertTeachers')}</span></div><div><strong>04</strong><span>{t('flexibleStudy')}</span></div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><span className="eyebrow eyebrow-ink">{t('learningPaths')}</span><h2>{t('catalogTitle')}</h2><p>{t('catalogText')}</p></div><button className="button button-outline" onClick={() => onNavigate('courses')}>{t('allCourses')} <ArrowRight size={16}/></button></div>
        <div className="course-grid">{displayed.map((course) => <CourseCard key={course.id} course={course} language={language} t={t} onOpen={onOpenCourse}/>)}</div>
      </section>

      <section className="about-band">
        <div className="about-band-mark"><Atom size={54}/></div>
        <div><span className="eyebrow">{t('aboutTitle')}</span><h2>{t('aboutText')}</h2></div>
        <button className="button button-light" onClick={() => onNavigate('about')}>{t('learnMore')} <ArrowRight size={16}/></button>
      </section>

      <section className="section-block events-preview">
        <div className="section-heading"><div><span className="eyebrow eyebrow-ink">{t('communityLearning')}</span><h2>{t('upcoming')}</h2></div><button className="link-button" onClick={() => onNavigate('events')}>{t('allEvents')} <ArrowRight size={15}/></button></div>
        {events.length ? <div className="event-grid">{events.slice(0, 3).map((event) => <EventCard key={event.id} event={event} t={t} language={language}/>)}</div> : <div className="empty-inline"><span className="empty-icon"><Layers3 size={20}/></span><p>{t('noEvents')}</p></div>}
      </section>
    </>
  );
}

export function CoursesPage({ language, t, courses, onOpenCourse }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const allCourses = courses.length ? courses : getSampleCourses(language);
  const categories = ['all', 'digitalCategory', 'programmingCategory', 'algorithmsCategory'];
  const filtered = useMemo(() => allCourses.filter((course) => {
    const text = `${course.title} ${course.description}`.toLocaleLowerCase();
    const categoryMatch = category === 'all' || (course.isPreview ? course.categoryKey === category : true);
    return categoryMatch && text.includes(query.toLocaleLowerCase());
  }), [allCourses, category, query]);

  return (
    <section className="page-section">
      <div className="page-intro"><span className="eyebrow eyebrow-ink">{t('learningPaths')}</span><h1>{t('catalogTitle')}</h1><p>{t('catalogText')}</p></div>
      <div className="catalog-tools"><label className="search-field"><BookOpen size={18}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('searchCourses')} aria-label={t('searchCourses')}/></label>
        <div className="filter-pills" role="group" aria-label={t('allCategories')}>{categories.map((key) => <button key={key} className={category === key ? 'active' : ''} onClick={() => setCategory(key)}>{t(key)}</button>)}</div>
      </div>
      <p className="result-count">{filtered.length} {t('coursesFound')}</p>
      {filtered.length ? <div className="course-grid">{filtered.map((course) => <CourseCard key={course.id} course={course} language={language} t={t} onOpen={onOpenCourse}/>)}</div> : <div className="empty-state"><BookOpen size={30}/><h3>{t('noCourses')}</h3><p>{t('noCoursesHint')}</p></div>}
      {!courses.length && <p className="preview-note">{t('previewCatalogNote')}</p>}
    </section>
  );
}

export function AboutPage({ t }) {
  const values = [t('value1'), t('value2'), t('value3'), t('value4')];
  return (
    <section className="page-section about-page">
      <div className="page-intro"><span className="eyebrow eyebrow-ink">{t('aboutTitle')}</span><h1>{t('missionTitle')}</h1><p className="about-lead">{t('aboutText')}</p></div>
      <div className="about-feature-grid"><article><span>01</span><h2>{t('missionTitle')}</h2><p>{t('missionText')}</p></article><article><span>02</span><h2>{t('methodTitle')}</h2><p>{t('methodText')}</p></article></div>
      <div className="section-heading compact-heading"><div><span className="eyebrow eyebrow-ink">{t('valuesTitle')}</span><h2>{t('valuesTitle')}</h2></div></div>
      <div className="value-grid">{values.map((value, index) => <div key={value} className="value-card"><span>0{index + 1}</span><h3>{value}</h3></div>)}</div>
    </section>
  );
}

export function EventsPage({ t, language, events }) {
  return <section className="page-section"><div className="page-intro"><span className="eyebrow eyebrow-ink">{t('communityLearning')}</span><h1>{t('upcoming')}</h1><p>{t('eventsText')}</p></div>{events.length ? <div className="event-grid">{events.map((event) => <EventCard key={event.id} event={event} t={t} language={language}/>)}</div> : <div className="empty-state"><Layers3 size={30}/><h3>{t('noEvents')}</h3></div>}</section>;
}

export function CourseDetails({ course, language, t, onBack, onEnroll, onPay }) {
  const [courseDetails, setCourseDetails] = useState(course);
  useEffect(() => {
    setCourseDetails(course);
    if (course.isPreview || !course.slug) return undefined;
    let active = true;
    api.courses.get(course.slug).then((details) => { if (active) setCourseDetails(details); }).catch(() => {});
    return () => { active = false; };
  }, [course]);
  const description = courseDetails.description || t('noCourseDescription');
  const learningOutcomes = courseDetails.outcomes || [t('practicalLearning'), t('realProjects'), t('flexibleStudy')];
  const modules = courseDetails.modules || [];
  return <section className="page-section detail-page">
    <button className="back-link" onClick={onBack}>← {t('backToCourses')}</button>
    <div className={`detail-hero ${course.color || 'sky'}`}><span className="eyebrow">{course.isPreview ? t('preview') : (course.category || t('courses'))}</span><h1>{courseDetails.title}</h1><p>{description}</p><div className="detail-meta"><span>{course.weeks ? `${course.weeks} ${t('weeks')}` : t('published')}</span><span>{modules.reduce((count, module) => count + (module.lessons?.length || 0), course.lessonCount || 0)} {t('lessons')}</span><span>{course.priceUzs ? t('paid') : t('free')}</span></div></div>
    <div className="detail-columns"><div><article className="content-card"><h2>{t('courseDetails')}</h2><p>{description}</p></article><article className="content-card"><h2>{t('outcomes')}</h2><ul className="outcome-list">{learningOutcomes.map((outcome) => <li key={outcome}>{outcome}</li>)}</ul></article><article className="content-card"><h2>{t('syllabus')}</h2><p>{t('syllabusOverview')}</p>{modules.length ? modules.map((module) => <div className="syllabus-module" key={module.id}><div className="syllabus-row"><span>{String(module.position).padStart(2, '0')}</span><div><strong>{module.title}</strong><small>{module.description}</small></div></div>{module.lessons?.map((lesson) => <div className="syllabus-lesson" key={lesson.id}><BookOpen size={15}/><div><strong>{lesson.title}</strong>{lesson.content && <p>{lesson.content}</p>}</div>{lesson.videoUrl && <a href={lesson.videoUrl} target="_blank" rel="noreferrer">{t('watchLesson')}</a>}</div>)}</div>) : <div className="syllabus-row"><span>01</span><div><strong>{course.isPreview ? t('foundationModule') : t('noModules')}</strong><small>{course.isPreview ? t('coreConcepts') : t('previewCatalogNote')}</small></div></div>}</article></div>
      <aside className="enroll-card"><span className="eyebrow eyebrow-ink">{course.isPreview ? t('preview') : t('enrollment')}</span><h2>{course.priceUzs ? formatPrice(course.priceUzs, language) : t('free')}</h2><p>{t('learnAtYourPace')}</p>{course.isPreview ? <button className="button button-primary full-width" disabled>{t('previewOnly')}</button> : course.priceUzs ? <button className="button button-primary full-width" onClick={onPay}>{t('payNow')} <ArrowRight size={15}/></button> : <button className="button button-primary full-width" onClick={onEnroll}>{t('enroll')} <ArrowRight size={15}/></button>}<small>{t('secureLearning')}</small></aside>
    </div>
  </section>;
}

function EventCard({ event, t, language }) {
  const [showSlides, setShowSlides] = useState(false);
  const date = event.scheduledAt ? new Intl.DateTimeFormat(language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(event.scheduledAt)) : t('dateToBeAnnounced');
  const slides = Array.isArray(event.slides) ? event.slides : [];
  return <article className="event-card"><div className="event-symbol"><Sparkles size={20}/></div><span className="eyebrow eyebrow-ink">{event.type === 'PRESENTATION' ? t('presentation') : t('training')}</span><h3>{event.title}</h3><p>{event.description}</p>{event.type === 'PRESENTATION' && slides.length > 0 && <><button className="link-button presentation-toggle" aria-expanded={showSlides} onClick={() => setShowSlides((shown) => !shown)}>{showSlides ? t('hidePresentation') : t('openPresentation')}</button>{showSlides && <div className="presentation-slides">{slides.map((slide, index) => <div key={`${slide.title}-${index}`}><strong>{index + 1}. {slide.title}</strong><p>{slide.body}</p></div>)}</div>}</>}<div className="event-card-date">{date}</div></article>;
}
