const test = require('node:test');
const assert = require('node:assert');
const { findProblems } = require('../scripts/check-baseline.js');

test('repository has no baseline problems', () => {
  assert.deepStrictEqual(findProblems(), []);
});

test('rejects TypeScript files and env files', () => {
  const problems = findProblems(['apps/web/app/page.tsx', 'tsconfig.json', '.env']);
  assert.ok(problems.some((p) => p.includes('page.tsx')));
  assert.ok(problems.some((p) => p.includes('tsconfig.json')));
  assert.ok(problems.some((p) => p.includes('.env')));
});
