// update-sitemap.js - Gera sitemap.xml dinamicamente
import fs from 'fs';

const BASE_URL = 'https://www.lisomarbarbosa.adv.br';
const SITEMAP_PATH = './public/sitemap.xml';
const BLOG_DIR = './src/content/blog';
const BLOG_DATA_PATH = './src/data/blog.ts';

const blogData = fs.readFileSync(BLOG_DATA_PATH, 'utf8');
const blogSlugs = [...blogData.matchAll(/^\s*slug:\s*['"]([^'"]+)['"]/gm)]
  .map(([, slug]) => slug);
const duplicateSlugs = blogSlugs.filter((slug, index) => blogSlugs.indexOf(slug) !== index);
const missingContent = blogSlugs.filter(slug => !fs.existsSync(`${BLOG_DIR}/${slug}.ts`));

if (duplicateSlugs.length > 0) {
  throw new Error(`Duplicate article slugs in ${BLOG_DATA_PATH}: ${[...new Set(duplicateSlugs)].join(', ')}`);
}

if (missingContent.length > 0) {
  throw new Error(`Published articles are missing content modules: ${missingContent.join(', ')}`);
}

const articleDates = new Map(
  [...blogData.matchAll(/\{\s*slug:\s*'([^']+)'[\s\S]*?date:\s*'([^']+)'/g)]
    .map(([, slug, date]) => [slug, date])
);
const latestArticleDate = [...articleDates.values()].sort().at(-1);
const urls = [
  { loc: `${BASE_URL}/`, lastmod: latestArticleDate, changefreq: 'weekly', priority: '1.0' },
  { loc: `${BASE_URL}/blog`, lastmod: latestArticleDate, changefreq: 'daily', priority: '0.9' },
  { loc: `${BASE_URL}/lgpd`, lastmod: '2026-12-05', changefreq: 'monthly', priority: '0.5' },
  { loc: `${BASE_URL}/termos-de-uso`, lastmod: '2026-12-05', changefreq: 'monthly', priority: '0.5' },
  { loc: `${BASE_URL}/politica-de-privacidade`, lastmod: '2026-12-05', changefreq: 'monthly', priority: '0.5' },
  ...blogSlugs.map(slug => ({
    loc: `${BASE_URL}/artigos/${slug}`,
    lastmod: articleDates.get(slug),
    changefreq: 'monthly',
    priority: '0.8',
  }))
];

// Cria sitemap XML
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${url.loc}</loc>
    <lastmod>${url.lastmod}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

// Salva sitemap
fs.writeFileSync(SITEMAP_PATH, sitemap);

console.log(`✅ Sitemap gerado com ${urls.length} URLs`);
