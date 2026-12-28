export interface Material {
  slug: string;
  file: string;
  kind: 'PDF' | 'JPG';
  title: string;
  meta: string;
  desc: string;
  /** Для PDF: число страниц, отрисованных в public/materials/pages/<slug>/p-001.jpg… */
  pages?: number;
}

export const MATERIALS: Material[] = [
  {
    slug: 'safety-webinar-2023',
    file: './materials/safety-webinar-2023.pdf',
    kind: 'PDF',
    title: 'Техника безопасности при проведении МР-исследований',
    meta: '28 стр. · 2023',
    desc: 'Вебинар Родионовой Е. А.: принцип МРТ, устройство Philips Achieva, кнопки UIM, противопоказания и факторы риска, одежда, перемещение стола, катушки и кабели, укладка, защита слуха, лазер, наблюдение, вспомогательные средства.',
    pages: 28,
  },
  {
    slug: 'positioning-planning-2023',
    file: './materials/positioning-planning-2023.pdf',
    kind: 'PDF',
    title: 'МРТ: укладка и планирование срезов',
    meta: '47 стр. · 2023',
    desc: 'Карточки по ~25 зонам: катушка, укладка, ориентиры, проекции TRA / SAG / COR, последовательности. Отдельный алгоритм ВНЧС: 3 этапа, CINE.',
    pages: 47,
  },
  {
    slug: 'safety-rules-2024',
    file: './materials/safety-rules-2024.pdf',
    kind: 'PDF',
    title: 'Правила безопасности в отделении МРТ',
    meta: '20 стр. · 2024',
    desc: 'Зонирование I–IV, изолиния 0,5 мТл и ОКД, опрос и подготовка пациента, РЧ-ожоги, шум, кнопка вызова, ЧС, гашение магнита, выброс гелия, аварийная остановка стола, роль рентгенолаборанта.',
    pages: 20,
  },
  {
    slug: 'coils-sense',
    file: './materials/coils-sense.jpg',
    kind: 'JPG',
    title: 'МР-катушки Philips SENSE: области применения',
    meta: 'таблица · изображение',
    desc: 'Соответствие катушек и зон: Head-8, Head-1, NeuroVascular, Spine, Torso/Cardiac, Breast, Shoulder-8, Knee, Foot-Ankle, Flex S/M/L, Q-Body, сочетания катушек.',
  },
];

export function getMaterial(slug: string): Material | undefined {
  return MATERIALS.find((m) => m.slug === slug);
}

export function pageSrc(slug: string, n: number): string {
  return `./materials/pages/${slug}/p-${String(n).padStart(3, '0')}.jpg`;
}
