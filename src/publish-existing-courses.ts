/**
 * Courses gained drafts on 2026-12-06. Courses saved before that have no _status and no saved
 * version, so the admin list (which reads versions) does not show them. This publishes each such
 * course once through Payload, which sets _status and saves its first version.
 *
 *   npm run publish:courses
 *
 * Idempotent: courses that already have a version are left alone.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

async function run() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'courses', limit: 0, depth: 0, pagination: false })
  let count = 0
  for (const course of docs) {
    const versions = await payload.findVersions({
      collection: 'courses',
      where: { parent: { equals: course.id } },
      limit: 1,
      depth: 0,
    })
    if (versions.totalDocs) continue
    await payload.update({ collection: 'courses', id: course.id, data: { _status: 'published' } })
    count++
  }
  payload.logger.info(`[publish:courses] ${count} course(s) published with a first version`)
  process.exit(0)
}

await run()
