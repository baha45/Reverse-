// Renders each phrase to a transparent PNG (for the preview) and records the font size that fits.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const font = fs.readFileSync(process.argv[3]).toString("base64"); const out = process.argv[4];
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 260 }, deviceScaleFactor: 1 });
  const html = `<html><head><style>@font-face{font-family:AQ;src:url(data:font/ttf;base64,${font})}
  body{margin:0;background:transparent;width:1080px;height:260px;display:flex;align-items:center;justify-content:center}
  #t{font-family:AQ;color:#f6e9c8;white-space:nowrap;direction:rtl;line-height:1.9;text-shadow:0 4px 18px rgba(0,0,0,.55)}</style></head><body><div id="t"></div></body></html>`;
  await p.setContent(html); const sizes = {};
  const items = data.phrases.map(x => ({ id: 'L' + String(x.id).padStart(2, '0'), text: x.text, max: 72 })).concat([{ id: 'label', text: data.surah_ar + ' · الآيتان ٢٠ – ٢١', max: 34 }]);
  for (const it of items) {
    const size = await p.evaluate(async ({ text, max }) => { const t = document.getElementById('t'); t.textContent = text; await document.fonts.ready; let s = max; t.style.fontSize = s + 'px'; await document.fonts.load(s + 'px AQ', text); while (t.getBoundingClientRect().width > 940 && s > 30) { s -= 2; t.style.fontSize = s + 'px'; } return s; }, it);
    if (it.id === 'label') await p.evaluate(() => { document.getElementById('t').style.color = '#e9b44c'; });
    sizes[it.id] = size; await p.screenshot({ path: path.join(out, it.id + '.png'), omitBackground: true });
  }
  fs.writeFileSync(path.join(out, 'sizes.json'), JSON.stringify(sizes)); console.log(sizes); await b.close();
})();
