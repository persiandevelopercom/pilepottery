import { requireAdmin } from '../../utils/auth'
import { galleryPlacements } from '../../utils/db'

export default defineEventHandler(event => {
  requireAdmin(event)
  return galleryPlacements()
})
