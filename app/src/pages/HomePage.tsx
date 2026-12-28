import type { CSSProperties } from 'react';
import { MODULES } from '../data/modules';
import { getOrderedLessons } from '../data/lessons';
import { moduleStats, overallStats } from '../lib/stats';
import { useStore } from '../lib/store';
import { href } from '../lib/router';
import { IconArrowRight, IconAtlas, IconCheck, IconSparkles, ModuleGlyph } from '../components/Icons';
import { ATLAS_IMAGES } from '../data/atlasImages';

export function HomePage() {
  const { progress, exportProgress, resetProgress } = useStore();
  const all = overallStats(progress);
  const ordered = getOrderedLessons();
  const nextLesson = ordered.find((l) => !progress.lessons[l.id]) ?? ordered[0];
  const readyCount = MODULES.filter((m) => m.status === 'ready').length;

  const download = () => {
    const blob = new Blob([exportProgress()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mrt-academy-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-grid">
          <div className="hero-main">
            <span className="hero-badge">
              <IconSparkles size={14} />
              МРТ Лидер · Красноярск · учебная программа
            </span>
            <h1>
              Академия оператора <span className="grad-text">МРТ/КТ</span>
            </h1>
            <p className="lead">
              Пошаговый маршрут от «что такое МРТ» до уверенной укладки и планирования срезов. Короткие уроки,
              тесты, глоссарий и чек-листы — на ПК, планшете и телефоне.
            </p>
            <div className="hero-actions">
              <a className="btn light" href={href(`/lesson/${nextLesson.id}`)}>
                {all.doneLessons > 0 ? 'Продолжить обучение' : 'Начать обучение'}
                <IconArrowRight size={18} />
              </a>
              <a className="btn glass" href={href('/glossary')}>Открыть глоссарий</a>
            </div>
          </div>

          <div className="hero-card">
            <div className="ring" style={{ '--p': all.percent } as CSSProperties}>
              <span>{all.percent}%</span>
            </div>
            <div className="hero-card-info">
              <p className="hero-card-title">Ваш прогресс</p>
              <p className="hero-card-line">
                <IconCheck size={15} /> {all.doneLessons} из {all.totalLessons} уроков
              </p>
              <p className="hero-card-line">
                <IconCheck size={15} /> {all.passedQuizzes} из {all.totalQuizzes} тестов
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="section-head between">
        <div>
          <h2>Программа обучения</h2>
          <p>Семь модулей: от старта до аттестации. Доступно {readyCount} из {MODULES.length}, остальные — в работе.</p>
        </div>
        <span className="pill">{readyCount} / {MODULES.length} модулей</span>
      </div>

      <div className="module-grid">
        {MODULES.map((m) => {
          const st = moduleStats(m.id, progress);
          return (
            <a
              key={m.id}
              className={`module-card m${m.id}${m.status === 'soon' ? ' soon' : ''}`}
              href={href(`/module/${m.id}`)}
            >
              <div className="module-head">
                <span className="module-icon" aria-hidden="true">
                  <ModuleGlyph id={m.id} size={22} />
                </span>
                <span className={`badge ${m.status}`}>{m.status === 'ready' ? 'доступен' : 'в работе'}</span>
              </div>
              <h3>
                <span className="module-num">{m.id}</span>
                {m.title}
              </h3>
              <p>{m.subtitle}</p>
              {m.status === 'ready' && st.total > 0 ? (
                <>
                  <div className="progress thin"><div style={{ width: `${st.percent}%` }} /></div>
                  <small className="muted">
                    {st.done} из {st.lessons.length} уроков · тесты: {st.passedQuizzes} из {st.quizzes.length}
                  </small>
                </>
              ) : (
                <small className="muted">Материалы готовятся — модуль откроется в следующих обновлениях.</small>
              )}
            </a>
          );
        })}
      </div>

      <section className="atlas-promo">
        <div className="atlas-promo-text">
          <span className="eyebrow dark">
            <IconAtlas size={15} /> Новое
          </span>
          <h2>Атлас анатомии в картинках</h2>
          <p>
            43 схемы с подписями: кости и суставы, мышцы, головной мозг, нервы, сосуды и органы. Откройте карточку —
            увидите, что рассмотреть, и где это искать на МРТ/КТ.
          </p>
          <a className="btn primary" href={href('/atlas')}>
            Открыть атлас <IconArrowRight size={18} />
          </a>
        </div>
        <div className="atlas-promo-art" aria-hidden="true">
          {['brain-lobes', 'knee', 'willis'].map((k) => (
            <img key={k} src={ATLAS_IMAGES[k].file} alt="" loading="lazy" decoding="async" />
          ))}
        </div>
      </section>

      <section className="panel note">
        <h2>Как учиться</h2>
        <ol className="steps">
          <li>Проходите уроки по порядку — 5–15 минут каждый.</li>
          <li>В конце урока нажмите «Отметить пройденным» — прогресс сохраняется в браузере.</li>
          <li>Сдайте тест модуля: проходной балл 80 %, для «Техники безопасности» — 90 %.</li>
          <li>Возвращайтесь к слабым темам: после теста показывается разбор каждой ошибки.</li>
        </ol>
        <p className="muted small">
          Программа учебная и не заменяет инструктаж, должностную инструкцию и протоколы вашей клиники.
        </p>
        <details className="tools">
          <summary>Мои данные: прогресс, экспорт, сброс</summary>
          <div className="tools-row">
            <button className="btn soft" onClick={download}>Скачать прогресс (JSON)</button>
            <button
              className="btn ghost danger"
              onClick={() => {
                if (confirm('Сбросить весь прогресс? Отменить будет нельзя.')) resetProgress();
              }}
            >
              Сбросить прогресс
            </button>
          </div>
          <p className="muted small">Прогресс хранится только в этом браузере (localStorage) и никуда не отправляется.</p>
        </details>
      </section>
    </>
  );
}
