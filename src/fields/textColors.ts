import { createServerFeature } from '@payloadcms/richtext-lexical'

import type { TextColorProps } from '@/components/admin/richText/TextColor.client'

/**
 * Text colour in rich text (owner 2026-12-14: any colour). The colour is stored as the text's
 * style ("color: #1f4f8f"); sm-fe components/RichText.tsx draws it. "Brand red" is stored as
 * var(--text-brand, …) so it follows the brand colour set in the CMS.
 */
const TextColorFeature = createServerFeature<TextColorProps, TextColorProps, TextColorProps>({
  key: 'textColor',
  feature: ({ props }) => ({
    ClientFeature: '@/components/admin/richText/TextColor.client#TextColorFeatureClient',
    clientFeatureProps: props,
  }),
})

export const textColorFeature = () =>
  TextColorFeature({
    presets: [
      { label: 'Brand red', value: 'var(--text-brand, #661410)' },
      { label: 'Black', value: '#1f1d1c' },
      { label: 'Grey', value: '#6b6662' },
      { label: 'White', value: '#fbfaf8' },
    ],
  })
