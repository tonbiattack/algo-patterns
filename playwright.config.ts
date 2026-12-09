import { defineConfig, devices } from '@playwright/test';

/**
 * GitHub Pages と同じ base path で本番ビルドを配信して検証する。
 * 固定ポートにして、別プロセスが使っていたら失敗させる（テスト対象の取り違えを防ぐ）。
 */
const PORT = 4181;
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // ローカルでも 1 回だけ再試行する。UI の負荷で a11y の計測が
  // タイムアウトすることがあり、実際の違反は再試行後も落ちるため。
  retries: process.env.CI ? 2 : 1,
  // プレビューサーバは 1 プロセスなので、並列数を絞って負荷による不安定さを避ける。
  workers: 2,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL: `http://127.0.0.1:${PORT}/algo-patterns/`,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --base /algo-patterns/ --port ${PORT} --strictPort --host 127.0.0.1`,
    url: `http://127.0.0.1:${PORT}/algo-patterns/`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
