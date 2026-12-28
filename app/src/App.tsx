import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ProgressProvider } from './lib/store';
import { usePath, segments } from './lib/router';
import { HomePage } from './pages/HomePage';
import { ModulePage } from './pages/ModulePage';
import { LessonPage } from './pages/LessonPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { QuizPage } from './pages/QuizPage';
import { LibraryPage } from './pages/LibraryPage';
import { MaterialPage } from './pages/MaterialPage';
import { AtlasPage } from './pages/AtlasPage';
import { IconAtlas, IconBook, IconLibrary, IconMoon, IconPulse, IconSearch, IconSun } from './components/Icons';

function getInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem('mrt-academy-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* ignore */
  }
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function NotFound() {
  return (
    <section className="panel">
      <h1>Страница не найдена</h1>
      <p className="muted">Возможно, ссылка устарела или в адресе опечатка.</p>
      <a className="btn primary" href="#/">На главную</a>
    </section>
  );
}

function Shell() {
  const path = usePath();
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('mrt-academy-theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [path]);

  const seg = segments(path);
  let page: ReactNode;
  let section = 'learn';

  if (seg.length === 0) {
    page = <HomePage />;
  } else if (seg[0] === 'module' && seg[1]) {
    page = <ModulePage id={Number(seg[1])} />;
  } else if (seg[0] === 'lesson' && seg[1]) {
    page = <LessonPage id={seg[1]} />;
  } else if (seg[0] === 'glossary') {
    page = <GlossaryPage />;
    section = 'glossary';
  } else if (seg[0] === 'atlas') {
    page = <AtlasPage focus={seg[1]} />;
    section = 'atlas';
  } else if (seg[0] === 'library') {
    section = 'library';
    page = seg[1] ? <MaterialPage slug={seg[1]} /> : <LibraryPage />;
  } else if (seg[0] === 'quiz' && seg[1]) {
    page = <QuizPage key={seg[1]} id={seg[1]} />;
  } else {
    page = <NotFound />;
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/">
            <span className="brand-mark" aria-hidden="true">
              <IconPulse size={22} />
            </span>
            <span className="brand-text">Академия<small>оператора МРТ/КТ</small></span>
          </a>
          <nav className="nav" aria-label="Разделы">
            <a href="#/" className={section === 'learn' ? 'active' : ''}>Обучение</a>
            <a href="#/atlas" className={section === 'atlas' ? 'active' : ''}>Атлас</a>
            <a href="#/glossary" className={section === 'glossary' ? 'active' : ''}>Глоссарий</a>
            <a href="#/library" className={section === 'library' ? 'active' : ''}>Библиотека</a>
          </nav>
          <button
            className="icon-btn"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="Переключить тему"
            aria-label="Переключить тему"
          >
            {theme === 'dark' ? <IconSun size={19} /> : <IconMoon size={19} />}
          </button>
        </div>
      </header>

      <main className="container">{page}</main>

      <footer className="footer">
        <p>Учебная программа для операторов МРТ/КТ · МРТ Лидер (Красноярск)</p>
        <p>Прогресс хранится только в этом браузере. Материал не заменяет инструктаж и протоколы клиники.</p>
      </footer>

      <nav className="bottom-nav" aria-label="Навигация">
        <a href="#/" className={section === 'learn' ? 'active' : ''}>
          <IconBook size={21} />
          <span>Обучение</span>
        </a>
        <a href="#/atlas" className={section === 'atlas' ? 'active' : ''}>
          <IconAtlas size={21} />
          <span>Атлас</span>
        </a>
        <a href="#/glossary" className={section === 'glossary' ? 'active' : ''}>
          <IconSearch size={21} />
          <span>Глоссарий</span>
        </a>
        <a href="#/library" className={section === 'library' ? 'active' : ''}>
          <IconLibrary size={21} />
          <span>Библиотека</span>
        </a>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ProgressProvider>
      <Shell />
    </ProgressProvider>
  );
}
