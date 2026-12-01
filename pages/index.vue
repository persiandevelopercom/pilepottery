<script setup lang="ts">
import type { GalleryPlacement } from '../shared'

const { data: gallery } = await useFetch<GalleryPlacement[]>('/api/gallery')
const cards = computed(() => {
  const seen = new Set<string>()
  return (gallery.value || []).flatMap(slot => {
    if (!slot.product || seen.has(slot.product.slug)) return []
    seen.add(slot.product.slug)
    return [slot.product]
  })
})

const gl = ref<HTMLCanvasElement | null>(null)
const cta = ref<HTMLElement | null>(null)
const bar = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
const zoneLabel = ref('ورودی')
const progress = ref(0)
const focus = ref<{ slug: string; name: string; active: boolean } | null>(null)
const walkQuery = '(prefers-reduced-motion: no-preference)'
let stopWalk: (() => void) | undefined
let generation = 0

async function syncWalk(tries = 0) {
  const on = window.matchMedia(walkQuery).matches
  if (!on) {
    generation += 1
    stopWalk?.()
    stopWalk = undefined
    return
  }
  if (!gl.value || !track.value) {
    if (tries < 12) requestAnimationFrame(() => syncWalk(tries + 1))
    return
  }
  if (stopWalk) return
  const token = ++generation
  const { mountGallery } = await import('../utils/gallery.js')
  if (token !== generation || !gl.value || !track.value) return
  const placements = (gallery.value || []).map(slot => ({
    slot: slot.slot,
    slug: slot.product?.slug || '',
    name: slot.product?.name || '',
    image: slot.product?.image || '',
    active: !!slot.product?.active
  }))
  stopWalk = await mountGallery({
    canvas: gl.value,
    cta: cta.value,
    bar: bar.value,
    track: track.value,
    placements,
    onOpen: (slug: string) => navigateTo('/products/' + slug),
    onFrame: (frame: { p: number; zone: string; focus: string; past: boolean }) => {
      progress.value = frame.p
      if (zoneLabel.value !== frame.zone) zoneLabel.value = frame.zone
      const slot = (gallery.value || []).find(item => item.slot === frame.focus)
      const next = !frame.past && slot?.product ? { slug: slot.product.slug, name: slot.product.name, active: !!slot.product.active } : null
      if (focus.value?.slug !== next?.slug) focus.value = next
    }
  })
}

let media: MediaQueryList | undefined
function onMotionChange() { syncWalk() }

onMounted(() => {
  media = window.matchMedia(walkQuery)
  media.addEventListener('change', onMotionChange)
  syncWalk()
})

onBeforeUnmount(() => {
  generation += 1
  media?.removeEventListener('change', onMotionChange)
  stopWalk?.()
  stopWalk = undefined
})

useSeoMeta({
  title: 'پیله پاتری | گالری',
  description: 'گالری پیله پاتری؛ هر قطعه یک قصه و هر قصه برای شماست.'
})
</script>

<template>
  <div class="home">
    <section class="walk" aria-label="گالری">
      <ClientOnly>
        <canvas ref="gl" class="gl" />
      </ClientOnly>
      <div class="vignette" aria-hidden="true" />
      <header ref="bar" class="walk-bar">
        <div class="walk-brand">پیله پاتری</div>
        <nav class="walk-nav" aria-label="منوی گالری">
          <NuxtLink to="/" class="on">گالری</NuxtLink>
          <NuxtLink to="/products">فروشگاه</NuxtLink>
          <NuxtLink to="/#story">درباره‌ی ما</NuxtLink>
          <NuxtLink to="/#contact">ارتباط</NuxtLink>
        </nav>
        <div class="walk-lang" dir="ltr">FA</div>
      </header>
      <div class="zone-label" aria-live="polite">
        <span>{{ zoneLabel }}</span>
        <i :style="{ transform: 'scaleX(' + progress + ')' }" />
      </div>
      <NuxtLink v-if="focus" class="focus-card" :to="focus.active ? '/products/' + focus.slug : '/products'">
        <span>{{ focus.name }}</span>
        <small>{{ focus.active ? 'مشاهده‌ی اثر' : 'فروشگاه' }}</small>
      </NuxtLink>
      <div ref="cta" class="walk-cta">
        <h2>هر قطعه، روایتی از خاک</h2>
        <p>پایان بازدید</p>
        <NuxtLink to="/products">مشاهده‌ی همه‌ی آثار</NuxtLink>
      </div>
      <div ref="track" class="walk-track" />
    </section>

    <section class="fallback" aria-label="آثار پیله پاتری">
      <img class="fallback-logo" src="/gallery/img/logo.png" alt="نشان پیله پاتری" />
      <p class="fallback-slogan">هر قطعه یک قصه و هر قصه برای شماست</p>
      <p class="fallback-slogan">نبوغ در سادگی‌ست</p>
      <div class="fallback-grid">
        <NuxtLink v-for="card in cards" :key="card.slug" :to="'/products/' + card.slug" class="fallback-card">
          <img v-if="card.image" :src="card.image" :alt="card.name" />
          <span>{{ card.name }}</span>
        </NuxtLink>
      </div>
      <NuxtLink to="/products" class="fallback-cta">مشاهده‌ی همه‌ی آثار</NuxtLink>
    </section>
  </div>
