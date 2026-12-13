import { fileURLToPath } from 'node:url';

const edition = process.env.BATLA_DOCS_EDITION ?? 'development';
if (!['stable', 'development'].includes(edition)) throw new Error('Invalid documentation edition');

const development = edition === 'development';

export default {
  title: 'Batla Desktop',
  tagline: development ? 'Документация разработки' : 'Документация проекта',
  url: 'https://djakuzi.github.io',
  baseUrl: development ? '/BatlaOnline/docs/development/' : '/BatlaOnline/docs/',
  organizationName: 'djakuzi',
  projectName: 'BatlaOnline',
  trailingSlash: true,
  onBrokenLinks: 'throw',
  i18n: { defaultLocale: 'ru', locales: ['ru'] },
  presets: [
    ['classic', {
      docs: {
        path: fileURLToPath(new URL('../../docs/', import.meta.url)),
        routeBasePath: '/',
        sidebarPath: fileURLToPath(new URL('./sidebars.mjs', import.meta.url)),
        showLastUpdateTime: false,
      },
      blog: false,
      theme: { customCss: fileURLToPath(new URL('./src/css/custom.css', import.meta.url)) },
    }],
  ],
  themeConfig: {
    colorMode: { defaultMode: 'dark', respectPrefersColorScheme: true },
    navbar: {
      title: 'BATLA / DESKTOP',
      items: [
        { type: 'docSidebar', sidebarId: 'project', position: 'left', label: development ? 'Разработка' : 'Документация' },
        { href: 'https://github.com/djakuzi/BatlaOnline', label: 'GitHub', position: 'right' },
      ],
    },
    footer: { style: 'dark', copyright: 'Неофициальный клиент Batla Online.' },
  },
};
