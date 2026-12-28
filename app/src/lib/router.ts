import { useEffect, useState } from 'react';

/** Текущий hash-маршрут без ведущего '#', например '/module/1'. */
export function usePath(): string {
  const [path, setPath] = useState(() => window.location.hash.replace(/^#/, '') || '/');

  useEffect(() => {
    const onHash = () => setPath(window.location.hash.replace(/^#/, '') || '/');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return path;
}

export function href(to: string): string {
  return '#' + to;
}

/** Разбор пути на сегменты: '/module/1' → ['module', '1']. */
export function segments(path: string): string[] {
  return path.split('?')[0].split('/').filter(Boolean);
}
