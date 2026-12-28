import { getModule } from '../data/modules';
import { getLessonsByModule } from '../data/lessons';
import { getQuizzesByModule } from '../data/quizzes';
import { moduleStats } from '../lib/stats';
import { useStore } from '../lib/store';
import { href } from '../lib/router';
import { IconArrowLeft, IconCheck, IconChevronRight, ModuleGlyph } from '../components/Icons';

export function ModulePage({ id }: { id: number }) {
  const { progress } = useStore();
  const mod = getModule(id);
  if (!mod) {
    return (
      <section className="panel">
        <h1>Модуль не найден</h1>
        <p className="muted">Проверьте адрес или вернитесь к списку модулей.</p>
        <a className="btn primary" href={href('/')}>Ко всем модулям</a>
      </section>
    );
  }

  const st = moduleStats(id, progress);
  const lessons = getLessonsByModule(id);
  const quizzes = getQuizzesByModule(id);
  const ready = mod.status === 'ready' && lessons.length > 0;
  const pass = (q: { pass?: number }) => q.pass ?? 80;

  return (
    <div className={`module-page m${mod.id}`}>
      <a className="back" href={href('/')}>
        <IconArrowLeft size={16} /> Ко всем модулям
      </a>

      <header className="module-header">
        <span className="module-icon big" aria-hidden="true">
          <ModuleGlyph id={mod.id} size={26} />
        </span>
        <div className="module-header-body">
          <div className="module-title-row">
            <h1>
              <span className="module-num">{mod.id}</span>
              {mod.title}
            </h1>
            <span className={`badge ${mod.status}`}>{mod.status === 'ready' ? 'доступен' : 'в работе'}</span>
          </div>
          <p className="muted">{mod.subtitle}</p>
        </div>
      </header>

      <section className="panel">
        <h2>Чему вы научитесь</h2>
        <ul className="goals">
          {mod.goals.map((g, i) => (
            <li key={i}>
              <span className="goal-check"><IconCheck size={14} /></span>
              <span>{g}</span>
            </li>
          ))}
        </ul>
      </section>

      {ready ? (
        <>
          <div className="section-head between">
            <h2>Уроки</h2>
            <span className="pill">{st.done} из {lessons.length} пройдено</span>
          </div>
          <div className="progress thin">
            <div style={{ width: `${lessons.length ? Math.round((st.done / lessons.length) * 100) : 0}%` }} />
          </div>
          <div className="lesson-list">
            {lessons.map((l, i) => {
              const done = Boolean(progress.lessons[l.id]);
              return (
                <a key={l.id} className={`lesson-item${done ? ' done' : ''}`} href={href(`/lesson/${l.id}`)}>
                  <span className="lesson-num">{done ? <IconCheck size={17} /> : i + 1}</span>
                  <span className="lesson-info">
                    <span className="lesson-title">{l.title}</span>
                    <span className="lesson-meta">{l.minutes} мин{done ? ' · пройден' : ''}</span>
                  </span>
                  <span className="chev" aria-hidden="true"><IconChevronRight size={20} /></span>
                </a>
              );
            })}
          </div>

          <h2 className="section-title">Тесты модуля</h2>
          <div className="quiz-list">
            {quizzes.map((q) => {
              const res = progress.quizzes[q.id];
              const p = pass(q);
              const ok = (res?.best ?? -1) >= p;
              return (
                <div className="quiz-row" key={q.id}>
                  <div className="quiz-row-info">
                    <h3>{q.title}</h3>
                    <p className="muted">{q.description}</p>
                    <p className="muted small">
                      {q.questionIds.length} вопросов · проходной балл {p}%
                      {res ? ` · лучший результат ${res.best}%` : ''}
                    </p>
                  </div>
                  <a className={`btn ${ok ? 'soft' : 'primary'}`} href={href(`/quiz/${q.id}`)}>
                    {res ? (ok ? 'Пройти снова' : 'Пересдать') : 'Начать тест'}
                  </a>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <section className="panel soon-panel">
          <h2>Модуль в работе</h2>
          {id === 2 ? (
            <>
              <p>
                Уроки модуля ещё готовятся, но визуальная часть уже доступна:{' '}
                <strong>атлас анатомии</strong> — 43 иллюстрации с подписями (кости, мышцы, мозг, нервы, сосуды,
                органы).
              </p>
              <a className="btn primary" href={href('/atlas')}>
                Открыть атлас анатомии
              </a>
            </>
          ) : (
            <>
              <p>Материалы этого модуля ещё готовятся. Уже доступны модули 0–1, атлас анатомии, глоссарий и библиотека.</p>
              <a className="btn soft" href={href('/')}>К доступным модулям</a>
            </>
          )}
        </section>
      )}
    </div>
  );
}
