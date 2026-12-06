import type { CollectionBeforeValidateHook, Field } from 'payload'

/**
 * The student's consent to the processing of their details, given by sending the contact form
 * under the consent line ("Khi gửi thông tin, bạn đồng ý … Chính sách bảo vệ dữ liệu cá nhân").
 * The server stamps the time and the policy version itself, so the record can't be made up by
 * the browser.
 */
export const consentField: Field = {
  name: 'consent',
  type: 'group',
  admin: { position: 'sidebar', description: 'Recorded when the form was sent from the website.' },
  fields: [
    {
      name: 'dataProcessing',
      label: 'Agreed to the privacy policy',
      type: 'checkbox',
      defaultValue: false,
      admin: { readOnly: true },
    },
    {
      name: 'recordedAt',
      label: 'Agreed on',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd/MM/yyyy HH:mm' } },
    },
    {
      name: 'policyVersion',
      label: 'Policy version',
      type: 'text',
      admin: { readOnly: true, description: 'The policy\'s "Last updated" date at that moment.' },
    },
  ],
}

/** Website forms (no one signed in) sent under the consent line: stamp when and under which policy version */
export const recordConsent: CollectionBeforeValidateHook = async ({ data, operation, req }) => {
  if (operation !== 'create' || req.user || !data) return data
  const given = data.consent as { dataProcessing?: unknown } | null | undefined
  if (given?.dataProcessing !== true) {
    data.consent = undefined
    return data
  }
  let policyVersion = ''
  try {
    const policy = (await req.payload.findGlobal({ slug: 'privacy-page', depth: 0, overrideAccess: true, req })) as {
      updatedOn?: string | null
    }
    policyVersion = policy?.updatedOn ?? ''
  } catch {
    // The record still keeps the time
  }
  data.consent = { dataProcessing: true, recordedAt: new Date().toISOString(), policyVersion }
  return data
}
