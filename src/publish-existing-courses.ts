/**
 * Courses gained drafts on 2026-12-06. Courses saved before that have no _status;
 * this marks them published so the admin shows them as published.
 *
 *   npm run publish:courses
 *
 * Idempotent: courses that already have a status are left alone.
 */
import { getPayload } from 'payload'
import config from '@payload-config'

async function run() {
  const payload = await getPayload({ config })
  const courses = payload.db.connection.db!.collection('courses')
  const result = await courses.updateMany({ _status: { $exists: false } }, { $set: { _status: 'published' } })
  payload.logger.info(`[publish:courses] ${result.modifiedCount} course(s) marked published`)
  process.exit(0)
}

await run()
