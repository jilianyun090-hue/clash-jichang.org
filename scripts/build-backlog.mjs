import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const csvLines = fs
  .readFileSync('research/inputs/dedup-audit.csv', 'utf-8')
  .trim()
  .split(/\r?\n/)
  .slice(1);

const reportsDir = path.resolve(process.cwd(), 'content/reports');
const reportByTitle = new Map();

for (const file of fs.readdirSync(reportsDir)) {
  if (!file.endsWith('.md')) continue;
  const slug = file.replace(/\.md$/, '');
  const raw = fs.readFileSync(path.join(reportsDir, file), 'utf-8');
  const { data, content } = matter(raw);
  const title = String(data.title || '').trim();
  const charCount = content.replace(/\s+/g, '').length;
  reportByTitle.set(title, {
    slug,
    codeId: data.codeId || '',
    section: data.section || '',
    noindex: Boolean(data.noindex),
    charCount,
    targetRoute: `/market/reports/${slug}/`
  });
}

const backlog = csvLines.map((line, index) => {
  const title = line.split(',')[0].trim();
  const rpt = reportByTitle.get(title);
  const is2027 = title.includes('2027');

  if (rpt && !is2027 && !rpt.noindex) {
    return {
      index: index + 1,
      title,
      section: rpt.section,
      codeId: rpt.codeId,
      charCount: rpt.charCount,
      status: 'published_report',
      targetRoute: rpt.targetRoute,
      indexable: true,
      note: `已扩写完稿并归档至「${rpt.section}」专栏（约 ${rpt.charCount} 字）`
    };
  }

  return {
    index: index + 1,
    title,
    section: rpt?.section || '市场研究',
    codeId: rpt?.codeId || 'RPT-MKT-00',
    charCount: rpt?.charCount || 0,
    status: 'draft_unindexed',
    targetRoute: rpt ? rpt.targetRoute : null,
    indexable: false,
    note: is2027
      ? `2027 年度索引方法论框架已完稿（约 ${rpt?.charCount || 0} 字），按规则设置 noindex=true 且不入 sitemap`
      : '待核验，当前留草稿不索引'
  };
});

fs.writeFileSync('data/backlog.json', JSON.stringify(backlog, null, 2));
console.log(
  `Backlog saved (${backlog.length}): published_report=${backlog.filter((b) => b.status === 'published_report').length}, draft_unindexed=${backlog.filter((b) => b.status === 'draft_unindexed').length}`
);
