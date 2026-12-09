import { defineEventHandler } from 'h3'
import { loadAllReports } from '~/server/utils/reports'

export default defineEventHandler(() => {
  return loadAllReports().map(({ html, ...meta }) => meta)
})
