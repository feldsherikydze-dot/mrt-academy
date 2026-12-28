import { useEffect, useState } from 'react';
import { getLesson, getOrderedLessons } from '../data/lessons';
import { getModule } from '../data/modules';
import { useStore } from '../lib/store';
import { href } from '../lib/router';
import { Markdown } from '../components/Markdown';
import { IconArrowLeft, IconArrowRight, IconCheck, IconClock } from '../components/Icons';

export function LessonPage({ id }: { id: string }) {
  const { progress, toggleLesson } = useStore();
  const lesson = getLesson(id);
  const [readPct, setReadPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      setReadPct(max > 0 ? Math.min(100, Math.max(0, Math.round((el.scrollTop / max) * 100))) : 100);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [id]);

  if (!lesson) {
    return (
      <section className="panel">
        <h1>Урок не найден</h1>
        <p className="muted">Проверьте адрес или вернитесь к списку модулей.</p>
        <a className="btn primary" href={href('/')}>Ко всем модулям</a>
      </section>
    );
  }

  const ordered = getOrderedLessons();
  const idx = ordered.findIndex((l) => l.id === id);
  const prev = idx > 0 ? ordered[idx - 1] : undefined;
  const next = idx < ordered.length - 1 ? ordered[idx + 1] : undefined;
  const mod = getModule(lesson.moduleId);
  const done = Boolean(progress.lessons[lesson.id]);

  return (
    <div className={`module-page m${lesson.moduleId}`}>
      <div className="reading-bar" style={{ width: `${readPct}%` }} aria-hidden="true" />

      <a className="back" href={href(`/module/${lesson.moduleId}`)}>
        <IconArrowLeft size={16} /> {mod ? `${mod.id}. ${mod.title}` : 'К модулю'}
      </a>

      <article className="lesson panel">
        <header className="lesson-header">
          <p className="eyebrow dark">{mod ? `Модуль ${mod.id} · ${mod.title}` : 'Урок'}</p>
          <h1>{lesson.title}</h1>
          <div className="lesson-meta-row">
            <span className="meta-chip"><IconClock size={14} /> ≈ {lesson.minutes} мин</span>
            <span className="meta-chip">урок {idx + 1} из {ordered.length}</span>
          </div>
        </header>

        <Markdown md={lesson.content} />

        {lesson.source && <p className="source">Источник: {lesson.source}</p>}

        <div className="lesson-actions">
          <button className={`btn btn-lg ${done ? 'soft' : 'primary'}`} onClick={() => toggleLesson(lesson.id)}>
            <IconCheck size={18} />
            {done ? 'Пройдено — снять отметку' : 'Отметить пройденным'}
          </button>
          {done && <span className="done-note">Урок засчитан в прогресс</span>}
        </div>
      </article>

      <nav className="pager" aria-label="Навигация по урокам">
        {prev ? (
          <a className="pager-link" href={href(`/lesson/${prev.id}`)}>
            <small><IconArrowLeft size={13} /> Предыдущий урок</small>
            <span>{prev.title}</span>
          </a>
        ) : <span />}
        {next ? (
          <a className="pager-link right" href={href(`/lesson/${next.id}`)}>
            <small>Следующий урок <IconArrowRight size={13} /></small>
            <span>{next.title}</span>
          </a>
        ) : (
          <a className="pager-link right" href={href(`/module/${lesson.moduleId}`)}>
            <small>Дальше <IconArrowRight size={13} /></small>
            <span>К тестам модуля</span>
          </a>
        )}
      </nav>
    </div>
  );
}
