const $ = selector => document.querySelector(selector)
const hero = $('.hero')
const zoom = $('#zoom')
const header = $('header')
const demo = $('#demo')
const stage = $('.stage')
const menu = $('.menu')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const steps = [...document.querySelectorAll('.steps button')]
const clamp = value => Math.max(0, Math.min(1, value))

const navigation = $('#navigation')
const triggers = [...navigation.querySelectorAll('button')]
const narrow = matchMedia('(max-width: 900px)')
let currentTrigger = null
let closeTimer

function displayPanel(trigger) {
  clearTimeout(closeTimer)
  if (trigger && zoom.matches(':popover-open')) zoom.hidePopover()
  currentTrigger = trigger
  for (const item of triggers) {
    item.setAttribute('aria-expanded', String(item === trigger))
    document.getElementById(item.getAttribute('aria-controls')).hidden = item !== trigger
  }
}

function toggleMenu(open) {
  displayPanel(null)
  header.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggleMenu(!header.classList.contains('open'))
narrow.addEventListener('change', () => toggleMenu(false))
for (const trigger of triggers) {
  trigger.onpointerenter = event => {
    if (!narrow.matches && event.pointerType === 'mouse') displayPanel(trigger)
  }
  trigger.onclick = event => {
    const hover = !narrow.matches && event.pointerType === 'mouse'
    displayPanel(!hover && currentTrigger === trigger ? null : trigger)
  }
  trigger.onkeydown = event => {
    if (event.key !== 'ArrowDown') return
    event.preventDefault()
    displayPanel(trigger)
    trigger.nextElementSibling.querySelector('a').focus()
  }
}
// Allow diagonal mouse travel across the gap between the label and its panel.
navigation.onpointerleave = event => {
  if (!narrow.matches && event.pointerType === 'mouse') {
    closeTimer = setTimeout(() => displayPanel(null), 180)
  }
}
navigation.onpointerenter = () => clearTimeout(closeTimer)
navigation.onfocusout = event => {
  if (!navigation.contains(event.relatedTarget)) displayPanel(null)
}
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('header a')) toggleMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  if (currentTrigger) {
    currentTrigger.focus()
    displayPanel(null)
  } else if (header.classList.contains('open')) {
    toggleMenu(false)
    menu.focus()
  }
})

// This page and the chatbot can be deployed independently.
const chatUrl = import.meta.env.VITE_CHAT_URL || (import.meta.env.DEV ? 'http://127.0.0.1:4192/' : '')
for (const link of document.querySelectorAll('[data-chat]')) {
  if (chatUrl) {
    link.href = chatUrl
    continue
  }
  // Until the API is public, take visitors to the interactive example.
  link.dataset.step = '0'
  const label = link.classList.contains('ask') ? '예시 다시 보기' : '예시 보기'
  if (link.hasAttribute('aria-label')) {
    link.setAttribute('aria-label', label)
    link.title = label
  } else {
    const target = link.querySelector('strong') || link
    target.firstChild.textContent = label
  }
}

// Give narrow touch gutters a click target so taps don't snap to the preview.
hero.addEventListener('click', event => {
  if (event.target === hero && zoom.matches(':popover-open')) zoom.hidePopover()
})

const cards = [...document.querySelectorAll('.card')]
for (const [index, card] of cards.entries()) {
  function expand() {
    cards.forEach(link => link.toggleAttribute('data-active', link === card))
  }
  card.onpointerenter = expand
  card.onfocus = expand
  navigation.querySelector(`[data-feature="${index}"]`).onclick = expand
}
function openAnswer(hash) {
  const answer = document.getElementById(hash.slice(1))
  if (answer?.matches('#faq details')) answer.open = true
}
openAnswer(location.hash)
for (const link of navigation.querySelectorAll('a[href^="#faq-"]')) {
  link.onclick = () => openAnswer(link.hash)
}
for (const link of document.querySelectorAll('a[data-step]')) {
  link.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const index = Number(link.dataset.step)
    goToStep(index)
    steps[index].focus({ preventScroll: true })
  }
}

const copy = $('#copy')
let resetCopy
copy.onclick = async () => {
  const number = $('#contact a[href^="tel:"]')
  try {
    await navigator.clipboard.writeText(number.textContent)
    copy.textContent = '번호를 복사했어요'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(number)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copy.textContent = '선택한 번호를 복사해 주세요'
  }
  clearTimeout(resetCopy)
  resetCopy = setTimeout(() => { copy.textContent = '번호 복사' }, 2500)
}

// Attach the dots to the leading edge of the paper, so the next section
// can never scroll in front of them. Only repaint when the size changes.
const dissolve = $('.dissolve')
const edge = $('.dissolve canvas')
let edgeHeight = 0
let lead = 0
function paintEdge(width) {
  const scale = Math.min(devicePixelRatio, 2)
  edge.width = width * scale
  edge.height = edgeHeight * scale
  edge.style.height = edgeHeight + 'px'
  const ctx = edge.getContext('2d')
  ctx.scale(scale, scale)
  ctx.fillStyle = getComputedStyle(dissolve).backgroundColor
  ctx.beginPath()
  const pitch = 7
  for (let x = 0; x < width + pitch; x += pitch) {
    const wave = .098 * Math.sin(x / 71) + .06 * Math.cos(x / 43) + .035 * Math.sin(x / 26)
    for (let y = 0; y < edgeHeight + pitch; y += pitch) {
      const jitter = .025 * Math.sin(x * 36.1 + y * 9.3)
      const fill = clamp(.5 + (y / edgeHeight - .5 - wave + jitter) / .5)
      const r = pitch * .78 * fill
      if (r === 0) continue
      ctx.moveTo(x + r, y)
      ctx.arc(x, y, r, 0, 2 * Math.PI)
    }
  }
  ctx.fill()
}

