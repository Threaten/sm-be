import fs from 'fs/promises'
import path from 'path'

import type { UploadConfig } from 'payload'

type Handler = NonNullable<UploadConfig['handlers']>[number]

const notFound = async (dir: string, filename: string): Promise<Response | undefined> => {
  const file = path.resolve(dir, filename)
  if (!file.startsWith(dir + path.sep)) return undefined
  try {
    await fs.stat(file)
    return undefined
  } catch {
    return Response.json({ errors: [{ message: 'Not Found' }] }, { status: 404 })
  }
}

/**
 * Upload handler: answers 404 when the requested file is not on disk.
 * Payload itself answers 500 for a missing file, which search engines report as a server error.
 * Resolves to nothing when the file exists, so Payload serves it as usual.
 */
export const missingFileNotFound =
  (staticDir: string): Handler =>
  (_req, { params }) =>
    // Payload's type allows Promise<Response> or Promise<void>; it checks `instanceof Response` at run time.
    notFound(path.resolve(staticDir), params.filename) as Promise<Response>
