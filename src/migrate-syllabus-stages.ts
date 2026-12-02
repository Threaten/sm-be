/**
 * Moves each course's flat syllabus (lessons, some starting a "section") into
 * stages: { label, title, lessons: [{ label, title, description }] }.
 *
 *   npm run migrate:stages
 *
 * Back up the courses collection first. Idempotent: courses already in stages are skipped.
 * A section "Giai đoạn 1: Khám phá nghề" becomes label "Giai đoạn 1", title "Khám phá nghề".
 */
import { getPayload } from 'payload'
import config from '@payload-config'
import { Types } from 'mongoose'

type Doc = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const newId = () => new Types.ObjectId().toHexString()

function splitSection(section: string) {
  const at = section.indexOf(':')
  if (at < 0) return { label: section, title: null }
  return { label: section.slice(0, at).trim() || null, title: section.slice(at + 1).trim() || null }
}

async function migrate() {
  const payload = await getPayload({ config })
  const courses = payload.db.connection.db!.collection('courses')
  const log = (message: string) => payload.logger.info(`[migrate:stages] ${message}`)

  for (const course of await courses.find().toArray()) {
    const rows: Doc[] = Array.isArray(course.syllabus) ? course.syllabus : []
    if (!rows.length || rows.every((row) => Array.isArray(row.lessons))) {
      log(`${course.slug}: already in stages, skipped`)
      continue
    }
    const stages: Doc[] = []
    for (const row of rows) {
      const section = typeof row.section === 'string' ? row.section.trim() : ''
      if (section || !stages.length) {
        stages.push({ id: newId(), ...(section ? splitSection(section) : {}), lessons: [] })
      }
      stages[stages.length - 1].lessons.push({
        id: row.id ?? newId(),
        ...(row.label ? { label: row.label } : {}),
        title: row.title,
        ...(row.description ? { description: row.description } : {}),
      })
    }
    await courses.updateOne({ _id: course._id }, { $set: { syllabus: stages } })
    log(`${course.slug}: ${rows.length} lessons → ${stages.length} stage(s)`)
  }
  process.exit(0)
}

await migrate()
