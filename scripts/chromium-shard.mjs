import { execFileSync } from 'node:child_process';
import { deepStrictEqual, ok } from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Use the same discovery, project and detail filters as the actual browser run.
const cli = fileURLToPath(import.meta.resolve('@playwright/test/cli'));
function discover(filters = []) {
  const command = [
    cli,
    'test',
    '--project=chromium',
    '--fully-parallel',
    '--list',
    '--reporter=json',
    ...filters,
  ];
  const report = JSON.parse(
    execFileSync(process.execPath, command, { maxBuffer: 32 * 1024 * 1024, encoding: 'utf8' }),
  );
  const ids = (suite) => [
    ...suite.specs.map((spec) => spec.id),
    ...(suite.suites ?? []).flatMap(ids),
  ];
  return report.suites.map((suite) => ({ file: suite.file, tests: ids(suite) }));
}

const [index, count] = process.argv[2].split('/').map(Number);
const weights = JSON.parse(
  readFileSync(new URL('./chromium-seconds.json', import.meta.url), 'utf8'),
);
const files = discover();
ok(
  Number.isInteger(index) &&
    Number.isInteger(count) &&
    index >= 1 &&
    index <= count &&
    count <= files.length,
);
const groups = Array.from({ length: count }, () => ({ seconds: 0, files: [] }));
const cost = (item) => (weights[item.file] ?? 10) * item.tests.length;
files.sort((a, b) => cost(b) - cost(a) || a.file.localeCompare(b.file));
for (const item of files) {
  const group = groups.reduce((a, b) => (a.seconds <= b.seconds ? a : b));
  group.seconds += cost(item);
  group.files.push(item);
}
const all = files.flatMap((item) => item.tests);
ok(all.length > 0);
deepStrictEqual(
  groups.flatMap((group) => group.files.flatMap((item) => item.tests)).sort(),
  [...new Set(all)].sort(),
);

const selected = groups[index - 1].files;
const escape = (file) => file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const filter = '/(?:' + selected.map((item) => escape(item.file)).join('|') + ')$';
const expected = selected.flatMap((item) => item.tests).sort();
deepStrictEqual(
  discover([filter])
    .flatMap((item) => item.tests)
    .sort(),
  expected,
);
console.error(
  'Selected',
  expected.length,
  'of',
  all.length,
  'Chromium tests in',
  selected.length,
  'files',
);
console.log(filter);
