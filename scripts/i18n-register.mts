/**
 * Regenerate `src/i18n/en/index.ts` from the translation files on disk.
 *
 * Translation files are named `<lesson-id>.ts`. Listing them explicitly keeps
 * the registry in sync when many lessons are translated in parallel, and a
 * simple import/export file is friendlier to the bundler than a glob.
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const EN_DIR = 'src/i18n/en';
const IGNORED = new Set(['index.ts']);

const ids = readdirSync(EN_DIR)
  .filter((name) => name.endsWith('.ts') && !IGNORED.has(name))
  .map((name) => name.slice(0, -3))
  .sort();

const lines = [
  "import type { LessonTranslation } from '../lessons.en'",
  ...ids.map((id, i) => `import { translation as lesson${i} } from './${id}'`),
  '',
  '/** Complete English translations, keyed by lesson id. */',
  'export const EN_LESSONS: Record<string, LessonTranslation> = {',
  ...ids.map((id, i) => `  '${id}': lesson${i},`),
  '}',
  '',
  'export const EN_LESSON_IDS = Object.keys(EN_LESSONS)',
  '',
];

writeFileSync(join(EN_DIR, 'index.ts'), lines.join('\n'), 'utf8');
console.log(`registered ${ids.length} translation(s)`);
