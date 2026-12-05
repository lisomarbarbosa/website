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

const urls = [
  BASE_URL,
  `${BASE_URL}/blog`,
  `${BASE_URL}/lgpd`,
  `${BASE_URL}/termos-de-uso`,
  `${BASE_URL}/politica-de-privacidade`,
  ...blogSlugs.map(slug => `${BASE_URL}/artigos/${slug}`)
];

// Cria sitemap XML
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`).join('\n')}
</urlset>`;

// Salva sitemap
fs.writeFileSync(SITEMAP_PATH, sitemap);

console.log(`✅ Sitemap gerado com ${urls.length} URLs`);
