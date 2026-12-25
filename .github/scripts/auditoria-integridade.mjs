import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = join(ROOT, "src/content/blog");
const BLOG_DATA_PATH = join(ROOT, "src/data/blog.ts");
const APP_PATH = join(ROOT, "src/App.tsx");
const ARTICLE_PAGE_PATH = join(ROOT, "src/pages/ArticlePage.tsx");

const contentFiles = readdirSync(CONTENT_DIR).filter((file) => file.endsWith(".ts"));
const blogData = readFileSync(BLOG_DATA_PATH, "utf8");
const appSource = readFileSync(APP_PATH, "utf8");
const articlePageSource = readFileSync(ARTICLE_PAGE_PATH, "utf8");
// Consolidação SEO 25 dez 2026: conteúdo fora da lista é válido se tiver
// redirect permanente no vercel.json para o artigo pilar.
const vercel = JSON.parse(readFileSync(join(ROOT, "vercel.json"), "utf8"));
const redirected = new Set((vercel.redirects || [])
  .map((r) => (r.source || "").match(/^\/artigos\/(.+)$/)?.[1])
  .filter(Boolean));
const slugs = [...blogData.matchAll(/^\s*slug:\s*['"]([^'"]+)['"]/gm)].map((match) => match[1]);
const errors = [];

for (const slug of slugs) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    errors.push(`Invalid article slug: ${slug}`);
  }
  if (!contentFiles.includes(`${slug}.ts`)) {
    errors.push(`Published article "${slug}" has no matching src/content/blog module.`);
  }
}

for (const file of contentFiles) {
  const slug = file.slice(0, -3);
  if (!slugs.includes(slug) && !redirected.has(slug)) {
    errors.push(`Content module "${file}" is not registered in src/data/blog.ts and has no redirect.`);
  }
  if (slugs.includes(slug) && redirected.has(slug)) {
    errors.push(`Article "${slug}" is both published and redirected.`);
  }
}

const duplicateSlugs = slugs.filter((slug, index) => slugs.indexOf(slug) !== index);
for (const slug of new Set(duplicateSlugs)) {
  errors.push(`Duplicate article registration: ${slug}`);
}

if (!appSource.includes('path="/artigos/:slug"')) {
  errors.push('App.tsx is missing the dynamic /artigos/:slug route.');
}
if (!articlePageSource.includes('import.meta.glob<{ content: string }>("../content/blog/*.ts")')) {
  errors.push("ArticlePage.tsx is not loading article modules from src/content/blog.");
}

console.log(`Articles in src/content/blog: ${contentFiles.length}`);
console.log(`Articles registered in src/data/blog.ts: ${slugs.length}`);
console.log(`Errors: ${errors.length}`);
for (const error of errors) console.error(`ERROR: ${error}`);

if (errors.length > 0) process.exitCode = 1;
