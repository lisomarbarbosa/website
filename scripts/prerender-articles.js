// Gera HTML estatico por artigo apos o build do Vite.
// Sem isso, toda URL entrega o mesmo index.html vazio e o Google
// indexa so a pagina inicial. Cada artigo ganha title, meta,
// canonical, Open Graph, schema e o texto completo no HTML.
import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://www.lisomarbarbosa.adv.br';
const DIST = path.resolve('dist');
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const blogData = fs.readFileSync('src/data/blog.ts', 'utf8');

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s = '') => s.replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\n/g, '\n');

const posts = [...blogData.matchAll(/\{\s*slug:\s*'([^']+)'[\s\S]*?title:\s*'((?:\\'|[^'])*)',[\s\S]*?excerpt:\s*'((?:\\'|[^'])*)',[\s\S]*?date:\s*'([^']+)'[\s\S]*?category:\s*'([^']+)'[\s\S]*?image:\s*'([^']+)'/g)]
  .map(([, slug, title, excerpt, date, category, image]) => ({ slug, title: unesc(title), excerpt: unesc(excerpt), date, category, image }));

function mdToHtml(md) {
  const inline = (t) => esc(t)
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
  const out = [];
  let list = null;
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    const li = line.match(/^(?:[-*]|\d+\.)\s+(.*)$/);
    if (li) { if (!list) { list = []; } list.push(`<li>${inline(li[1])}</li>`); continue; }
    if (list) { out.push(`<ul>${list.join('')}</ul>`); list = null; }
    if (!line) continue;
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) { const n = Math.min(h[1].length + 1, 4); out.push(`<h${n}>${inline(h[2])}</h${n}>`); continue; }
    if (line.startsWith('>')) { out.push(`<blockquote>${inline(line.replace(/^>\s?/, ''))}</blockquote>`); continue; }
    if (/^(-{3,}|\*{3,})$/.test(line)) { out.push('<hr />'); continue; }
    out.push(`<p>${inline(line)}</p>`);
  }
  if (list) out.push(`<ul>${list.join('')}</ul>`);
  return out.join('\n');
}

function page({ title, description, url, image, type, date, bodyHtml, schema }) {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  const setMeta = (attr, key, value) => {
    const re = new RegExp(`<meta\\s+${attr}="${key}"[\\s\\S]*?/>`);
    const tag = `<meta ${attr}="${key}" content="${esc(value)}" />`;
    html = re.test(html) ? html.replace(re, tag) : html.replace('</head>', `${tag}\n</head>`);
  };
  setMeta('name', 'description', description);
  setMeta('property', 'og:type', type);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:url', url);
  if (image) {
    setMeta('property', 'og:image', image);
    setMeta('property', 'og:image:secure_url', image);
    if (!image.includes('/og.webp')) {
      html = html.replace(/<meta\s+property="og:image:(?:type|width|height)"[\s\S]*?\/>\s*/g, '');
    }
  }
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  if (image) setMeta('name', 'twitter:image', image);
  const canonical = `<link rel="canonical" href="${url}" />`;
  html = /<link\s+rel="canonical"[\s\S]*?\/>/.test(html)
    ? html.replace(/<link\s+rel="canonical"[\s\S]*?\/>/, canonical)
    : html.replace('</head>', `${canonical}\n</head>`);
  if (!/<meta\s+name="robots"/.test(html)) {
    html = html.replace('</head>', '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />\n</head>');
  }
  const extra = [
    date ? `<meta property="article:published_time" content="${date}" />` : '',
    schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : '',
  ].filter(Boolean).join('\n');
  html = html.replace('</head>', `${extra}\n</head>`);
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}

