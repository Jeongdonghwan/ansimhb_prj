// 표본 출력 — OPEN_WAVE=4 npx -y tsx scripts/sample.ts "평택 대리운전" ...
import { writeFileSync } from 'fs';
import { OPEN_PAGES } from '../lib/data';
import { ray } from '../lib/compose';
const out: string[] = [];
for (const kw of process.argv.slice(2)) {
  const p = OPEN_PAGES.find((x) => x.kw === kw);
  if (!p) { out.push(`없음: ${kw}`); continue; }
  const r = ray(p);
  out.push(`### ${r.title}  (${r.title.length}자)\n분류: ${r.cat}\nh1: ${p.kw} ${r.h1sub}\ndesc(${r.description.length}): ${r.description}\n설명: ${r.lead}\n요약: ${r.summary}\n칸: ${r.facts.map((f) => f.join('=')).join(' | ')}`);
  for (const s of r.sections) out.push(`## ${s.h}\n${s.p}`);
  for (const f of r.faq) out.push(`Q ${f.q}\nA ${f.a}`);
  out.push(`본문 ${[r.lead, r.summary, ...r.sections.map((s) => s.p), ...r.faq.map((f) => f.q + f.a)].join('').length}자\n`);
}
writeFileSync(process.env.OUT || 'sample.txt', out.join('\n'));
