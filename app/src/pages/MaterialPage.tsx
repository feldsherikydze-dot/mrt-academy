import { getMaterial, pageSrc } from '../data/materials';
import { href } from '../lib/router';
import { IconArrowLeft } from '../components/Icons';

export function MaterialPage({ slug }: { slug: string }) {
  const m = getMaterial(slug);

  if (!m) {
    return (
      <>
        <a className="back" href={href('/library')}><IconArrowLeft size={16} /> К библиотеке</a>
        <section className="panel">
          <h1>Материал не найден</h1>
          <p className="muted">Такого файла в библиотеке нет — проверьте ссылку.</p>
          <a className="btn primary" href={href('/library')}>В библиотеку</a>
        </section>
      </>
    );
  }

  const pageNumbers = m.pages ? Array.from({ length: m.pages }, (_, i) => i + 1) : [];

  return (
    <>
      <a className="back" href={href('/library')}><IconArrowLeft size={16} /> К библиотеке</a>

      <header className="material-head">
        <span className={`material-kind ${m.kind === 'PDF' ? 'pdf' : 'jpg'}`}>{m.kind}</span>
        <div className="material-head-body">
          <h1>{m.title}</h1>
          <p className="muted small">{m.meta}</p>
          <p className="material-desc">{m.desc}</p>
        </div>
      </header>

      <div className="material-actions">
        <a className="btn soft" href={m.file} target="_blank" rel="noreferrer">
          Открыть оригинал ↗
        </a>
        <a className="btn ghost" href={m.file} download={m.file.split('/').pop()}>
          Скачать {m.kind === 'PDF' ? 'PDF' : 'JPG'}
        </a>
      </div>

      {m.kind === 'PDF' && pageNumbers.length > 0 ? (
        <div className="pages">
          {pageNumbers.map((n) => (
            <figure className="page" key={n}>
              <img
                src={pageSrc(m.slug, n)}
                alt={`${m.title} — страница ${n} из ${m.pages}`}
                loading={n <= 2 ? 'eager' : 'lazy'}
                decoding="async"
              />
              <figcaption>{n} / {m.pages}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <div className="viewer viewer-image">
          <img src={m.file} alt={m.title} loading="lazy" />
        </div>
      )}

      <p className="muted small viewer-hint">
        {m.kind === 'PDF' && pageNumbers.length > 0
          ? 'Страницы показаны изображениями, поэтому документ открывается в любом браузере и на телефоне. Оригинал PDF — кнопки выше.'
          : 'Если изображение не отображается — нажмите «Открыть оригинал» или «Скачать».'}
      </p>
    </>
  );
}
