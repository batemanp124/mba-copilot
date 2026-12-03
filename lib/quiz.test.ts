import assert from 'node:assert/strict';
import { test } from 'node:test';
import { quizScore, quizVerdict } from './quiz.ts';

test('the score counts the questions answered correctly', () => {
  assert.deepEqual(quizScore([0, 2, 1, 3], [0, 2, 0, 3]), { correct: 3, total: 4, percent: 75 });
});

test('a skipped question counts as wrong', () => {
  assert.deepEqual(quizScore([1, 1], [1, undefined]), { correct: 1, total: 2, percent: 50 });
});

test('a quiz with no questions scores zero without dividing by zero', () => {
  assert.deepEqual(quizScore([], []), { correct: 0, total: 0, percent: 0 });
  assert.equal(quizVerdict(quizScore([], [])), '');
});

test('the verdict fits the score', () => {
  assert.match(quizVerdict({ correct: 5, total: 5, percent: 100 }), /Perfect/);
  assert.match(quizVerdict({ correct: 4, total: 5, percent: 80 }), /Strong/);
  assert.match(quizVerdict({ correct: 3, total: 5, percent: 60 }), /decent/);
  assert.match(quizVerdict({ correct: 1, total: 5, percent: 20 }), /another pass/);
});
