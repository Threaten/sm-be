import type { MetadataRoute } from 'next'

/**
 * This server is only the CMS (admin.skillandmix.com); the website is skillandmix.com.
 * Search engines may fetch uploaded images (the website's pages and structured data point to them),
 * nothing else: no admin screens, no API, and no sitemap here.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/api/media/file/', '/api/videos/file/'],
        disallow: ['/admin', '/api/', '/next/'],
      },
    ],
  }
}
