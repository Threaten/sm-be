import type { CollectionConfig } from 'payload'

import { collectionAccess } from '@/access'
import { consentField, recordConsent } from '@/fields/consent'
import { auditCollection } from '@/hooks/audit'

export const ContactSubmissions: CollectionConfig = {
  slug: 'contact-submissions',
  labels: { singular: 'Contact submission', plural: 'Contact submissions' },
  // The website form posts here without signing in, so it needs Guest → Contact submissions → Create.
  access: collectionAccess('contact-submissions'),
  admin: {
    defaultColumns: ['name', 'phone', 'courses', 'createdAt'],
    group: 'Leads',
    useAsTitle: 'name',
  },
  defaultSort: '-createdAt',
  hooks: { ...auditCollection('contact-submissions', 'name'), beforeValidate: [recordConsent] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'phone', type: 'text', required: true },
      ],
    },
    {
      name: 'courses',
      type: 'relationship',
      relationTo: 'courses',
      hasMany: true,
      required: true,
      minRows: 1,
    },
    { name: 'message', type: 'textarea', required: true },
    consentField,
  ],
  timestamps: true,
}
