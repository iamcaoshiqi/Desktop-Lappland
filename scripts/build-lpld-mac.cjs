const { spawnSync } = require('node:child_process');
const path = require('node:path');
if (process.platform !== 'darwin') {
  console.error('Lappy-beta-lpld-v2.dmg requires macOS, full Xcode and the configured Developer ID certificate.');
  process.exit(1);
}
// Local acceptance follows beta 1.1: signed, without uploading to Apple.
const cli = require.resolve('electron-builder/cli.js');
const result = spawnSync(process.execPath, [cli, '--mac', 'dmg', '--arm64',
  '--config.mac.notarize=false', '--config.directories.output=dist/lappy-beta-lpld-v2-build'], {
  cwd: path.resolve(__dirname, '..'), stdio: 'inherit'
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
