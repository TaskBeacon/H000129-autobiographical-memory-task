import path from 'node:path';
import {fileURLToPath} from 'node:url';

const workspace = fileURLToPath(new URL('../../', import.meta.url));
const runtime = path.join(workspace, 'psyflow-web-task129');
const task = path.resolve(fileURLToPath(new URL('../', import.meta.url)));

export default {
  root: runtime,
  cacheDir: path.join(workspace, 'tmp', 'at129-vitest-cache'),
  resolve: {alias: {'psyflow-web': path.join(runtime, 'src', 'index.ts')}},
  server: {fs: {allow: [workspace]}},
  test: {
    environment: 'jsdom', globals: true,
    include: [
      path.join(task, 'tests', 'parity.test.ts').replaceAll('\\', '/'),
      'tests/unit/stage-plugin.test.ts', 'tests/unit/task-settings.test.ts',
      'tests/unit/stim-bank.test.ts', 'tests/unit/block-unit.test.ts',
      'tests/unit/reducer.test.ts', 'tests/unit/csv.test.ts', 'tests/unit/config.test.ts'
    ]
  }
};
