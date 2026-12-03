/**
 * Scoring for the quiz. Free of React and Next.js imports so `node --test` runs it directly.
 */

export const QUIZ_COUNTS = [5, 10] as const;

export interface QuizScore {
  correct: number;
  total: number;
  percent: number;
}

/** Score the picks: `picks[i]` is the option chosen for question `i`, or undefined if skipped. */
export function quizScore(
  answerIndexes: readonly number[],
  picks: readonly (number | undefined)[],
): QuizScore {
  const total = answerIndexes.length;
  const correct = answerIndexes.filter((answer, i) => picks[i] === answer).length;
  return { correct, total, percent: total === 0 ? 0 : Math.round((correct / total) * 100) };
}

/** One line on how the student did. */
export function quizVerdict(score: QuizScore): string {
  if (score.total === 0) return '';
  if (score.percent === 100) return 'Perfect score.';
  if (score.percent >= 80) return 'Strong. Check the ones you missed.';
  if (score.percent >= 50) return 'A decent start. Review the explanations for the ones you missed.';
  return 'Worth another pass through these documents, then try again.';
}
