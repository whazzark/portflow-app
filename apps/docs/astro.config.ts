import starlight from '@astrojs/starlight'
import { defineConfig } from 'astro/config'
import starlightLinksValidator from 'starlight-links-validator'

// The documentation is served under /docs, next to the web app and behind its login
// (ADR 0026). A broken internal link fails the build.
export default defineConfig({
  base: '/docs',
  // The public folder of the design system, as for its Storybook: the favicon of Portflow.
  publicDir: '../../packages/design-system/public',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'Portflow',
      // The full logo of the design system, one file per theme, as in the app layout.
      logo: {
        light: '../../packages/design-system/src/styles/access-logo-light.webp',
        dark: '../../packages/design-system/src/styles/access-logo-dark.webp',
        alt: 'Portflow',
        replacesTitle: true,
      },
      favicon: '/favicon.ico',
      // The tokens of the design system, then the colours of Starlight bound to them.
      customCss: ['../../packages/design-system/src/styles/tokens.css', './src/styles/theme.css'],
      head: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' } }],
      // The titles of the groups made from the folders of the pages.
      routeMiddleware: './src/sidebar-titles.ts',
      plugins: [starlightLinksValidator({ errorOnLocalLinks: true })],
      sidebar: [
        { label: 'Tutorials', items: [{ autogenerate: { directory: 'tutorials' } }] },
        { label: 'How-to guides', items: [{ autogenerate: { directory: 'how-to' } }] },
        { label: 'Reference', items: [{ autogenerate: { directory: 'reference' } }] },
        { label: 'Explanation', items: [{ autogenerate: { directory: 'explanation' } }] },
      ],
    }),
  ],
})
