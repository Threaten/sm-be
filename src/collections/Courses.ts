import type { CollectionConfig } from 'payload'

import { collectionAccess } from '@/access'
import { accentField } from '@/fields/accent'
import { slugField } from '@/fields/slug'
import { seoField } from '@/globals/shared'
import { auditCollection } from '@/hooks/audit'

export const Courses: CollectionConfig = {
  slug: 'courses',
  access: collectionAccess('courses'),
  admin: {
    defaultColumns: ['title', 'level', 'duration', 'price'],
    description: 'Shown on the website in this order. Course numbers are added automatically.',
    group: 'Academy',
    useAsTitle: 'title',
  },
  hooks: auditCollection('courses', 'title'),
  orderable: true,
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
              type: 'array',
              minRows: 1,
              admin: {
                initCollapsed: true,
                description:
                  'To split lessons into sections (e.g. "Phần 1: Basic" for Day 1 to Day 4, "Phần 2" from Day 5), fill "Starts section" on the first lesson of each section.',
              },
              fields: [
                {
                  name: 'section',
                  label: 'Starts section',
                  type: 'text',
                  admin: {
                    description:
                      'Optional. A section title, e.g. "Phần 1: Basic". This lesson and the ones after it belong to that section until the next lesson with a section title.',
                  },
                },
                {
                  name: 'label',
                  type: 'text',
                  admin: {
                    description:
                      'Optional. Shown above the title instead of the number, e.g. "Buổi 1", "Buổi 2–3" or "Day 1". Empty shows 01, 02, 03…',
                  },
                },
                { name: 'title', type: 'text', required: true },
                {
                  name: 'description',
                  type: 'textarea',
                  admin: { description: 'Optional. When set, the lesson opens to show it.' },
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
