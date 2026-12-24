const fs = require('node:fs');
const path = require('node:path');


// The outer folder: site_guided/, output/ and archive/ sit side by side in it.
const root = path.resolve(__dirname, '../..');
const cache = path.join(require('node:os').homedir(), '.npm/_npx');
const dirs = fs.existsSync(cache)
  ? fs
      .readdirSync(cache)
      .map((d) => path.join(cache, d, 'node_modules/playwright'))
      .filter((d) => fs.existsSync(path.join(d, 'package.json')))
      .sort((a, b) => fs.statSync(path.join(b, 'package.json')).mtimeMs - fs.statSync(path.join(a, 'package.json')).mtimeMs)
  : [];
const { chromium } = require(require.resolve('playwright', { paths: [__dirname, ...dirs.map((d) => path.dirname(d))] }));

function open(extra = []) {
  return chromium.launch({
    channel: process.env.BROWSER_CHANNEL || (process.platform === 'darwin' && fs.existsSync('/Applications/Microsoft Edge.app') ? 'msedge' : undefined),
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...extra],
  });
}
module.exports = { open, root };
