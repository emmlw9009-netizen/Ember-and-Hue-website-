// Render a homepage mockup folder (index.html plus its images) to a one-page PDF.
// usage: node outreach/mockup_pdf.js <folder> <out.pdf> [preview.png]
// The page is printed as one tall sheet 1280px wide, so it reads like the site on a desktop.
const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const [dir, outPdf, outPng] = process.argv.slice(2);
  if (!dir || !outPdf) {
    console.error('usage: node mockup_pdf.js <folder> <out.pdf> [preview.png]');
    process.exit(2);
  }
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto('file://' + path.resolve(dir, 'index.html'), { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'screen' });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.pdf({
    path: outPdf,
    width: '1280px',
    height: Math.min(height, 14000) + 'px',
    printBackground: true,
    pageRanges: '1',
  });
  if (outPng) await page.screenshot({ path: outPng, fullPage: true });
  await browser.close();
  console.log(JSON.stringify({ pdf: outPdf, height }));
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
