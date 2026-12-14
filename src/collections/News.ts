import { FixedToolbarFeature, lexicalEditor, UploadFeature } from '@payloadcms/richtext-lexical'
import type { CollectionAfterChangeHook, CollectionConfig } from 'payload'

import { can, collectionAccess } from '@/access'
import { EmojiPasteFeature } from '@/components/admin/richText/EmojiPaste'
import { accentField } from '@/fields/accent'
import { pageLinkFeature } from '@/fields/pageLink'
import { textColorFeature } from '@/fields/textColors'
import { slugField } from '@/fields/slug'
import { seoField } from '@/globals/shared'
import { auditCollection } from '@/hooks/audit'

/** Editor tools the website knows how to render (see sm-fe/components/RichText.tsx). */
export const UNSUPPORTED_FEATURES = new Set([
  'align',
  'checklist',
  'indent',
  'inlineCode',
  'relationship',
  'subscript',
  'superscript',
])

const access = collectionAccess('news')
const audit = auditCollection('news', 'title')

/** Only one featured post: publishing a post marked featured unmarks every other post. */
const keepOneFeatured: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (!doc.featured || doc._status !== 'published' || req.context?.unfeaturing) return doc
  await req.payload.update({
    collection: 'news',
    where: { and: [{ featured: { equals: true } }, { id: { not_equals: doc.id } }] },
    data: { featured: false },
    draft: false,
    req,
    context: { unfeaturing: true },
  })
  return doc
}

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'News post', plural: 'News' },
  access: {
    ...access,
    // Signed-in users with News → Read see drafts too; guests with Read see published posts only.
    read: async ({ req }) => {
      if (!(await can(req, 'news', 'read'))) return false
      return req.user ? true : { _status: { equals: 'published' } }
    },
  },
  admin: {
    defaultColumns: ['title', 'publishedAt', 'featured', '_status'],
    description: 'Articles on the News page, newest first. Save as draft until a post is ready.',
    group: 'Academy',
    useAsTitle: 'title',
  },
  defaultSort: '-publishedAt',
  hooks: { ...audit, afterChange: [...audit.afterChange, keepOneFeatured] },
  versions: { drafts: true, maxPerDoc: 20 },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    {
      name: 'publishedAt',
      label: 'Publish date',
      type: 'date',
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' },
        description: 'Shown on the post and used to order the list.',
      },
    },
    { ...accentField(), admin: { position: 'sidebar', description: 'Block colour for this post.' } },
    {
      name: 'featured',
      label: 'Featured post',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Shown first and large on the News page, above newer posts. Only one post can be featured: publishing this one unmarks the others.',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'excerpt',
              type: 'textarea',
              required: true,
              maxLength: 300,
              admin: { description: 'One or two sentences for the news list and link previews.' },
            },
            { name: 'image', label: 'Cover image', type: 'upload', relationTo: 'media', required: true },
            { name: 'imageCaption', type: 'text', admin: { description: 'Optional tag on the cover photo.' } },
            {
              name: 'content',
              type: 'richText',
              required: true,
              editor: lexicalEditor({
                features: ({ defaultFeatures }) => [
                  ...defaultFeatures.filter(
                    (feature) =>
                      !UNSUPPORTED_FEATURES.has(feature.key) && feature.key !== 'upload' && feature.key !== 'link',
                  ),
                  // Images (Media) and videos (Videos); videos can carry a caption under the player.
                  UploadFeature({
                    enabledCollections: ['media', 'videos'],
                    collections: {
                      videos: {
                        fields: [
                          {
                            name: 'caption',
                            type: 'text',
                            admin: { description: 'Optional line under the video.' },
                          },
                        ],
                      },
                    },
                  }),
                  // Links: a page of the site, a course, service, instructor or post, or a typed address
                  pageLinkFeature({ enabledCollections: ['courses', 'services', 'staff', 'news'] }),
                  EmojiPasteFeature(),
                  // Text colour (owner 2026-12-14)
                  textColorFeature(),
                  // Always-visible toolbar above the editor (formatting, headings, lists, links, uploads),
                  // in addition to the toolbar that appears when text is selected.
                  FixedToolbarFeature(),
                ],
              }),
            },
          ],
        },
        { label: 'SEO', fields: [seoField] },
      ],
    },
  ],
}
