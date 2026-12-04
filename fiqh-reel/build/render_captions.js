// Renders each caption as a transparent 1080x200 PNG (Cairo 700, embedded).  node build/render_captions.js
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..'); const d = JSON.parse(fs.readFileSync(path.join(root, 'captions.json')));
const font = fs.readFileSync(path.join(root, 'node_modules/@fontsource/cairo/files/cairo-arabic-700-normal.woff2')).toString('base64');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 200 } });
  fs.mkdirSync(path.join(root, 'build/cap_png'), { recursive: true });
  for (let i = 0; i < d.phrases.length; i++) {
    await p.setContent(`<style>@font-face{font-family:C;src:url(data:font/woff2;base64,${font})}html,body{margin:0;background:transparent}
      div{width:1080px;height:200px;display:flex;align-items:center;justify-content:center;direction:rtl;font:700 60px C;color:#fff;text-shadow:0 3px 14px rgba(0,0,0,.45)}</style><div>${d.phrases[i][2]}</div>`);
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(root, `build/cap_png/C${String(i + 1).padStart(2, '0')}.png`), omitBackground: true }); }
  await b.close(); })();