// The pointer illuminates nearby dots. Only the fading trail needs a frame loop.
const trail = $('.trail')
const brush = trail.getContext('2d')
const points = []
let trailFrame
function drawTrail(now) {
  brush.clearRect(0, 0, trail.width, trail.height)
  while (points.length && now - points[0].at > 520) points.shift()
  brush.fillStyle = '#defaff'
  for (let i = 0; i < points.length; i += 2) {
    const { x, y, at } = points[i]
    const fade = clamp(1 - (now - at) / 520)
    brush.globalAlpha = fade * .52
    for (let dx = -4; dx <= 4; dx++) {
      for (let dy = -4; dy <= 4; dy++) {
        const size = 2.2 * (1 - (dx * dx + dy * dy) / 17) * fade
        if (size > .2) brush.fillRect(x + dx * 7 - size, y + dy * 7 - size, size * 2, size * 2)
      }
    }
  }
  trailFrame = points.length ? requestAnimationFrame(drawTrail) : 0
}
hero.onpointermove = event => {
  if (motion.matches || event.pointerType !== 'mouse') return
  const x = Math.floor(event.clientX / 7) * 7 + 3.5
  const y = Math.floor(event.clientY / 7) * 7 + 3.5
  if (x === points.at(-1)?.x && y === points.at(-1)?.y) return
  points.push({ x, y, at: performance.now() })
  if (points.length > 18) points.shift()
  if (!trailFrame) trailFrame = requestAnimationFrame(drawTrail)
}

let active = 0
function showStep(index) {
  if (index === active) return
  active = index
  steps.forEach((button, i) => {
    button.setAttribute('aria-pressed', String(i === index))
    document.getElementById(button.getAttribute('aria-controls')).hidden = i !== index
  })
  $('.scene').style.setProperty('--rotation', index * 125 + 'deg')
}

let heroHeight = 0
let travel = 0
let demoTop = 0
let lastHeroProgress = -1
let lastStoryProgress = -1
let scheduled = false

function render() {
  scheduled = false
  const progress = clamp(scrollY / heroHeight)
  if (progress !== lastHeroProgress) {
    header.classList.toggle('compact', progress > (motion.matches ? .84 : .6))
    // Keep controls under the wipe out of the tab order.
    $('.preview').inert = progress > (motion.matches ? .93 : .25)
    $('.intro').inert = progress > (motion.matches ? .45 : .4)
    const amount = motion.matches ? 0 : progress
    hero.style.setProperty('--shift', -amount * heroHeight * .15 + 'px')
    hero.style.setProperty('--copy-opacity', 1 - clamp((amount - .04) / .42))
    // Ease the initial sweep into ordinary scrolling at the section's speed.
    const remaining = motion.matches ? 0 : 1 - clamp(progress / .38)
    dissolve.style.transform = `translateY(${(lead + edgeHeight) * remaining ** 2}px)`
    lastHeroProgress = progress
  }
  if (travel > 0) {
    const fraction = clamp((scrollY - demoTop) / travel)
    if (fraction !== lastStoryProgress) {
      showStep(Math.min(steps.length - 1, Math.floor(fraction * steps.length)))
      stage.style.setProperty('--progress', fraction)
      lastStoryProgress = fraction
    }
  }
}

function measure() {
  heroHeight = hero.offsetHeight
  const height = motion.matches ? 98 : 182
  lead = motion.matches ? 0 : Math.round(heroHeight * .265 - height / 2)
  dissolve.style.height = lead + 'px'
  if (trail.width !== hero.clientWidth || trail.height !== heroHeight || height !== edgeHeight) {
    trail.width = hero.clientWidth
    trail.height = heroHeight
    edgeHeight = height
    paintEdge(hero.clientWidth)
  }
  // A short viewport must never trap the lower controls off screen.
  demo.classList.remove('static')
  if (motion.matches || stage.scrollHeight > innerHeight + 1) demo.classList.add('static')
  demoTop = demo.getBoundingClientRect().top + scrollY
  travel = Math.max(0, demo.offsetHeight - stage.offsetHeight)
  lastHeroProgress = lastStoryProgress = -1
  render()
}

function goToStep(index) {
  if (!travel) {
    showStep(index)
    if (stage.offsetHeight > innerHeight) {
      $('.scene').scrollIntoView({ block: 'center', behavior: 'instant' })
    } else {
      demo.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
    return
  }
  // Land in the middle of the requested step, away from a transition.
  window.scrollTo({ top: demoTop + travel * (index + .5) / steps.length, behavior: 'instant' })
  render()
}
steps.forEach((button, index) => {
  button.onclick = () => goToStep(index)
})
document.querySelectorAll('[data-next]').forEach((button, index) => {
  button.onclick = () => {
    goToStep(index + 1)
    steps[index + 1].focus({ preventScroll: true })
  }
})

window.addEventListener('scroll', () => {
  if (!scheduled) requestAnimationFrame(render)
  scheduled = true
}, { passive: true })
window.addEventListener('resize', measure)
window.addEventListener('pageshow', measure)
// Opening a card can change the height of the copy above the sticky section.
new ResizeObserver(() => {
  demoTop = demo.getBoundingClientRect().top + scrollY
  render()
}).observe($('#features'))
motion.addEventListener('change', measure)
document.fonts.ready.then(measure)
measure()

if (!motion.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entry.target.animate([
        { opacity: 0, transform: 'translateY(30px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 650, easing: 'cubic-bezier(.22,.75,.23,1)' })
      reveal.unobserve(entry.target)
    }
  }, { threshold: .09 })
  document.querySelectorAll('#features h2, .cards, .story, #faq .wrap, .outro h2, .foot-mark .foot-width').forEach(el => reveal.observe(el))
}
