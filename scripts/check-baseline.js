// Phase 0+ baseline check — runs alongside ESLint as part of root `npm run lint`.
// Enforces: JavaScript only (no TypeScript), required docs present, no committed env files.
// Uses git ls-files to only check tracked/staged files, not gitignored ones.
const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const REQUIRED_DOCS = [
  'AGENT_INSTRUCTIONS.md',
  'PROJECT_MASTER_PLAN.md',
  'README.md',
  '.env.example',
  'docs/IMPLEMENTATION_LOG.md',
  'docs/ARCHITECTURE_DECISIONS.md',
];

/**
 * Get files tracked by git (avoids false positives from gitignored files like .env).
 * Falls back to a simple fs walk if git is unavailable.
 */
function getTrackedFiles() {
  try {
    const output = execSync('git ls-files --cached --others --exclude-standard', {
      cwd: ROOT,
      encoding: 'utf-8',
      timeout: 10000,
    });
    return output.split('\n').map((f) => f.trim()).filter(Boolean);
  } catch {
    // Fallback: walk filesystem, skipping common untracked dirs
    return walkFallback(ROOT);
  }
}

function walkFallback(dir, out = []) {
  const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'coverage']);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFallback(full, out);
    } else {
      out.push(path.relative(ROOT, full));
    }
  }
  return out;
}

function findProblems(files) {
  if (!files) {
    files = getTrackedFiles();
  }
  const problems = [];
  for (const f of files) {
    const base = path.basename(f);
    if (/\.(ts|tsx|mts|cts)$/.test(f)) {
      problems.push(`TypeScript file not allowed: ${f}`);
    }
    if (/^tsconfig.*\.json$/.test(base)) {
      problems.push(`TypeScript config not allowed: ${f}`);
    }
    if (/^\.env(\..+)?$/.test(base) && base !== '.env.example') {
      problems.push(`Env file must not be committed: ${f}`);
    }
  }
  for (const doc of REQUIRED_DOCS) {
    if (!fs.existsSync(path.join(ROOT, doc))) {
      problems.push(`Missing required file: ${doc}`);
    }
  }
  return problems;
}

module.exports = { findProblems };

if (require.main === module) {
  const problems = findProblems();
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log('Baseline check passed: JavaScript-only, required docs present, no env files.');
}