let count = 0;
for (const post of posts) {
  const file = `src/content/blog/${post.slug}.ts`;
  let content = '';
  if (fs.existsSync(file)) {
    const src = fs.readFileSync(file, 'utf8');
    const m = src.match(/export const content = `([\s\S]*?)`;\s*$/m) || src.match(/export const content = `([\s\S]*)`/);
    if (m) content = m[1].replace(/\\`/g, '`').replace(/\\\$\{/g, '${');
  }
  const url = `${SITE}/artigos/${post.slug}`;
  const contentWithoutDuplicateTitle = content.replace(/^\s*#\s+[^\n]+\n+/, '');
  const related = posts
    .filter(p => p.slug !== post.slug && p.category === post.category)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);
  const relatedHtml = related.length
    ? `<nav aria-label="Artigos relacionados"><h2>Artigos relacionados</h2><ul>${related.map(p => `<li><a href="${SITE}/artigos/${p.slug}">${esc(p.title)}</a></li>`).join('')}</ul></nav>`
    : '';
  const body = `<main><article><h1>${esc(post.title)}</h1><p>${esc(post.excerpt)}</p>${mdToHtml(contentWithoutDuplicateTitle)}${relatedHtml}<p><a href="${SITE}/blog">Todos os artigos</a> · <a href="${SITE}/">Lisomar Barbosa, Direito Digital</a></p></article></main>`;
  const schema = {
    '@context': 'https://schema.org', '@type': 'Article', '@id': `${url}#article`,
    headline: post.title, description: post.excerpt, image: [post.image],
    datePublished: post.date, dateModified: post.date, inLanguage: 'pt-BR',
    author: { '@type': 'Person', name: 'Lisomar Barbosa', url: `${SITE}/` },
    publisher: { '@type': 'Organization', name: 'Lisomar Barbosa Advocacia', url: `${SITE}/`,
      logo: { '@type': 'ImageObject', url: `${SITE}/favicon.png` } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };
  const dir = path.join(DIST, 'artigos', post.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page({
    title: `${post.title} | Lisomar Barbosa`, description: post.excerpt, url,
    image: post.image, type: 'article', date: post.date, bodyHtml: body, schema,
  }));
  count++;
}

// Pagina do blog com link para todos os artigos
const blogBody = `<main><h1>Blog de Direito Digital</h1><ul>${posts.map(p => `<li><a href="${SITE}/artigos/${p.slug}">${esc(p.title)}</a></li>`).join('')}</ul></main>`;
fs.mkdirSync(path.join(DIST, 'blog'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'blog', 'index.html'), page({
  title: 'Blog de Direito Digital | Lisomar Barbosa',
  description: 'Artigos sobre LGPD, golpes digitais, crimes cibernéticos, criptoativos e recuperação de redes sociais.',
  url: `${SITE}/blog`, type: 'website', bodyHtml: blogBody,
  schema: {
    '@context': 'https://schema.org', '@type': 'Blog', '@id': `${SITE}/blog#blog`,
    name: 'Blog de Direito Digital | Lisomar Barbosa', url: `${SITE}/blog`,
    description: 'Artigos sobre LGPD, golpes digitais, crimes cibernéticos, criptoativos e recuperação de redes sociais.',
    inLanguage: 'pt-BR',
    publisher: { '@type': 'Organization', name: 'Lisomar Barbosa Advocacia', url: `${SITE}/` },
  },
}));

// Home com conteudo e links internos legiveis sem JavaScript.
// O React substitui este bloco ao carregar, sem mudar o visual final.
const latest = [...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
const homeBody = `<main><h1>Lisomar Barbosa, Advocacia em Direito Digital e Proteção de Dados</h1><p>Advocacia especializada em Direito Digital, LGPD, proteção de dados, crimes cibernéticos e consultoria estratégica.</p><p><a href="${SITE}/blog">Blog de Direito Digital</a></p><h2>Artigos recentes</h2><ul>${latest.map(p => `<li><a href="${SITE}/artigos/${p.slug}">${esc(p.title)}</a></li>`).join('')}</ul></main>`;
fs.writeFileSync(path.join(DIST, 'index.html'), page({
  title: 'Lisomar Barbosa | Advocacia em Direito Digital e Proteção de Dados',
  description: 'Advocacia especializada em Direito Digital, LGPD, proteção de dados, crimes cibernéticos e consultoria estratégica. Atuação moderna e tecnológica.',
  url: `${SITE}/`, image: `${SITE}/og.webp?v=4`, type: 'website', bodyHtml: homeBody,
}));

console.log(`Prerender: ${count} artigos + blog + home em HTML estatico`);
