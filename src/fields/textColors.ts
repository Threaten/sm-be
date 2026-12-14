import { TextStateFeature } from '@payloadcms/richtext-lexical'

/**
 * Text colour in rich text (owner 2026-12-14). Only the key is stored with the text; the site
 * draws each key with its own colour (sm-fe lib/textColors.ts: keep the keys in step).
 * "Brand red" follows the brand colour set in the CMS.
 */
export const textColorFeature = () =>
  TextStateFeature({
    state: {
      color: {
        brand: { label: 'Brand red', css: { color: '#661410' } },
        ink: { label: 'Black', css: { color: '#1f1d1c' } },
        grey: { label: 'Grey', css: { color: '#6b6662' } },
        green: { label: 'Green', css: { color: '#2f6b3a' } },
        blue: { label: 'Blue', css: { color: '#1f4f8f' } },
        gold: { label: 'Gold', css: { color: '#9a6700' } },
      },
    },
  })
