import { legalEditor, updatedOnField } from './PrivacyPage'
import { pageGlobal, pageIntroField, text } from './shared'

/** The terms of use at /dieu-khoan-su-dung; linked from the footer once written */
export const TermsPage = pageGlobal('terms-page', 'Terms of use', [
  pageIntroField,
  { name: 'content', label: 'Terms', type: 'richText', required: true, editor: legalEditor },
  updatedOnField,
  text('linkLabel', 'Name of this page in the footer, e.g. "Điều khoản sử dụng".'),
])
