import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { enTranslations } from '@payloadcms/translations/languages/en'
import sharp from 'sharp'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { AuditLogs } from './collections/AuditLogs'
import { ContactSubmissions } from './collections/ContactSubmissions'
import { DataRequests } from './collections/DataRequests'
import { Courses } from './collections/Courses'
import { Roles } from './collections/Roles'
import { Gallery } from './collections/Gallery'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Services } from './collections/Services'
import { Staff } from './collections/Staff'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { Videos } from './collections/Videos'
import { AboutPage } from './globals/AboutPage'
import { ContactPage } from './globals/ContactPage'
import { CoursesPage } from './globals/CoursesPage'
import { EntryPopup } from './globals/EntryPopup'
import { GalleryPage } from './globals/GalleryPage'
import { HomePage } from './globals/HomePage'
import { NewsPage } from './globals/NewsPage'
import { PrivacyPage } from './globals/PrivacyPage'
import { TermsPage } from './globals/TermsPage'
import { ServicesPage } from './globals/ServicesPage'
import { SiteSettings } from './globals/SiteSettings'
import { TeamPage } from './globals/TeamPage'
import { getServerSideURL } from './utilities/getURL'
import { syncRoles } from './access/syncRoles'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const serverURL = getServerSideURL()
const frontendURL = process.env.FRONTEND_URL || 'http://localhost:3003'

export default buildConfig({
  admin: {
    components: {
      // Keeps a CMS sign-in alive for 7 days from the last visit.
      providers: ['@/components/admin/SlidingSession#SlidingSession'],
      // SEO group in the sidebar (every logged-in admin user): the nightly SEO agent's to-dos and competitor research;
      // Rankings (live Google Search Console positions) for super admins only.
      afterNavLinks: ['@/components/admin/seo/SeoNav#SeoNav'],
      views: {
        seoTodos: { Component: '@/components/admin/seo/SeoTodosView#SeoTodosView', path: '/seo', exact: true },
        seoRankings: {
          Component: '@/components/admin/seo/SeoRankingsView#SeoRankingsView',
          path: '/seo/rankings',
          exact: true,
        },
        seoCompetitors: {
          Component: '@/components/admin/seo/SeoCompetitorsView#SeoCompetitorsView',
          path: '/seo/competitors',
          exact: true,
        },
      },
      graphics: {
        Icon: '@/components/admin/SkillMixBrand#SkillMixIcon',
        Logo: '@/components/admin/SkillMixBrand#SkillMixLogo',
      },
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      defaultOGImageType: 'off',
      description: 'Skill & Mix content management system.',
      // Generated from Site settings → Brand → Browser icon (src/app/(icons)), same as the website.
      icons: [
        { rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32 48x48', url: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', url: '/icons/icon-192.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', url: '/icons/apple-touch-icon.png' },
      ],
      openGraph: {
        description: 'Skill & Mix content management system.',
        siteName: 'Skill & Mix CMS',
        title: 'Skill & Mix CMS',
      },
      title: 'Admin',
      titleSuffix: '— Skill & Mix CMS',
    },
    user: Users.slug,
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  collections: [
    Courses,
    Staff,
    Services,
    News,
    Testimonials,
    ContactSubmissions,
    DataRequests,
    Media,
    Videos,
    Gallery,
    Users,
    Roles,
    AuditLogs,
  ],
  cors: {
    origins: [serverURL, frontendURL].filter(Boolean),
  },
  csrf: [serverURL, frontendURL].filter(Boolean),
  globals: [
    HomePage,
    AboutPage,
    CoursesPage,
    TeamPage,
    ServicesPage,
    NewsPage,
    GalleryPage,
    ContactPage,
    PrivacyPage,
    TermsPage,
    SiteSettings,
    EntryPopup,
  ],
  i18n: {
    translations: {
      en: {
        ...enTranslations,
        general: {
          ...enTranslations.general,
          payloadSettings: 'CMS Settings',
        },
      },
    },
  },
  // Creates the starting roles and converts users from the old hard-coded roles (src/access/syncRoles.ts).
  onInit: syncRoles,
  secret: process.env.PAYLOAD_SECRET,
  serverURL,
  sharp,
  telemetry: false,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
