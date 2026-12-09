import { createError, defineEventHandler, getRouterParam } from 'h3'
import { getReportBySlug } from '~/server/utils/reports'

export default defineEventHandler((event) => {
  const slug = getRouterParam(event, 'slug')
  const report = slug ? getReportBySlug(slug) : null
  if (!report) {
    throw createError({ statusCode: 404, statusMessage: 'Research report not found' })
  }
  return report
})
