const { chromium } = require('playwright');
const routes = ['/', '/lessons', '/lessons/two-sum', '/plan', '/map', '/course', '/review', '/daily', '/export', '/benchmark', '/history', '/neetcode', '/roadmap', '/diagnose', '/comparison', '/complexity', '/cases', '/verification', '/quiz', '/quiz/complexity', '/quiz/steps', '/quiz/fill', '/quiz/bugs', '/quiz/counterexample'];
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  let total = 0;
  for (const r of routes) {
    await page.goto(`http://localhost:4181/algo-patterns/?lang=en#${r}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const hits = await page.evaluate(() => {
      const out = [];
      const walker = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = n.textContent.trim();
        if (!t || !/[ぁ-んァ-ヶ]/.test(t)) continue;
        const el = n.parentElement;
        if (!el || el.closest('[aria-hidden="true"], code, pre, .code, script, style')) continue;
        const st = getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        if (st.visibility === 'hidden' || st.display === 'none' || rect.width === 0 || rect.height === 0) continue;
        out.push(t.slice(0, 26));
      }
      return out;
    });
    total += hits.length;
    console.log(r, hits.length, hits.slice(0, 3).join(' | '));
  }
  console.log('TOTAL', total);
  await browser.close();
})();
