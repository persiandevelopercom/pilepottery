<script setup lang="ts">
import { Images, Save } from 'lucide-vue-next'
import { galleryZones, categoryName, type GalleryPlacement, type Product } from '../../shared'

definePageMeta({ layout: 'admin' })

const { data: placements, refresh } = await useFetch<GalleryPlacement[]>('/api/admin/gallery', { headers: adminHeaders() })
const { data: products } = await useFetch<Product[]>('/api/admin/products', { headers: adminHeaders() })

const form = reactive<Record<string, string>>({})
const saving = ref(false)
const error = ref('')
const saved = ref(false)

function syncForm() {
  for (const slot of placements.value || []) form[slot.slot] = slot.product ? String(slot.product.id) : ''
}
syncForm()
watch(placements, syncForm)

const chosen = (slot: string) => (products.value || []).find(product => String(product.id) === form[slot])
const slotsIn = (zone: string) => (placements.value || []).filter(slot => slot.zone === zone)

async function save() {
  saving.value = true
  error.value = ''
  saved.value = false
  try {
    await $fetch('/api/admin/gallery', {
      method: 'PUT',
      headers: adminHeaders(),
      body: {
        slots: (placements.value || []).map(slot => ({
          slot: slot.slot,
          productId: form[slot.slot] ? Number(form[slot.slot]) : null
        }))
      }
    })
    await refresh()
    saved.value = true
  } catch (e: any) {
    error.value = e?.data?.statusMessage || 'ذخیره‌ی چیدمان انجام نشد.'
  } finally {
    saving.value = false
  }
}

useSeoMeta({ title: 'چیدمان گالری | پیله پاتری', robots: 'noindex' })
</script>

<template>
  <div class="admin-heading">
    <div>
      <h1 class="admin-title">چیدمان گالری</h1>
      <p class="admin-desc">هر جایگاه معماری یک محصول واقعی را نشان می‌دهد. بعد از ذخیره، گالری صفحه‌ی اصلی همان تصویر و نام را بدون تغییر کد نمایش می‌دهد.</p>
    </div>
    <button class="admin-primary" :disabled="saving" @click="save"><Save :size="16" /> {{ saving ? 'در حال ذخیره...' : 'ذخیره‌ی چیدمان' }}</button>
  </div>
  <p v-if="error" class="error-msg admin-error">{{ error }}</p>
  <p v-if="saved" class="success-msg admin-error">چیدمان ذخیره شد. با تازه‌سازی صفحه‌ی اصلی، گالری به‌روز می‌شود.</p>
  <section v-for="zone in galleryZones" :key="zone.key" class="zone">
    <header class="zone-head">
      <h2><Images :size="16" /> {{ zone.name }}</h2>
      <span>پیمایش {{ zone.range }}</span>
    </header>
    <div class="slot-grid">
      <article v-for="slot in slotsIn(zone.key)" :key="slot.slot" class="slot">
        <div class="slot-photo">
          <img v-if="chosen(slot.slot)" :src="chosen(slot.slot)!.image" :alt="chosen(slot.slot)!.name" />
          <span v-else>خالی</span>
        </div>
        <div class="slot-copy">
          <strong>{{ slot.title }}</strong>
          <p>{{ slot.detail }}</p>
          <label>
            محصول این جایگاه
            <select v-model="form[slot.slot]">
              <option value="">— خالی —</option>
              <option v-for="product in products || []" :key="product.id" :value="String(product.id)">
                {{ product.name }} · {{ categoryName(product.category) }}{{ product.active ? '' : ' · غیرفعال' }}
              </option>
            </select>
          </label>
          <small v-if="chosen(slot.slot)">{{ chosen(slot.slot)!.active ? 'در فروشگاه فعال است' : 'در فروشگاه غیرفعال است؛ در گالری دیده می‌شود اما لینک محصول ندارد' }}</small>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.zone { margin-bottom: 22px; }
.zone-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; margin: 8px 0 12px; }
.zone-head h2 { display: flex; align-items: center; gap: 8px; font-size: 16px; font-weight: 600; margin: 0; }
.zone-head span { color: #8a9288; font-size: 12px; }
.slot-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.slot { display: grid; grid-template-columns: 92px 1fr; gap: 14px; background: #fff; border: 1px solid #e8e9e2; padding: 14px; }
.slot-photo { background: #f3eee6; min-height: 92px; display: grid; place-items: center; color: #9aa194; font-size: 12px; }
.slot-photo img { width: 92px; height: 92px; object-fit: cover; }
.slot-copy { min-width: 0; }
.slot-copy strong { display: block; font-size: 13px; font-weight: 600; }
.slot-copy p { margin: 4px 0 10px; color: #8a9288; font-size: 12px; line-height: 1.7; }
.slot-copy label { display: flex; flex-direction: column; gap: 6px; font-size: 11px; color: #5c675c; }
.slot-copy select { border: 1px solid #d8ded2; background: #fff; min-height: 40px; padding: 8px 10px; font-size: 12px; width: 100%; }
.slot-copy small { display: block; margin-top: 6px; color: #919c90; font-size: 11px; }
@media (max-width: 900px) { .slot-grid { grid-template-columns: 1fr; } }
</style>
