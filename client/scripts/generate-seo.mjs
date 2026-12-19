import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.resolve(__dirname, '..');
const publicDir = path.join(clientDir, 'public');
const patternSheetPath = path.join(clientDir, 'src', 'patternSheet.json');

const siteUrl = String(process.env.VITE_SITE_URL || 'https://codeprepx.codeprepx-client.workers.dev').replace(/\/$/, '');
const today = new Date().toISOString().slice(0, 10);

const patternSheet = JSON.parse(fs.readFileSync(patternSheetPath, 'utf8'));
const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const seen = new Map();

const problems = [];
for (const [topic, groups] of patternSheet) {
  for (const [pattern, titles] of groups) {
    for (const title of titles) {
      const key = slugify(title);
      const duplicate = seen.get(key) || 0;
      seen.set(key, duplicate + 1);
      const slug = duplicate ? `${key}-${slugify(topic)}-${slugify(pattern)}` : key;
      problems.push({ title, topic, pattern, slug });
    }
  }
}

const staticRoutes = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/student/patterns', changefreq: 'weekly', priority: '0.9' },
  { path: '/student/problems', changefreq: 'weekly', priority: '0.9' },
  { path: '/student/sql', changefreq: 'monthly', priority: '0.9' },
  { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms', changefreq: 'yearly', priority: '0.3' }
];

const escapeXml = (str) =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const sitemapUrls = [
  ...staticRoutes.map(
    (r) =>
      `  <url>\n    <loc>${escapeXml(`${siteUrl}${r.path}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
  ),
  ...problems.map(
    (p) =>
      `  <url>\n    <loc>${escapeXml(`${siteUrl}/problem/${p.slug}`)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
  )
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls.join('\n')}
</urlset>
`;

const robotsTxt = `User-agent: *
Allow: /
Allow: /student/patterns
Allow: /student/problems
Allow: /student/sql
Allow: /problem/
Allow: /privacy
Allow: /terms
Allow: /llms.txt
Disallow: /admin/
Disallow: /api/
Disallow: /login
Disallow: /register
Disallow: /student/profile
Disallow: /student/messages
Disallow: /student/contact
Disallow: /student/revision
Disallow: /student/bookmarks
Disallow: /student/progress

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

const topicLines = patternSheet.map(([topic, groups]) => {
  const count = groups.reduce((sum, [, items]) => sum + items.length, 0);
  const subNames = groups.map(([pattern]) => pattern).join(', ');
  return `- **${topic}** (${count} problems): ${subNames}`;
});

const llmsTxt = `# CodePrepX

> Pattern-first Data Structures, Algorithms, and SQL interview preparation platform organizing ${patternSheet.length} DSA topics and ${problems.length} curated practice problems alongside an interactive SQL Queries in Depth reference guide.

## Core Pages

- [Pattern Wise DSA Sheet](${siteUrl}/student/patterns): Complete topic-by-topic curriculum organized by underlying problem-solving pattern with difficulty tags and problem links.
- [DSA Question Bank](${siteUrl}/student/problems): Searchable index of ${problems.length} DSA problems grouped by topic, subtopic pattern, and Easy/Medium/Hard difficulty progression.
- [SQL Queries in Depth](${siteUrl}/student/sql): Technical SQL interview field guide covering query execution order, joins, CTEs, subqueries, NULL handling, window functions, and interview query patterns.
- [Privacy Policy](${siteUrl}/privacy): Account, cookie, and data handling disclosures for CodePrepX.
- [Terms and Conditions](${siteUrl}/terms): Terms governing usage of the CodePrepX platform.

## DSA Topics and Patterns

${topicLines.join('\n')}

## SQL Interview Topics Covered

- Logical query execution order: FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT/OFFSET
- Filtering and aggregates: SELECT, WHERE, COUNT, SUM, AVG, MIN, MAX, HAVING
- Combining tables: INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL JOIN, anti-joins, self-joins
- Composing queries: Subqueries, Common Table Expressions (CTEs), recursive CTEs, UNION/UNION ALL, INTERSECT, EXCEPT
- Analytics and edge cases: CASE WHEN pivots, COALESCE, NULLIF, ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, running totals

## Sitemap

- [XML Sitemap](${siteUrl}/sitemap.xml)
`;

fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');
fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsTxt, 'utf8');

console.log(`Generated SEO/GEO files for ${siteUrl}: ${staticRoutes.length + problems.length} URLs in sitemap.xml`);
