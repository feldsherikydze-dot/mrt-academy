import { useState } from 'react';
import type { CSSProperties } from 'react';
import { getQuiz, getQuestions } from '../data/quizzes';
import { useStore } from '../lib/store';
import { href } from '../lib/router';
import { IconArrowLeft, IconCheck, IconX } from '../components/Icons';

interface Answer {
  qid: string;
  chosen: number;
  correct: boolean;
}

export function QuizPage({ id }: { id: string }) {
  const quiz = getQuiz(id);
  const { progress, recordQuiz } = useStore();

  const questions = quiz ? getQuestions(quiz) : [];

  const [idx, setIdx] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [finished, setFinished] = useState(false);

  if (!quiz || questions.length === 0) {
    return (
      <section className="panel">
        <h1>Тест не найден</h1>
        <p className="muted">Проверьте адрес или вернитесь к списку модулей.</p>
        <a className="btn primary" href={href('/')}>Ко всем модулям</a>
      </section>
    );
  }

  const total = questions.length;
  const pass = quiz.pass ?? 80;
  const bestBefore = progress.quizzes[quiz.id]?.best;
  const q = questions[Math.min(idx, total - 1)];

  const check = () => {
    if (chosen === null || checked) return;
    const correct = chosen === q.correct;
    setAnswers((a) => [...a, { qid: q.id, chosen, correct }]);
    setChecked(true);
  };

  const next = () => {
    if (!checked) return;
    if (idx + 1 < total) {
      setIdx(idx + 1);
      setChosen(null);
      setChecked(false);
    } else {
      const correctCount = answers.filter((a) => a.correct).length;
      const percent = Math.round((correctCount / total) * 100);
      recordQuiz(quiz.id, percent, total);
      setFinished(true);
    }
  };

  const restart = () => {
    setIdx(0);
    setChosen(null);
    setChecked(false);
    setAnswers([]);
    setFinished(false);
  };

  if (finished) {
    const correctCount = answers.filter((a) => a.correct).length;
    const percent = Math.round((correctCount / total) * 100);
    const passed = percent >= pass;
    const wrong = answers
      .filter((a) => !a.correct)
      .map((a) => ({ a, q: questions.find((x) => x.id === a.qid)! }));
    const best = Math.max(bestBefore ?? 0, percent);

    return (
      <div className={`module-page m${quiz.moduleId}`}>
        <a className="back" href={href(`/module/${quiz.moduleId}`)}>
          <IconArrowLeft size={16} /> К модулю
        </a>
        <section className={`quiz-card result ${passed ? 'pass' : 'fail'}`}>
          <p className="eyebrow dark">{quiz.title}</p>
          <div className="result-head">
            <div className={`score-ring ${passed ? 'ok' : 'bad'}`} style={{ '--p': percent } as CSSProperties}>
              <span className="score-ring-num">{percent}%</span>
            </div>
            <div className="result-info">
              <p className={`result-badge ${passed ? 'ok' : 'bad'}`}>
                {passed ? <IconCheck size={15} /> : <IconX size={15} />}
                {passed ? 'Тест сдан' : 'Тест не сдан'}
              </p>
              <p className="result-line">
                Правильных ответов: <b>{correctCount} из {total}</b>
              </p>
              <p className="muted small">
                {passed ? 'Отличная работа.' : `Нужно не менее ${pass} %.`} Лучший результат: {best}% · проходной балл: {pass}%
              </p>
            </div>
          </div>

          {wrong.length > 0 && (
            <>
              <h2 className="section-title">Разбор ошибок</h2>
              {wrong.map(({ a, q: wq }) => (
                <div className="review" key={wq.id}>
                  <p className="review-q">{wq.q}</p>
                  <p className="review-line bad">Ваш ответ: {wq.options[a.chosen]}</p>
                  <p className="review-line ok">Правильно: {wq.options[wq.correct]}</p>
                  <p className="muted small">{wq.why}</p>
                </div>
              ))}
            </>
          )}

          <div className="quiz-actions">
            <button className="btn primary" onClick={restart}>Пройти ещё раз</button>
            <a className="btn ghost" href={href(`/module/${quiz.moduleId}`)}>К модулю</a>
          </div>
        </section>
      </div>
    );
  }

  const progressPct = Math.round(((idx + (checked ? 1 : 0)) / total) * 100);

  return (
    <div className={`module-page m${quiz.moduleId}`}>
      <a className="back" href={href(`/module/${quiz.moduleId}`)}>
        <IconArrowLeft size={16} /> К модулю
      </a>
      <section className="quiz-card">
        <p className="eyebrow dark">{quiz.title}</p>
        <div className="quiz-top">
          <span className="meta-chip">Вопрос {idx + 1} из {total}</span>
          <span className="meta-chip">{q.topic}</span>
        </div>
        <div className="progress thin"><div style={{ width: `${progressPct}%` }} /></div>

        <h2 className="quiz-q">{q.q}</h2>

        <div className="quiz-options">
          {q.options.map((opt, i) => {
            let cls = '';
            if (checked) {
              if (i === q.correct) cls = ' correct';
              else if (i === chosen) cls = ' wrong';
            } else if (i === chosen) {
              cls = ' selected';
            }
            const letter =
              checked && i === q.correct ? <IconCheck size={15} />
                : checked && i === chosen ? <IconX size={15} />
                  : String.fromCharCode(1040 + i);
            return (
              <button
                key={i}
                className={`quiz-option${cls}`}
                disabled={checked}
                onClick={() => setChosen(i)}
              >
                <span className="letter">{letter}</span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {checked && (
          <div className={`quiz-feedback ${chosen === q.correct ? 'ok' : 'no'}`}>
            <b>{chosen === q.correct ? 'Верно.' : 'Неверно.'}</b> {q.why}
          </div>
        )}

        <div className="quiz-actions">
          {!checked ? (
            <button className="btn primary" disabled={chosen === null} onClick={check}>Проверить</button>
          ) : (
            <button className="btn primary" onClick={next}>
              {idx + 1 < total ? 'Следующий вопрос →' : 'Показать результат'}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
