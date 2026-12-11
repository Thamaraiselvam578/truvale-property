// Honest placeholder for commands whose apps do not exist yet.
// Exits non-zero on purpose so nothing can mistake it for a passing build.
const [, , name, phase] = process.argv;
console.error(`"${name}" is not available yet: it is delivered in Phase ${phase}. See docs/IMPLEMENTATION_LOG.md.`);
process.exit(1);
