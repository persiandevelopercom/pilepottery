import { assertSameOrigin, requireAdmin } from '../../utils/auth'
import { saveGalleryPlacements } from '../../utils/db'

export default defineEventHandler(async event => {
  requireAdmin(event)
  assertSameOrigin(event)
  const body = await readBody(event)
  const slots = body?.slots
  if (!Array.isArray(slots)) throw createError({ statusCode: 400, statusMessage: 'چیدمان گالری معتبر نیست.' })
  const parsed = slots.map(row => {
    const slot = String(row?.slot || '')
    const raw = row?.productId
    const productId = raw == null || raw === '' ? null : Number(raw)
    if (productId != null && !Number.isSafeInteger(productId)) throw createError({ statusCode: 400, statusMessage: 'محصول انتخاب‌شده معتبر نیست.' })
    return { slot, productId }
  })
  return saveGalleryPlacements(parsed)
})