</template>

<style scoped>
.home { background: #e8e4de; color: #2f3a45; font-family: Farhang, Vazirmatn, sans-serif; }
.walk { display: none; }
.gl { position: fixed; inset: 0; width: 100vw; height: 100vh; display: block; z-index: 0; touch-action: pan-y; }
.vignette { position: fixed; inset: 0; z-index: 1; pointer-events: none; background: radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(40, 36, 32, .18) 100%); }
.walk-bar { position: fixed; top: 0; left: 0; right: 0; z-index: 2; height: 64px; display: flex; align-items: center; justify-content: space-between; padding: 0 48px; }
.walk-bar::after { content: ""; position: absolute; left: 48px; right: 48px; bottom: 0; height: 1px; background: rgba(47, 58, 69, .25); }
.walk-brand { font-weight: 500; font-size: 24px; }
.walk-nav { display: flex; gap: 44px; font-weight: 300; font-size: 15px; }
.walk-nav .on { color: #a88a6a; }
.walk-lang { font-weight: 300; font-size: 13px; }
.walk-cta { position: fixed; left: 24%; top: 52%; z-index: 2; transform: translate(-50%, -50%); text-align: center; opacity: 0; pointer-events: none; color: #2f3a45; }
.walk-cta h2 { font-weight: 300; font-size: 40px; margin: 0 0 10px; }
.walk-cta p { font-size: 16px; color: #70543a; margin: 0 0 28px; }
.walk-cta a { display: inline-block; padding: 14px 38px; border: 1px solid #be9c68; color: #5d4428; background: rgba(244, 240, 233, .55); font-size: 18px; }
.walk-track { height: 1000vh; }
.zone-label { position: fixed; right: 28px; bottom: 26px; z-index: 2; min-width: 148px; color: #5c4a38; pointer-events: none; }
.zone-label span { display: block; font-weight: 400; font-size: 15px; letter-spacing: 0; }
.zone-label i { display: block; height: 1px; margin-top: 8px; background: #be9c68; transform-origin: right center; }
.focus-card { position: fixed; left: 28px; bottom: 26px; z-index: 2; display: flex; flex-direction: column; gap: 4px; max-width: min(320px, 70vw); padding: 12px 16px; background: rgba(246, 239, 228, .82); color: #3c3128; border: 1px solid rgba(190, 156, 104, .45); backdrop-filter: blur(8px); }
.focus-card span { font-size: 15px; }
.focus-card small { color: #8a6844; font-size: 12px; }
.fallback { display: block; background: #f2ede6; color: #2f3a45; padding: 48px 22px 72px; text-align: center; }
.fallback-logo { width: 92px; height: auto; margin: 12px auto 28px; }
.fallback-slogan { font-weight: 300; font-size: clamp(28px, 6vw, 40px); line-height: 1.7; margin: 0 auto 8px; max-width: 16em; }
.fallback-slogan + .fallback-slogan { margin-bottom: 36px; }
.fallback-slogan::after { content: ""; display: block; width: 72px; height: 2px; margin: 14px auto 0; background: #a88a6a; }
.fallback-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 12px; text-align: right; }
.fallback-card { color: inherit; }
.fallback-card img { width: 100%; aspect-ratio: 1; object-fit: cover; background: #e6e4e0; }
.fallback-card span { display: block; margin-top: 8px; font-size: 14px; font-weight: 400; }
.fallback-cta { display: inline-block; margin-top: 36px; padding: 14px 28px; border: 1px solid #a88a6a; color: #5d4428; font-size: 16px; }
@media (prefers-reduced-motion: no-preference) {
  .walk { display: block; }
  .fallback { display: none; }
}
@media (max-width: 800px), (orientation: portrait) {
  .walk-bar { padding: 0 16px; height: 56px; }
  .walk-nav { display: none; }
  .walk-brand { font-size: 20px; }
  .walk-cta { left: 50%; width: min(90vw, 360px); }
  .walk-cta h2 { font-size: 28px; }
  .walk-track { height: 780vh; }
  .zone-label { left: 16px; right: 16px; top: 64px; bottom: auto; }
  .zone-label span { font-size: 18px; }
  .focus-card { left: 12px; right: 12px; bottom: 12px; max-width: none; padding: 14px 16px; }
  .focus-card span { font-size: 17px; }
  .focus-card small { font-size: 13px; }
}
@media (min-width: 700px) {
  .fallback-grid { grid-template-columns: repeat(3, 1fr); gap: 28px 18px; }
}
</style>
