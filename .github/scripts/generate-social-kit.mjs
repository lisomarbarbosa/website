import { appendFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const BLOG_DATA_FILE = join(process.cwd(), "src/data/blog.ts");
const SITE_URL = "https://www.lisomarbarbosa.adv.br";
const INSTAGRAM_URL = "https://www.instagram.com/lisomarbarbosa.adv/";

function decodeTypeScriptString(value) {
  return value.replace(/\\(['\\])/g, "$1");
}

function plainText(value) {
  return decodeTypeScriptString(value).replace(/\s+/g, " ").trim();
}

function codeBlock(value) {
  const longestBacktickRun = Math.max(
    0,
    ...[...value.matchAll(/`+/g)].map(([run]) => run.length),
  );
  const fence = "`".repeat(Math.max(3, longestBacktickRun + 1));
  return `${fence}text\n${value}\n${fence}`;
}

function truncate(value, limit) {
  const characters = [...value];
  if (characters.length <= limit) return value;
  return `${characters.slice(0, limit - 1).join("").trimEnd()}…`;
}

function createShareUrl(baseUrl, parameters) {
  const url = new URL(baseUrl);
  for (const [key, value] of Object.entries(parameters)) {
    url.searchParams.set(key, value);
  }
  return url.toString();
}

const source = await readFile(BLOG_DATA_FILE, "utf8");
const postPattern =
  /^\s*\{\s*slug:\s*'((?:\\.|[^'\\\r\n])*)',\s*title:\s*'((?:\\.|[^'\\\r\n])*)',\s*excerpt:\s*'((?:\\.|[^'\\\r\n])*)',/gm;
const posts = [...source.matchAll(postPattern)].map(([, slug, title, excerpt]) => ({
  slug: plainText(slug),
  title: plainText(title),
  excerpt: plainText(excerpt),
}));

if (posts.length === 0) {
  throw new Error("No published blog posts were found in src/data/blog.ts.");
}

const requestedSlug =
  process.env.ARTICLE_SLUG?.trim() || process.argv[2]?.trim() || "";
const post = requestedSlug
  ? posts.find(({ slug }) => slug === requestedSlug)
  : posts[0];

if (!post) {
  throw new Error(`No published blog post found for slug: ${requestedSlug}`);
}

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) {
  throw new Error(`Invalid published blog slug: ${post.slug}`);
}

const articleUrl = `${SITE_URL}/artigos/${post.slug}`;
const hashtags = "#DireitoDigital";

const copy = {
  linkedin: `Novo artigo no blog: ${post.title}\n\n${post.excerpt}\n\nLeia o artigo completo: ${articleUrl}\n\n${hashtags}`,
  facebook: `${post.title}\n\n${post.excerpt}\n\nLeia o artigo completo: ${articleUrl}`,
  instagram: `${post.title}\n\n${post.excerpt}\n\nArtigo completo: ${articleUrl}\n\n${hashtags}`,
  x: `${truncate(post.title, 90)}\n${truncate(post.excerpt, 90)}\n${articleUrl}\n${hashtags}`,
  whatsapp: `Olá! Publicamos um novo artigo: ${post.title}\n\n${post.excerpt}\n\nLeia aqui: ${articleUrl}`,
};

const shareLinks = {
  LinkedIn: createShareUrl("https://www.linkedin.com/sharing/share-offsite/", {
    url: articleUrl,
  }),
  Facebook: createShareUrl("https://www.facebook.com/sharer/sharer.php", {
    u: articleUrl,
  }),
  X: createShareUrl("https://twitter.com/intent/tweet", { text: copy.x }),
  WhatsApp: createShareUrl("https://api.whatsapp.com/send", {
    text: copy.whatsapp,
  }),
};

const sections = [
  ["LinkedIn", copy.linkedin, shareLinks.LinkedIn],
  ["Facebook", copy.facebook, shareLinks.Facebook],
  ["Instagram", copy.instagram, INSTAGRAM_URL],
  ["X", copy.x, shareLinks.X],
  ["WhatsApp", copy.whatsapp, shareLinks.WhatsApp],
];

const markdown = [
  "# Kit de divulgação do artigo",
  `**Artigo:** ${post.title}`,
  `**Link publicado:** ${articleUrl}`,
  "",
  "Revise o texto antes de publicar. Os links abrem as telas de compartilhamento; esta ferramenta não publica automaticamente.",
  "",
  ...sections.flatMap(([platform, text, shareUrl]) => [
    `## ${platform}`,
    codeBlock(text),
    `[Abrir ${platform}](${shareUrl})`,
    ...(platform === "Instagram"
      ? ["No Instagram, o link da legenda não é clicável; inclua o artigo na bio ou em um Story."]
      : []),
    "",
  ]),
].join("\n");

if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n`, "utf8");
}

if (process.env.RUNNER_TEMP) {
  await writeFile(
    join(process.env.RUNNER_TEMP, "social-share-kit.md"),
    `${markdown}\n`,
    "utf8",
  );
}

if (!process.env.GITHUB_STEP_SUMMARY) {
  process.stdout.write(`${markdown}\n`);
}
