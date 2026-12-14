import { FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { Field } from 'payload'

import { UNSUPPORTED_FEATURES } from '@/collections/News'
import { EmojiPasteFeature } from '@/components/admin/richText/EmojiPaste'
import { pageLinkFeature } from '@/fields/pageLink'
import { textColorFeature } from '@/fields/textColors'

import { pageGlobal, pageIntroField, text } from './shared'

/** The same editor as news posts, without photos: headings, lists, bold and links */
export const legalEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter(
      (feature) => !UNSUPPORTED_FEATURES.has(feature.key) && feature.key !== 'upload' && feature.key !== 'link',
    ),
    pageLinkFeature({ enabledCollections: ['courses', 'services', 'staff', 'news'] }),
    EmojiPasteFeature(),
    textColorFeature(),
    FixedToolbarFeature(),
  ],
})

export const updatedOnField: Field = {
  name: 'updatedOn',
  label: 'Last updated',
  type: 'date',
  admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'dd/MM/yyyy' } },
}

const optional = (name: string, description?: string, type: 'text' | 'textarea' = 'text'): Field =>
  ({ name, type, ...(description ? { admin: { description } } : {}) }) as Field

/**
 * The personal data protection policy at /chinh-sach-bao-mat: the policy, the consent line above
 * the contact form's send button (sending the form records the student's consent), the form for
 * data requests, and the academy's legal details, which also show on the terms of use and in the
 * footer once filled in.
 */
export const PrivacyPage = pageGlobal('privacy-page', 'Privacy policy', [
  {
    type: 'tabs',
    tabs: [
      {
        label: 'Policy',
        fields: [
          pageIntroField,
          { name: 'content', label: 'Policy', type: 'richText', required: true, editor: legalEditor },
          updatedOnField,
          {
            name: 'links',
            label: 'Links to this page',
            type: 'group',
            fields: [
              text('linkLabel', 'Name of this page in the footer and in the consent line, e.g. "Chính sách bảo vệ dữ liệu cá nhân".'),
              text(
                'consent',
                'Shown above the contact form\'s send button, followed by the link. Sending the form records the student\'s consent. E.g. "Khi gửi thông tin, bạn đồng ý với".',
              ),
              text('updatedLabel', 'Shown before the last-updated date on the legal pages, e.g. "Cập nhật ngày".'),
            ],
          },
        ],
      },
      {
        name: 'requestForm',
        label: 'Data request form',
        description:
          'At the end of the policy: students ask to see, correct or delete their details. Requests arrive under Leads → Data requests. Leave the title empty to leave the form out.',
        fields: [
          optional('title'),
          optional('intro', undefined, 'textarea'),
          { type: 'row', fields: [optional('nameLabel'), optional('phoneLabel'), optional('emailLabel')] },
          { type: 'row', fields: [optional('typeLabel', 'Label of the request list.'), optional('detailsLabel')] },
          {
            name: 'types',
            label: 'Request names',
            type: 'group',
            fields: [
              { type: 'row', fields: [optional('access'), optional('correct'), optional('delete')] },
              { type: 'row', fields: [optional('withdraw'), optional('other')] },
            ],
          },
          { type: 'row', fields: [optional('submitLabel'), optional('successText')] },
          { type: 'row', fields: [optional('errorText'), optional('requiredText', 'Shown when name or phone is missing.')] },
        ],
      },
      {
        name: 'company',
        label: 'Company',
        description:
          'The academy\'s legal details. Optional: each line shows on the legal pages and in the footer once filled in.',
        fields: [
          { type: 'row', fields: [optional('legalNameLabel', 'E.g. "Tên doanh nghiệp".'), optional('legalName', 'As on the business registration certificate.')] },
          { type: 'row', fields: [optional('taxCodeLabel', 'E.g. "Mã số thuế".'), optional('taxCode')] },
          { type: 'row', fields: [optional('representativeLabel', 'E.g. "Người đại diện".'), optional('representative')] },
          { type: 'row', fields: [optional('addressLabel', 'E.g. "Địa chỉ trụ sở".'), optional('address')] },
          { type: 'row', fields: [optional('phoneLabel', 'E.g. "Điện thoại".'), optional('phone')] },
          { type: 'row', fields: [optional('emailLabel', 'E.g. "Email".'), optional('email')] },
          optional('title', 'Heading above these details on the legal pages, e.g. "Thông tin doanh nghiệp".'),
        ],
      },
    ],
  },
])
