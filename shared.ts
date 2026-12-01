export const categories = [
  { key: 'mug', name: 'ماگ', english: 'Mugs' },
  { key: 'shot', name: 'شات', english: 'Espresso cups' },
  { key: 'set', name: 'ست لیوان و زیرلیوانی', english: 'Cup & coaster' },
  { key: 'gift', name: 'پک هدیه', english: 'Gift sets' },
  { key: 'clock', name: 'ساعت', english: 'Clocks' },
  { key: 'wall-art', name: 'دیوارکوب', english: 'Wall art' },
  { key: 'ashtray', name: 'زیرسیگاری', english: 'Ashtrays' }
] as const
export type Product = { id: number; slug: string; name: string; category: string; description: string; price: number; stock: number; image: string; gallery: string; featured: number; active: number; created_at: string }
export type Order = { id: number; code: string; customer_name: string; mobile: string; city: string; address: string; postal_code: string; total: number; payment_status: string; fulfillment_status: string; authority: string | null; ref_id: string | null; items: string; created_at: string }
export const formatPrice = (price: number) => new Intl.NumberFormat('fa-IR').format(price)
/** Zero means the piece is priced on request. Never present that as free. */
export const priceLabel = (price: number) => price > 0 ? `${formatPrice(price)} تومان` : 'استعلام قیمت'
export const linePrice = (price: number, quantity = 1) => price > 0 ? `${formatPrice(price * quantity)} تومان` : 'استعلام قیمت'
export const categoryName = (key: string) => categories.find(c => c.key === key)?.name || key

/** Fixed architectural slots. Admin chooses which real product stands in each one. */
export const galleryZones = [
  { key: 'entrance', name: 'ورودی طاقی', range: '۰ تا ۱۵٪' },
  { key: 'wall', name: 'دیوار سرامیک', range: '۱۵ تا ۳۰٪' },
  { key: 'center', name: 'میز میانی', range: '۳۰ تا ۴۵٪' },
  { key: 'mugs', name: 'طاق‌های ماگ', range: '۴۵ تا ۶۰٪' },
  { key: 'detail', name: 'جزئیات', range: '۶۰ تا ۸۰٪' },
  { key: 'finale', name: 'نمای پایانی', range: '۸۰ تا ۱۰۰٪' }
] as const

export const gallerySlots = [
  { slot: 'entrance-table', zone: 'entrance', title: 'میز سنگی مینیمال', detail: 'قطعه‌ی اصلی روی میز سنگی ورودی', slug: 'cup-coaster-blush' },
  { slot: 'entrance-side', zone: 'entrance', title: 'میز کوچک کنار ورودی', detail: 'جایگاه دوم میز ورودی؛ در چیدمان اولیه خالی است', slug: '' },
  { slot: 'wall-sun', zone: 'wall', title: 'بشقاب دیواری، ابتدای دیوار', detail: 'بشقاب گرد با اندازه‌ی بزرگ', slug: 'wall-sunflower' },
  { slot: 'wall-bloom', zone: 'wall', title: 'بشقاب دیواری، پایین', detail: 'بشقاب کوچک‌تر و پایین‌تر', slug: 'wall-blue-bloom' },
  { slot: 'wall-niche', zone: 'wall', title: 'طاقچه‌ی کوچک روشن', detail: 'قطعه‌ی کوچک در طاقچه‌ی نورانی', slug: 'clock-butterfly' },
  { slot: 'wall-bird', zone: 'wall', title: 'طاقچه‌ی قوسی پرنده', detail: 'قاب یا طاقچه‌ی قوسی دیوار اصلی', slug: 'wall-bird' },
  { slot: 'wall-rose', zone: 'wall', title: 'بشقاب دیواری، بالا', detail: 'بشقاب گرد در ادامه‌ی دیوار', slug: 'wall-rose' },
  { slot: 'wall-crow', zone: 'wall', title: 'بشقاب دیواری، انتها', detail: 'بشقاب گرد در انتهای دیوار', slug: 'wall-crow' },
  { slot: 'center-riser', zone: 'center', title: 'سکوی کوتاه میز میانی', detail: 'ست شات روی سکوی سنگی کوتاه', slug: 'shot-trio-ridged' },
  { slot: 'center-side', zone: 'center', title: 'روی میز میانی', detail: 'ست شات کنار سکوی کوتاه', slug: 'shot-pair-clay-green' },
  { slot: 'mug-shelf', zone: 'mugs', title: 'قفسه‌ی چوبی داخل طاق', detail: 'قفسه‌ی افقی با نور خطی', slug: 'shot-pair-sage-blue' },
  { slot: 'mug-niche', zone: 'mugs', title: 'طاقچه‌ی چوبی روشن', detail: 'حفره‌ی چوبی با نور گرم', slug: 'mug-marble' },
  { slot: 'mug-shelf-2', zone: 'mugs', title: 'قفسه‌ی ماگ‌ها', detail: 'قفسه‌ی ماگ داخل طاق چوبی', slug: 'mug-sage-cream' },
  { slot: 'detail-hero', zone: 'detail', title: 'ویترین جزئیات', detail: 'نور متمرکز و پس‌زمینه‌ی ساده', slug: 'shot-petroglyph' },
  { slot: 'detail-small', zone: 'detail', title: 'ویترین قطعه‌های کوچک', detail: 'قطعه‌ی تزئینی کوچک کنار ویترین', slug: 'ashtray-bloom' },
  { slot: 'final-hero', zone: 'finale', title: 'میز سنگی پایانی', detail: 'قطعه‌ی اصلی مجموعه‌ی پایانی', slug: 'shot-tray-set' },
  { slot: 'final-side', zone: 'finale', title: 'مجموعه‌ی میز پایانی', detail: 'قطعه‌ی همراه روی میز بلند', slug: 'gift-floral-set' }
] as const

export type GalleryProduct = { id: number; slug: string; name: string; image: string; price: number; category: string; active: number }
export type GalleryPlacement = {
  slot: string
  zone: string
  zoneName: string
  title: string
  detail: string
  product: GalleryProduct | null
}
