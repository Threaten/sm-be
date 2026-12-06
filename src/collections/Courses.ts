import type { CollectionConfig } from 'payload'

import { can, collectionAccess } from '@/access'
import { accentField } from '@/fields/accent'
import { slugField } from '@/fields/slug'
import { seoField } from '@/globals/shared'
import { auditCollection } from '@/hooks/audit'

export const Courses: CollectionConfig = {
  slug: 'courses',
  access: {
    ...collectionAccess('courses'),
    // Signed-in users with Courses → Read see drafts too; guests see published courses only.
    // Courses saved before drafts existed have no _status and count as published.
    read: async ({ req }) => {
      if (!(await can(req, 'courses', 'read'))) return false
      return req.user ? true : { or: [{ _status: { equals: 'published' } }, { _status: { exists: false } }] }
    },
  },
  admin: {
    defaultColumns: ['title', 'level', 'duration', 'price', '_status'],
    description:
      'Shown on the website in this order. Course numbers are added automatically. Save as draft until the course details are confirmed.',
    group: 'Academy',
    useAsTitle: 'title',
  },
  hooks: auditCollection('courses', 'title'),
  orderable: true,
  versions: { drafts: true, maxPerDoc: 20 },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField('title'),
    { ...accentField(), admin: { position: 'sidebar', description: 'Block colour for this course.' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Overview',
          fields: [
            {
              name: 'level',
              type: 'text',
              required: true,
              admin: { description: 'Who the course is for.' },
            },
            {
              name: 'summary',
              type: 'textarea',
              required: true,
              admin: { description: 'One or two sentences at the top of the course page and in search results.' },
            },
            {
              name: 'description',
              type: 'textarea',
              admin: {
                description:
                  'Optional. The longer introduction in the "About this course" section. Each line is a paragraph; lines starting with "-" become bullet points.',
                rows: 8,
              },
            },
            { name: 'image', type: 'upload', relationTo: 'media', required: true },
            { name: 'imageCaption', type: 'text', required: true },
          ],
        },
        {
          label: 'Schedule & tuition',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'duration', type: 'text', required: true },
                { name: 'classSize', type: 'text', required: true },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'nextIntake', type: 'text', required: true },
                { name: 'location', type: 'text', required: true },
              ],
            },
            {
              name: 'schedule',
              type: 'textarea',
              required: true,
              admin: { description: 'One line per row.' },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'price',
                  label: 'Regular price',
                  type: 'text',
                  required: true,
                  admin: { description: 'For example 8000000, or "Liên hệ".' },
                },
                {
                  name: 'promotionPrice',
                  label: 'Promotion price',
                  type: 'text',
                  admin: { description: 'Optional. When set, the regular price is crossed out.' },
                },
              ],
            },
            {
              name: 'promotionEndsAt',
              label: 'Promotion ends at',
              type: 'date',
              admin: {
                description:
                  'Optional, with a promotion price. The course page counts down to this moment; afterwards the website shows the regular price again. Leave empty for a promotion with no end date.',
                date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm', timeIntervals: 30 },
                condition: (_, siblingData) => Boolean(siblingData?.promotionPrice),
              },
            },
          ],
        },
        {
          label: 'Course details',
          description:
            'What happens on each day, in order: "Ngày 1: Kiến thức cơ bản về ABC", "Ngày 2: ..." and so on. Leave empty to hide the section.',
          fields: [
            {
              name: 'details',
              label: 'Details',
              type: 'array',
              labels: { singular: 'Day', plural: 'Days' },
              admin: { initCollapsed: true },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      admin: {
                        description: 'Optional. Leave empty to number the rows automatically ("Ngày 1", "Ngày 2"...), or write your own, e.g. "Ngày 3–4".',
                        width: '40%',
                      },
                    },
                    {
                      name: 'value',
                      type: 'textarea',
                      required: true,
                      admin: {
                        description:
                          'What is covered that day, e.g. "Kiến thức cơ bản về ABC". Each line is a paragraph; lines starting with "-" become bullet points.',
                        width: '60%',
                      },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "What you'll earn",
          description:
            'What students walk away with: skills, certificates, career opportunities. Leave empty to hide the section.',
          fields: [
            {
              name: 'outcomes',
              label: 'Outcomes',
              type: 'array',
              labels: { singular: 'Outcome', plural: 'Outcomes' },
              admin: { initCollapsed: true },
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                  admin: { description: 'For example "Chứng nhận hoàn thành khóa học".' },
                },
                {
                  name: 'description',
                  type: 'textarea',
                  admin: { description: 'Optional detail. Lines starting with "-" become bullet points.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Syllabus',
          fields: [
            {
              name: 'syllabus',
              label: 'Stages',
              type: 'array',
              minRows: 1,
              labels: { singular: 'Stage', plural: 'Stages' },
              admin: {
                initCollapsed: true,
                description:
                  'Each stage is a block of lessons, e.g. "Giai đoạn 1 – Khám phá nghề & Xây dựng nền tảng" with "Buổi 1" to "Buổi 5" under it. A course without stages uses one stage and leaves its label and title empty.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'label',
                      type: 'text',
                      admin: { width: '35%', description: 'Optional. Small tag above the title, e.g. "Giai đoạn 1".' },
                    },
                    {
                      name: 'title',
                      type: 'text',
                      admin: { width: '65%', description: 'Optional. e.g. "Khám phá nghề & Xây dựng nền tảng".' },
                    },
                  ],
                },
                {
                  name: 'lessons',
                  type: 'array',
                  minRows: 1,
                  required: true,
                  labels: { singular: 'Lesson', plural: 'Lessons' },
                  fields: [
                    {
                      type: 'row',
                      fields: [
                        {
                          name: 'label',
                          type: 'text',
                          admin: {
                            width: '35%',
                            description: 'Optional, e.g. "Buổi 1". Empty shows the number 01, 02, 03…',
                          },
                        },
                        { name: 'title', type: 'text', required: true, admin: { width: '65%' } },
                      ],
                    },
                    {
                      name: 'description',
                      type: 'textarea',
                      admin: { description: 'Optional. When set, the lesson opens to show it.' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Class photos & videos',
          description:
            'Moments from real classes, shown as a gallery on the course page. Leave empty to hide the section.',
          fields: [
            {
              name: 'classMedia',
              label: 'Photos & videos',
              type: 'array',
              labels: { singular: 'Photo or video', plural: 'Photos & videos' },
              admin: { initCollapsed: true },
              fields: [
                {
                  name: 'file',
                  label: 'Photo or video',
                  type: 'upload',
                  relationTo: ['media', 'videos'],
                  required: true,
                  admin: {
                    description: 'Pick an image from Media or a clip from Videos (MP4 plays everywhere).',
                  },
                },
                {
                  name: 'caption',
                  type: 'text',
                  admin: { description: 'Optional line under the photo or video.' },
                },
              ],
            },
          ],
        },
        { label: 'SEO', fields: [seoField] },
      ],
    },
  ],
}
