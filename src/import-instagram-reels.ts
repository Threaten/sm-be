/**
 * Adds the academy's Instagram reels to Library > Videos and places some of them on the website:
 * in a course's "Class photos & videos" and at the top of a news post (see
 * src/import/instagram-reels.json). Safe to run again: a file already in Videos is reused, and a
 * video already on a course or post is not added twice. Nothing is deleted or replaced.
 *
 *   REELS_DIR=/home/ubuntu/instagram-reels pnpm import:reels
 *   (add DRY_RUN=1 to only print what it would do)
 */
import fs from 'node:fs'
import path from 'node:path'

import config from '@payload-config'
import { Types } from 'mongoose'
import { getPayload } from 'payload'

import manifest from './import/instagram-reels.json'

type Doc = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
type Placement = { slug: string; caption: string }

const dir = process.env.REELS_DIR || path.join(process.env.HOME ?? '', 'instagram-reels')
const dryRun = Boolean(process.env.DRY_RUN)
const idOf = (value: unknown) =>
  value && typeof value === 'object' ? String((value as Doc).id ?? (value as Doc).value ?? '') : String(value ?? '')

async function run() {
  const payload = await getPayload({ config })
  const log = (message: string) => console.log(`[reels] ${message}`)

  const byFilename = async (filename: string) =>
    (await payload.find({ collection: 'videos', where: { filename: { equals: filename } }, limit: 1, depth: 0 }))
      .docs[0]

  // 1. Videos: upload each file once
  const courseAdds: Record<string, { id: string; caption: string }[]> = {}
  const articleAdds: Record<string, string> = {}
  const place = (id: string, courses?: Placement[], article?: string) => {
    for (const c of courses ?? []) (courseAdds[c.slug] ??= []).push({ id, caption: c.caption })
    if (article) articleAdds[article] = id
  }

  for (const item of manifest.existing as { filename: string; courses?: Placement[] }[]) {
    const doc = await byFilename(item.filename)
    if (doc) place(String(doc.id), item.courses)
    else log(`not in Videos, skipped: ${item.filename}`)
  }

  let uploaded = 0
  for (const reel of manifest.reels as { file: string; title: string; courses?: Placement[]; article?: string }[]) {
    const filePath = path.join(dir, reel.file)
    let doc = await byFilename(reel.file)
    if (!doc) {
      if (!fs.existsSync(filePath)) {
        log(`missing file, skipped: ${filePath}`)
        continue
      }
      if (dryRun) {
        log(`would upload ${reel.file}: ${reel.title}`)
        continue
      }
      doc = await payload.create({ collection: 'videos', data: { title: reel.title }, filePath })
      uploaded++
      log(`uploaded ${reel.file}`)
    }
    place(String(doc.id), reel.courses, reel.article)
  }

  // 2. Courses: append to "Class photos & videos"
  for (const [slug, adds] of Object.entries(courseAdds)) {
    const course = (await payload.find({ collection: 'courses', where: { slug: { equals: slug } }, limit: 1, depth: 0 }))
      .docs[0] as Doc | undefined
    if (!course) {
      log(`course not found: ${slug}`)
      continue
    }
    const current: Doc[] = course.classMedia ?? []
    const have = new Set(current.map((row) => idOf(row.file?.value ?? row.file)))
    const fresh = adds.filter((a) => !have.has(a.id))
    if (!fresh.length) continue
    const classMedia = [
      ...current.map((row) => ({ ...row, file: { relationTo: row.file.relationTo, value: idOf(row.file.value) } })),
      ...fresh.map((a) => ({ file: { relationTo: 'videos', value: a.id }, caption: a.caption })),
    ]
    if (dryRun) log(`would add ${fresh.length} video(s) to course ${slug}`)
    else {
      await payload.update({ collection: 'courses', id: course.id, data: { classMedia } as Doc })
      log(`course ${slug}: +${fresh.length} video(s)`)
    }
  }

  // 3. News posts: put the video at the top of the content
  for (const [slug, videoId] of Object.entries(articleAdds)) {
    const post = (await payload.find({ collection: 'news', where: { slug: { equals: slug } }, limit: 1, depth: 0 }))
      .docs[0] as Doc | undefined
    if (!post?.content?.root) {
      log(`post not found: ${slug}`)
      continue
    }
    const children: Doc[] = post.content.root.children ?? []
    if (children.some((n) => n.type === 'upload' && idOf(n.value) === videoId)) continue
    const node = {
      type: 'upload',
      version: 3,
      format: '',
      id: new Types.ObjectId().toString(),
      fields: null,
      relationTo: 'videos',
      value: videoId,
    }
    const content = { ...post.content, root: { ...post.content.root, children: [node, ...children] } }
    if (dryRun) log(`would add a video to the top of post ${slug}`)
    else {
      await payload.update({ collection: 'news', id: post.id, data: { content, _status: 'published' } as Doc })
      log(`post ${slug}: video added`)
    }
  }

  log(`done: ${uploaded} uploaded${dryRun ? ' (dry run)' : ''}`)
  process.exit(0)
}

// Awaited at the top level, like the other scripts: `payload run` exits once the module has loaded
try {
  await run()
} catch (error) {
  console.error(error)
  process.exit(1)
}
