const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const dir = process.argv[2], sheet = process.argv[3];
  const b = await chromium.launch(); const p = await b.newPage();
  const png = async (svgFile, out, w, h, bg) => {
    const svg = fs.readFileSync(path.join(dir, svgFile), 'utf8');
    await p.setViewportSize({ width: w, height: h });
    await p.setContent(`<html><body style="margin:0;background:${bg||'transparent'}"><div style="width:${w}px;height:${h}px">${svg.replace(/width="[\d.]+" height="[\d.]+"/, 'width="100%" height="100%"')}</div></body></html>`);
    await p.screenshot({ path: path.join(dir, out), omitBackground: !bg });
  };
  fs.mkdirSync(path.join(dir, 'png'), { recursive: true });
  for (const s of [16, 32, 48, 180, 192, 512]) await png('app-icon.svg', `png/app-icon-${s}.png`, s, s);
  await png('mark.svg', 'png/mark-1024.png', 1024, 1024);
  for (const t of ['light','dark','black','white']) {
    const v = fs.readFileSync(path.join(dir, `logo-horizontal-${t}.svg`), 'utf8').match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    const k = 1600 / v[1]; await png(`logo-horizontal-${t}.svg`, `png/logo-horizontal-${t}.png`, 1600, Math.round(v[2]*k));
  }
  // contact sheet
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg'));
  const cells = files.map(f => { const dark = /dark|white/.test(f);
    return `<figure style="margin:0;padding:24px;background:${dark?'#141318':'#F3F1EC'};display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center">
      <img src="file://${dir}/${f}" style="max-width:100%;height:${/horizontal/.test(f)?60:/stacked/.test(f)?150:90}px">
      <figcaption style="font:12px monospace;color:${dark?'#aaa':'#555'}">${f}</figcaption></figure>`; }).join('');
  await p.setViewportSize({ width: 1400, height: 900 });
  fs.writeFileSync(sheet + '.html', `<body style="margin:0;display:grid;grid-template-columns:repeat(4,1fr);gap:2px;background:#ccc">${cells}</body>`);
  await p.goto('file://' + sheet + '.html');
  await p.waitForTimeout(300);
  await p.screenshot({ path: sheet, fullPage: true });
  await b.close();
})();
