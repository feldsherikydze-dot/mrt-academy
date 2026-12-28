import { MATERIALS } from '../data/materials';
import { href } from '../lib/router';

export function LibraryPage() {
  return (
    <>
      <div className="section-head">
        <h1>Библиотека</h1>
        <p>Исходные учебные материалы, на которых построена программа. Открываются прямо в приложении; при желании — новая вкладка или скачивание.</p>
      </div>

      <div className="materials">
        {MATERIALS.map((m) => (
          <a className="material" key={m.slug} href={href(`/library/${m.slug}`)}>
            <span className={`material-kind ${m.kind === 'PDF' ? 'pdf' : 'jpg'}`}>{m.kind}</span>
            <span className="material-body">
              <span className="material-title">{m.title}</span>
              <span className="muted small">{m.meta}</span>
              <span className="material-desc">{m.desc}</span>
            </span>
            <span className="chev" aria-hidden="true">›</span>
          </a>
        ))}
      </div>

      <section className="panel">
        <h2>Внешние источники</h2>
        <ul className="links">
          <li>
            <a href="https://mrt-lider.ru/krasnoyarsk/" target="_blank" rel="noreferrer">
              Сайт «МРТ Лидер» — Красноярск ↗
            </a>
            <span className="muted small"> — услуги, цены, подготовка, вопросы и ответы (сверено 29.12.2026).</span>
          </li>
        </ul>
        <p className="muted small">
          Материалы предоставлены для внутреннего обучения. Публикация за пределами организации — по согласованию с автором.
          Программа не заменяет инструктаж, должностную инструкцию и протоколы клиники.
        </p>
      </section>
    </>
  );
}
