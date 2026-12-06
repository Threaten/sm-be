import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'

import { collectionAccess } from '@/access'
import { auditCollection } from '@/hooks/audit'

/**
 * Requests from students about their own personal data, sent from the form on the privacy
 * policy page: see, correct or delete their details, or withdraw consent.
 */
const publicDefaults: CollectionBeforeValidateHook = ({ data, operation, req }) => {
  if (operation !== 'create' || req.user || !data) return data
  data.status = 'new'
  data.handlingNote = undefined
  return data
}

const audit = auditCollection('data-requests', 'name')

export const DataRequests: CollectionConfig = {
  slug: 'data-requests',
  labels: { singular: 'Data request', plural: 'Data requests' },
  // The privacy policy page posts here without signing in: Guest → Data requests → Create.
  access: collectionAccess('data-requests'),
  admin: {
    defaultColumns: ['name', 'phone', 'requestType', 'status', 'createdAt'],
    group: 'Leads',
    useAsTitle: 'name',
    description:
      'Students asking to see, correct or delete their personal data, or to withdraw consent. Answer each one promptly and note what was done.',
  },
  defaultSort: '-createdAt',
  hooks: { ...audit, beforeValidate: [publicDefaults] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: 120 },
        { name: 'phone', type: 'text', required: true, maxLength: 40 },
        { name: 'email', type: 'email' },
      ],
    },
    {
      name: 'requestType',
      label: 'Request',
      type: 'select',
      required: true,
      options: [
        { label: 'See my details', value: 'access' },
        { label: 'Correct my details', value: 'correct' },
        { label: 'Delete my details', value: 'delete' },
        { label: 'Withdraw my consent', value: 'withdraw' },
        { label: 'Something else', value: 'other' },
      ],
    },
    { name: 'details', type: 'textarea', maxLength: 2000 },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'In progress', value: 'in-progress' },
        { label: 'Done', value: 'done' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'handlingNote',
      label: 'What was done',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'For the team: what you changed or deleted, and when you told the student.' },
    },
  ],
  timestamps: true,
}
