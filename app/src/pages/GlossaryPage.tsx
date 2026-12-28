import { useEffect, useMemo, useState } from 'react';
import { GLOSSARY, GLOSSARY_TAGS } from '../data/glossary';
import { IconSearch } from '../components/Icons';

/** ?q= из hash-адреса: ссылки из атласа вида #/glossary?q=FLAIR */
function queryFromHash(): string {
  const h = window.location.hash;
  const i = h.indexOf('?');
  if (i < 0) return '';
  return new URLSearchParams(h.slice(i + 1)).get('q') ?? '';
}

export function GlossaryPage() {
  const [query, setQuery] = useState(queryFromHash);
  const [tag, setTag] = useState('Все');

  useEffect(() => {
    const onHash = () => {
      const q = queryFromHash();
      if (q) {
        setQuery(q);
        setTag('Все');
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY
      .filter((g) => {
        if (tag !== 'Все' && g.tag !== tag) return false;
        if (!q) return true;
        return `${g.term} ${g.full ?? ''} ${g.desc}`.toLowerCase().includes(q);
      })
      .sort((a, b) => a.term.localeCompare(b.term, 'ru'));
  }, [query, tag]);

  return (
    <>
      <div className="section-head between">
        <div>
          <h1>Глоссарий</h1>
          <p>Проекции, физика МРТ, последовательности, КТ, безопасность, оборудование, анатомия — {GLOSSARY.length} терминов.</p>
        </div>
        <span className="pill">{GLOSSARY.length} терминов</span>
      </div>

      <div className="search-wrap">
        <IconSearch size={18} />
        <input
          className="search"
          type="search"
          placeholder="Поиск: например, FLAIR, ВНЧС, ОКД, SNR…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Поиск по глоссарию"
        />
      </div>

      <div className="chips" role="group" aria-label="Фильтр по разделам">
        {['Все', ...GLOSSARY_TAGS].map((t) => (
          <button
            key={t}
            className={`chip${tag === t ? ' active' : ''}`}
            onClick={() => setTag(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <p className="muted small result-count">Найдено: {list.length} из {GLOSSARY.length}</p>

      {list.length === 0 ? (
        <div className="panel">
          <p>Ничего не найдено. Попробуйте другое слово или сбросьте фильтр.</p>
        </div>
      ) : (
        <div className="gloss-grid">
          {list.map((g) => (
            <article className="gloss-card" key={`${g.tag}-${g.term}`}>
              <div className="gloss-head">
                <span className="gloss-term">{g.term}</span>
                {g.full && <span className="gloss-full">{g.full}</span>}
                <span className="gloss-tag">{g.tag}</span>
              </div>
              <p className="gloss-desc">{g.desc}</p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
