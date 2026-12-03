'use client';

import { CheckCircle2, FileText, Loader2, X, XCircle } from 'lucide-react';
import { useState } from 'react';
import { QUIZ_COUNTS, quizScore, quizVerdict } from '@/lib/quiz';
import type { ChatSettings, QuizQuestion, QuizResponse } from '../types';

interface QuizModalProps {
  /** Which documents to quiz on: undefined is all of them, [] none (see lib/selection.ts). */
  scope: string[] | undefined;
  /** Says what the quiz covers, such as "3 selected documents". */
  scopeLabel: string;
  settings: ChatSettings;
  onClose: () => void;
}

type Step = 'setup' | 'loading' | 'question' | 'results';

const LETTERS = ['A', 'B', 'C', 'D'];

/**
 * A multiple-choice quiz on the ticked documents. The page mounts it only while it is open
 * (so closing it forgets the quiz), and it asks the backend for the whole quiz at once.
 */
export default function QuizModal({ scope, scopeLabel, settings, onClose }: QuizModalProps) {
  const [step, setStep] = useState<Step>('setup');
  const [count, setCount] = useState<number>(QUIZ_COUNTS[0]);
  const [topic, setTopic] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [current, setCurrent] = useState(0);
  const [picks, setPicks] = useState<(number | undefined)[]>([]);
  const [error, setError] = useState<string | null>(null);

  const startQuiz = async () => {
    setStep('loading');
    setError(null);
    try {
      const res = await fetch('/api/backend/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          count,
          topic: topic.trim() || undefined,
          settings,
          document_ids: scope,
        }),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Failed to write a quiz');
      }
      const data: QuizResponse = await res.json();
      setQuestions(data.questions);
      setPicks([]);
      setCurrent(0);
      setStep('question');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to write a quiz');
      setStep('setup');
    }
  };

  const question = questions[current];
  const picked = picks[current];
  const answered = picked !== undefined;
  const isLast = current === questions.length - 1;
  const score = quizScore(
    questions.map((q) => q.answer_index),
    picks,
  );

  const choose = (option: number) => {
    if (answered) return;
    setPicks((prev) => {
      const next = [...prev];
      next[current] = option;
      return next;
    });
  };

  const optionStyle = (option: number, q: QuizQuestion) => {
    if (!answered) {
      return 'border-slate-300 hover:border-columbia-400 hover:bg-columbia-50';
    }
    if (option === q.answer_index) return 'border-green-500 bg-green-50 text-green-900';
    if (option === picked) return 'border-red-500 bg-red-50 text-red-900';
    return 'border-slate-200 opacity-60';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        role="dialog"
        aria-label="Quiz"
        className="relative bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">
            {step === 'question'
              ? `Question ${current + 1} of ${questions.length}`
              : step === 'results'
                ? 'Your results'
                : 'Quiz me'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
            title="Close"
          >
            <X className="w-5 h-5 text-slate-600" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          {step === 'setup' && (
            <div className="space-y-5">
              <p className="text-sm text-slate-600">
                Multiple-choice questions written from {scopeLabel}. Each answer comes with an
                explanation and the document it came from.
              </p>
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">How many questions?</p>
                <div className="flex gap-2">
                  {QUIZ_COUNTS.map((n) => (
                    <button
                      key={n}
                      onClick={() => setCount(n)}
                      className={`px-4 py-2 rounded-lg border text-sm transition-colors ${
                        count === n
                          ? 'border-columbia-500 bg-columbia-600 text-white'
                          : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="quiz-topic" className="text-sm font-medium text-slate-700">
                  Topic (optional)
                </label>
                <input
                  id="quiz-topic"
                  type="text"
                  value={topic}
                  maxLength={200}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="For example: pricing strategy"
                  className="mt-2 w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-columbia-500"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Leave it empty for a mix of the main ideas.
                </p>
              </div>
              {error && (
                <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}
              <button
                onClick={startQuiz}
                className="w-full px-4 py-3 bg-columbia-600 text-white rounded-xl hover:bg-columbia-700 transition-colors"
              >
                Start quiz
              </button>
            </div>
          )}

          {step === 'loading' && (
            <div className="flex flex-col items-center py-10 text-slate-600">
              <Loader2 className="w-8 h-8 animate-spin text-columbia-500 mb-3" />
              <p className="text-sm">Writing your questions...</p>
            </div>
          )}

          {step === 'question' && question && (
            <div className="space-y-4">
              <p className="font-medium text-slate-800">{question.question}</p>
              <div className="space-y-2">
                {question.options.map((text, i) => (
                  <button
                    key={i}
                    onClick={() => choose(i)}
                    disabled={answered}
                    className={`w-full flex items-start gap-3 text-left px-4 py-3 rounded-xl border text-sm text-slate-700 transition-colors ${optionStyle(i, question)}`}
                  >
                    <span className="font-semibold">{LETTERS[i]}</span>
                    <span className="flex-1">{text}</span>
                    {answered && i === question.answer_index && (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    )}
                    {answered && i === picked && i !== question.answer_index && (
                      <XCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
              {answered && (
                <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                  <p>
                    <span className="font-semibold">
                      {picked === question.answer_index ? 'Correct. ' : 'Not quite. '}
                    </span>
                    {question.explanation}
                  </p>
                  {question.source && (
                    <p className="flex items-center gap-2 text-xs text-slate-500">
                      <FileText className="w-3.5 h-3.5 text-columbia-600 flex-shrink-0" />
                      {question.source}
                    </p>
                  )}
                </div>
              )}
              {answered && (
                <button
                  onClick={() => (isLast ? setStep('results') : setCurrent(current + 1))}
                  className="w-full px-4 py-3 bg-columbia-600 text-white rounded-xl hover:bg-columbia-700 transition-colors"
                >
                  {isLast ? 'See my score' : 'Next question'}
                </button>
              )}
            </div>
          )}

          {step === 'results' && (
            <div className="space-y-5">
              <div className="text-center">
                <p className="text-4xl font-semibold text-slate-800">
                  {score.correct} / {score.total}
                </p>
                <p className="text-sm text-slate-500 mt-1">{score.percent}% correct</p>
                <p className="text-sm text-slate-600 mt-3">{quizVerdict(score)}</p>
              </div>
              <div className="space-y-2">
                {questions.map((q, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2 text-sm text-slate-700 border border-slate-200 rounded-lg px-3 py-2"
                  >
                    {picks[i] === q.answer_index ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                    )}
                    <span>{q.question}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep('setup')}
                  className="flex-1 px-4 py-3 bg-columbia-600 text-white rounded-xl hover:bg-columbia-700 transition-colors"
                >
                  New quiz
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
