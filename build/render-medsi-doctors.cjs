const {spawnSync} = require('node:child_process');
const path = require('node:path');

process.chdir(path.resolve(__dirname, '..'));
for (const name of ['flow', 'choose', 'card', 'statuses']) {
  const result = spawnSync(process.execPath, [path.join(__dirname, 'medsi-' + name + '.cjs')], {stdio:'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
