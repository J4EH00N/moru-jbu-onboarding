import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4296'

export default defineConfig({
  testDir: './tests',
  use: { baseURL, locale: 'ko-KR', timezoneId: 'Asia/Seoul' },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4296 --strictPort',
    url: baseURL,
  },
  projects: [
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
})
