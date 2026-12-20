import { test, expect, type Page } from '@playwright/test'

const goTo = async (page: Page, selector: string, fraction = 0) => {
  await page.locator(selector).evaluate((el, f) => {
    const top = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + (el.clientHeight - window.innerHeight) * f, behavior: 'instant' })
  }, fraction)
}

test.beforeEach(async ({page}) => {
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
})

test('모루 로고가 배경에 따라 바뀌고 처음 화면으로 연결된다', async ({page, isMobile}) => {
  const home = page.locator('header').getByRole('link', { name: '모루 처음으로' })
  const white = home.locator('img').first()
  const color = home.locator('img').last()
  await expect(page).toHaveTitle(/모루/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('모를 땐, moru.')
  await expect(white).toHaveCSS('opacity', '1')
  await expect(color).toHaveCSS('opacity', '0')
  for (const img of await page.locator('.brand img, .wordmark').all()) {
    await img.evaluate((el: HTMLImageElement) => el.decode())
  }
  if (isMobile) {
    await page.locator('.menu').tap()
    await expect(color).toHaveCSS('opacity', '1')
    await page.locator('.menu').tap()
  }
  await goTo(page, '#features')
  await expect(white).toHaveCSS('opacity', '0')
  await expect(color).toHaveCSS('opacity', '1')
  await home.click()
  await expect(white).toHaveCSS('opacity', '1')
  await expect(page.locator('h1')).toBeInViewport()
})

test('점 배경과 상단 메뉴를 유지한 채 챗봇 화면을 확대하고 접는다', async ({page, isMobile}) => {
  const preview = page.locator('.preview')
  const zoom = page.locator('#zoom')
  await expect(preview.locator('img')).toHaveJSProperty('complete', true)
  expect(await preview.locator('img').evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  await preview.focus()
  await page.keyboard.press('Enter')
  await expect(zoom).toBeVisible()
  await expect(zoom.locator('a,button')).toHaveCount(0)
  await expect(page.locator('.intro')).toBeHidden()
  await expect(page.locator('header .launch')).toBeInViewport()
  await expect(zoom).toBeInViewport({ratio: .99})
  const frame = await zoom.boundingBox()
  const header = await page.locator('header').boundingBox()
  expect(frame!.y).toBeGreaterThan(header!.y + header!.height)
  expect(frame!.width / page.viewportSize()!.width).toBeCloseTo(isMobile ? .94 : .67, 1)
  await page.keyboard.press('Escape')
  await expect(zoom).toBeHidden()
  await expect(preview).toBeFocused()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)

  await page.evaluate(() => window.scrollTo({top: 100, behavior: 'instant'}))
  // locator.click은 일부만 보이는 미리보기를 탭하기 전에 페이지를 스크롤할 수 있다.
  const rect = await preview.boundingBox()
  const x = rect!.x + 60, y = rect!.y + 60
  expect(y).toBeLessThan(page.viewportSize()!.height)
  if (isMobile) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  expect(await page.evaluate(() => window.scrollY)).toBe(100)
  await expect(zoom).toBeInViewport({ratio: .99})
  await expect(page.locator('.aurora')).toBeInViewport({ratio: .99})
  await zoom.locator('img').click()
  await expect(zoom).toBeVisible()
  if (isMobile) await page.touchscreen.tap(5, 160)
  else await page.mouse.click(5, 160)
  await expect(zoom).toBeHidden()
  await expect(preview).toHaveCSS('opacity', '1')
  expect(await page.evaluate(() => window.scrollY)).toBe(100)
})

test('챗봇 링크와 상단 메뉴', async ({page, isMobile}) => {
  const links = page.locator('[data-chat]')
  await expect(links).toHaveCount(7)
  const chatbot = await links.first().getAttribute('href')
  expect(chatbot).toMatch(/^(#demo|https:\/\/)/)
  if (chatbot === '#demo') {
    const launch = page.locator('header .launch[data-chat]')
    await expect(launch).toHaveText('예시 보기')
    await launch.click()
    await expect(page.locator('#answer')).toBeInViewport()
    await page.goto('/')
  }
  for (const link of await links.all()) await expect(link).toHaveAttribute('href', chatbot!)
  await expect(page.locator('a[href^="/"]')).toHaveCount(0)
  if (isMobile) await page.locator('.menu').click()
  await page.locator('[aria-controls="feature-menu"]').click()
  await page.locator('nav a[href="#features"]').first().click()
  await expect(page.locator('header')).toHaveClass(/compact/)
  await expect(page.locator('#features h2')).toBeInViewport()
  await expect(page.locator('.menu')).toHaveAttribute('aria-expanded', 'false')
})

test('세부 메뉴에서 사용 예시와 FAQ를 열고 키보드로 닫는다', async ({page, isMobile}) => {
  const triggers = page.locator('.nav-group > button')
  const panels = page.locator('.mega')
  if (isMobile) await page.locator('.menu').tap()
  for (const i of [0, 1, 2]) {
    if (isMobile) await triggers.nth(i).tap()
    else await triggers.nth(i).hover()
    await expect(panels.nth(i)).toBeVisible()
    await expect(page.locator('.mega:visible')).toHaveCount(1)
    if (!isMobile) {
      await panels.nth(i).locator('.menu-art').hover()
      await expect(triggers.nth(i)).toHaveAttribute('aria-expanded','true')
    }
  }
  await page.locator('#help-menu a[href="#faq-send"]').click()
  await expect(page.locator('#faq-send p')).toBeInViewport()
  await expect(page.locator('.mega:visible')).toHaveCount(0)
  if (isMobile) await page.locator('.menu').tap()
  await triggers.first().focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('#feature-menu a').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(triggers.first()).toBeFocused()
  await expect(panels.first()).toBeHidden()
  await triggers.nth(1).click()
  await page.locator('#example-menu a[data-step="1"]').click()
  await expect(page.locator('#notices')).toBeInViewport()
  await expect(page.locator('.mega:visible')).toHaveCount(0)
})

test('푸터에서 공지와 문의처 예시로 이동하고 처음으로 돌아간다', async ({page, isMobile}) => {
  await goTo(page, 'footer')
  const footer = page.locator('footer')
  await expect(footer).toHaveCSS('background-color', 'rgb(0, 31, 93)')
  const columns = await footer.locator('.foot-links h3').evaluateAll(headings =>
    new Set(headings.map(h => h.getBoundingClientRect().left)).size
  )
  expect(columns).toBe(isMobile ? 2 : 4)
  await expect(footer.locator('.wordmark')).toBeInViewport()
  await expect(footer.locator('.foot-links a[href*="board.es"]')).toHaveCount(4)
  for (const [step, id] of ['answer', 'notices', 'contact'].entries()) {
    await footer.locator(`[data-step="${step}"]:not([data-chat])`).click()
    await expect(page.locator('#' + id)).toBeInViewport()
  }
  await footer.locator('a[href="#top"]').last().click()
  await expect(page.locator('.intro')).toHaveCSS('opacity', '1')
})

test('점무늬가 기능 소개에 가리지 않고 화면 위로 사라진다', async ({page}) => {
  const edge = page.locator('.dissolve canvas')
  const position = (progress: number) => edge.evaluate(async (canvas, fraction) => {
    const height = document.querySelector('.hero')!.clientHeight
    window.scrollTo({ top: height * fraction, behavior: 'instant' })
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    const { top, bottom } = canvas.getBoundingClientRect()
    return { center: (top + bottom) / 2, bottom, section: document.querySelector('#features')!.getBoundingClientRect().top }
  }, progress)
  let previous = await position(0)
  for (const fraction of [.16, .31, .4, .52, .63, .7, .9]) {
    const current = await position(fraction)
    expect(current.center).toBeLessThan(previous.center)
    if (fraction >= .31) expect(current.bottom).toBeLessThan(current.section)
    if (fraction <= .7) expect(current.center).toBeGreaterThan(0)
    previous = current
  }
  expect(previous.bottom).toBeLessThan(0)
  const back = await position(.52)
  expect(back.center).toBeGreaterThan(0)
  expect(back.bottom).toBeLessThan(back.section)
})

test('사용 예시는 스크롤 방향을 따른다', async ({page}) => {
  await goTo(page, '#demo', .08)
  await expect(page.locator('#answer')).toBeVisible()
  await page.locator('#answer [data-next]').click()
  await expect(page.locator('#notices a')).toHaveCount(3)
  await page.locator('#notices [data-next]').click()
  await expect(page.locator('#contact a[href^="tel:"]')).toHaveAttribute('href', 'tel:031-8075-1273')
  for (const [progress, id] of [[.5, 'notices'], [.9, 'contact'], [.45, 'notices'], [.1, 'answer']] as const) {
    await goTo(page, '#demo', progress)
    await expect(page.locator('#' + id)).toBeVisible()
    await expect(page.locator('.steps [aria-pressed=true]')).toHaveAttribute('aria-controls', id)
    await expect(page.locator('#' + id + ' > :is(a,button)')).toBeInViewport()
  }
  await page.locator('.steps button').last().click()
  await expect(page.locator('#contact')).toBeVisible()
  await goTo(page, '#faq')
  await page.locator('summary').first().click()
  await expect(page.locator('details p').first()).toBeVisible()
  await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}))
  await expect(page.locator('header')).not.toHaveClass(/compact/)
  await expect(page.locator('.intro')).toHaveCSS('opacity', '1')
})

test('동작 줄이기 또는 낮은 화면에서는 고정 없이 예시를 고른다', async ({page, isMobile}) => {
  await page.emulateMedia({reducedMotion: 'reduce'})
  await expect(page.locator('.hero')).toHaveCSS('position', 'relative')
  await page.locator('.preview').click({position: {x: 60, y: 60}})
  await expect(page.locator('#zoom')).toBeVisible()
  if (isMobile) await page.keyboard.press('Escape')
  else {
    await page.locator('[aria-controls="feature-menu"]').hover()
    await expect(page.locator('#feature-menu')).toBeVisible()
    await page.keyboard.press('Escape')
  }
  await expect(page.locator('#zoom')).toBeHidden()
  await expect(page.locator('.stage')).toHaveCSS('position', 'relative')
  await page.locator('[aria-controls="notices"]').click()
  await expect(page.locator('#notices')).toBeVisible()
  await page.setViewportSize({width: 320, height: 568})
  await page.emulateMedia({reducedMotion: 'no-preference'})
  await expect(page.locator('.stage')).toHaveCSS('position', 'relative')
  await page.locator('[aria-controls="contact"]').click()
  await expect(page.locator('#contact')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})
