import { useEffect, useMemo, useState } from 'react';
import { ANATOMY, ANATOMY_GROUPS, anatomyById, anatomyImage } from '../data/anatomy';
import { href } from '../lib/router';
import { IconArrowLeft, IconArrowRight, IconAtlas, IconSearch, IconX } from '../components/Icons';

const groupTitle = (id: string) => ANATOMY_GROUPS.find((g) => g.id === id)?.title ?? '';

/** 1 иллюстрация / 2 иллюстрации / 43 иллюстрации / 11 иллюстраций */
function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export function AtlasPage({ focus }: { focus?: string }) {
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('all');

  const item = focus ? anatomyById(focus) : undefined;

  // закрытие карточки по Esc и блокировка прокрутки под ней
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') window.location.hash = '#/atlas';
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [item]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANATOMY.filter((a) => {
      if (group !== 'all' && a.group !== group) return false;
      if (!q) return true;
      return `${a.title} ${a.latin} ${a.summary} ${a.structures.join(' ')} ${a.terms?.join(' ') ?? ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, group]);

  // соседи для перелистывания внутри карточки
  const idx = item ? ANATOMY.findIndex((a) => a.id === item.id) : -1;
  const prev = idx > 0 ? ANATOMY[idx - 1] : ANATOMY[ANATOMY.length - 1];
  const next = idx >= 0 ? ANATOMY[(idx + 1) % ANATOMY.length] : ANATOMY[0];

  return (
    <>
      <div className="section-head between">
        <div>
          <span className="eyebrow dark">
            <IconAtlas size={15} /> Атлас анатомии
          </span>
          <h1>Анатомия в картинках</h1>
          <p>
            Кости, мышцы, головной мозг, нервы, сосуды и органы — схемы с подписями. Нажмите на карточку, чтобы
            рассмотреть структуры и понять, где это искать на МРТ/КТ.
          </p>
        </div>
        <span className="pill">
          {ANATOMY.length} {plural(ANATOMY.length, 'иллюстрация', 'иллюстрации', 'иллюстраций')}
        </span>
      </div>

      <div className="search-wrap">
        <IconSearch size={18} />
        <input
          className="search"
          type="search"
          placeholder="Поиск: например, колено, Виллизиев круг, гипофиз…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Поиск по атласу"
        />
      </div>

      <div className="chips" role="group" aria-label="Разделы атласа">
        <button className={`chip${group === 'all' ? ' active' : ''}`} onClick={() => setGroup('all')}>
          Все · {ANATOMY.length}
        </button>
        {ANATOMY_GROUPS.map((g) => {
          const n = ANATOMY.filter((a) => a.group === g.id).length;
          return (
            <button
              key={g.id}
              className={`chip${group === g.id ? ' active' : ''}`}
              onClick={() => setGroup(g.id)}
            >
              {g.title} · {n}
            </button>
          );
        })}
      </div>

      {group !== 'all' && (
        <p className="muted small atlas-group-desc">{ANATOMY_GROUPS.find((g) => g.id === group)?.desc}</p>
      )}
      <p className="muted small result-count">
        Показано: {list.length} из {ANATOMY.length}
      </p>

      {list.length === 0 ? (
        <div className="panel">
          <p>Ничего не найдено. Попробуйте другое слово или сбросьте фильтр.</p>
        </div>
      ) : (
        <div className="atlas-grid">
          {list.map((a) => {
            const img = anatomyImage(a);
            return (
              <a className="atlas-card" key={a.id} href={href(`/atlas/${a.id}`)}>
                <span className="atlas-thumb">
                  <img src={img.file} alt={a.title} loading="lazy" decoding="async" width={img.w} height={img.h} />
                </span>
                <span className="atlas-card-body">
                  <span className="atlas-card-group">{groupTitle(a.group)}</span>
                  <span className="atlas-card-title">{a.title}</span>
                  <span className="atlas-card-latin">{a.latin}</span>
                </span>
              </a>
            );
          })}
        </div>
      )}

      <p className="muted small atlas-foot">
        Иллюстрации — Wikimedia Commons (общественное достояние и свободные лицензии CC BY / CC BY-SA), авторы указаны
        в карточке. Схемы учебные и не заменяют атлас и разбор с врачом.
      </p>

      {item && (
        <div className="atlas-modal" role="dialog" aria-modal="true" aria-label={item.title} onClick={() => (window.location.hash = '#/atlas')}>
          <div className="atlas-sheet" onClick={(e) => e.stopPropagation()}>
            <a className="atlas-close icon-btn" href={href('/atlas')} aria-label="Закрыть">
              <IconX size={20} />
            </a>

            <figure className="atlas-figure">
              <img src={anatomyImage(item).file} alt={item.title} />
            </figure>

            <div className="atlas-info">
              <span className="atlas-group-badge">{groupTitle(item.group)}</span>
              <h2>{item.title}</h2>
              <p className="atlas-latin">{item.latin}</p>
              <p>{item.summary}</p>

              <h3>Что рассмотреть</h3>
              <ul className="atlas-structures">
                {item.structures.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>

              <div className="atlas-mri">
                <strong>На МРТ/КТ:</strong> {item.mri}
              </div>

              {item.terms && item.terms.length > 0 && (
                <div className="atlas-terms">
                  <span className="muted small">Термины в глоссарии:</span>
                  {item.terms.map((t) => (
                    <a key={t} className="atlas-term" href={`#/glossary?q=${encodeURIComponent(t)}`}>
                      {t}
                    </a>
                  ))}
                </div>
              )}

              <p className="atlas-credit muted small">
                Рисунок: {anatomyImage(item).artist} · {anatomyImage(item).license} ·{' '}
                <a href={anatomyImage(item).source} target="_blank" rel="noreferrer">
                  Wikimedia Commons ↗
                </a>
              </p>

              <div className="atlas-pager">
                <a className="btn ghost" href={href(`/atlas/${prev.id}`)}>
                  <IconArrowLeft size={16} /> Назад
                </a>
                <a className="btn ghost" href={href(`/atlas/${next.id}`)}>
                  Далее <IconArrowRight size={16} />
                </a>
                <a className="btn soft" href={anatomyImage(item).file} target="_blank" rel="noreferrer">
                  Открыть рисунок ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
