/* Run the entire source suite and aggregate failures. Sequential on purpose:
 * some tests share the generated app shell and local QA evidence filenames. */
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const app = [
  'test.cjs', 'storage-resilience-test.cjs', 'storage-retention-test.cjs', 'storage-health-test.cjs', 'release-compat-test.cjs',
  'qa/compact-backup-test.cjs', 'compact-capacity-test.cjs', 'focus-policy-test.cjs', 'photo-input-test.cjs', 'photo-lifetime-test.cjs',
  'photo-prep-test.cjs', 'photo-editor-geometry-test.cjs', 'vision-record-test.cjs', 'vision-crop-region-test.cjs', 'vision-mask-quality-test.cjs', 'vision-fallback-test.cjs', 'auto-prep-test.cjs', 'presentation-test.cjs', 'shape-suggest-test.cjs', 'photo-crop-test.cjs', 'capture-guide-test.cjs', 'capture-quality-test.cjs',
  'photo-isolation-test.cjs', 'photo-quality-review.cjs', 'color-sample-test.cjs',
  'catalog-test.cjs', 'closet-facets-test.cjs', 'construction-test.cjs', 'art-pack-test.cjs',
  'art-offline-test.cjs', 'style-rules-test.cjs', 'feedback-test.cjs', 'style-evidence-audit-test.cjs',
  'shop-test.cjs', 'order-planner-test.cjs', 'order-planner-audit-test.cjs',
  'pwa-test.cjs', 'pwa-client-test.cjs', 'integration-test.cjs',
  'browser-runner-test.cjs', 'vision-lab/attribute-eval-test.cjs',
];
const scope = process.argv[2] || 'all';
if (!['all','design','pilot','app'].includes(scope) || process.argv.length > 3) {
  console.error('Usage: node tools/test.mjs [design|pilot|app]'); process.exit(2);
}
const outcomes = [];
const run = (label, command, args, cwd=root) => {
  console.log('\n--- '+label+' ---');
  const result = spawnSync(command, args, { cwd, stdio: 'inherit' });
  const ok = result.status === 0 && !result.error;
  if (result.error) console.error(result.error.message);
  outcomes.push({label, ok});
  return ok;
};
const node = process.execPath;
if (scope === 'all' || scope === 'design') run('design',node,['design/approved-v1/test.cjs']);
if (scope === 'all' || scope === 'pilot') {
  for (const name of ['test.cjs','backup-test.cjs']) run('pilot/'+name,node,[name],join(root,'prototype/closet-v0101'));
}
if (scope === 'all' || scope === 'app') {
  if (run('app build','python3',['app/build.py'])) {
    for (const name of app) run('app/'+name,node,['app/'+name]);
  } else {
    console.error('App tests NOT RUN: build failed; never test stale dist.');
  }
}
const failed = outcomes.filter(x=>!x.ok);
console.log('\nSource commands: '+(outcomes.length-failed.length)+' passed / '+failed.length+' failed'+(failed.length?' — '+failed.map(x=>x.label).join(', '):''));
process.exitCode = failed.length ? 1 : 0;
