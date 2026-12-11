const { chromium } = require('playwright');
const routes = ['/', '/lessons/two-sum', '/neetcode', '/quiz', '/quiz/steps', '/review', '/map', '/compare', '/diagnose', '/course', '/plan', '/verification', '/edge-cases', '/cases'];
const widths = [320, 375, 390, 768];
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_EXECUTABLE, args: ['--no-sandbox'] });
  for (const w of widths) {
    const p = await b.newPage({ viewport: { width: w, height: 780 }, isMobile: w < 500, hasTouch: w < 500 });
    for (const r of routes) {
      await p.goto(`http://127.0.0.1:4181/algo-patterns/?x=${Date.now()}#${r}`, { waitUntil: 'networkidle' });
      await p.waitForTimeout(350);
      const res = await p.evaluate(() => {
        const de = document.documentElement;
        const over = de.scrollWidth - de.clientWidth;
        const bad = [];
        if (over > 1) {
          for (const el of document.querySelectorAll('body *')) {
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.right > window.innerWidth + 1) {
              const style = getComputedStyle(el);
              if (style.position === 'fixed') continue;
              bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} right=${Math.round(rect.right)}`);
              if (bad.length >= 6) break;
            }
          }
        }
        const small = [];
        for (const el of document.querySelectorAll('button, a, input, select, [role="button"]')) {
          const rect = el.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0 && (rect.width < 28 || rect.height < 24)) {
            small.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 18)}" ${Math.round(rect.width)}x${Math.round(rect.height)}`);
          }
        }
        return { over, bad, small: small.slice(0, 5) };
      });
      if (res.over > 1) console.log(`[w${w}] ${r} overflow=${res.over} :: ${res.bad.join(' | ')}`);
      if (res.small.length) console.log(`[w${w}] ${r} small :: ${res.small.join(' | ')}`);
    }
    await p.close();
  }
  await b.close();
})();
