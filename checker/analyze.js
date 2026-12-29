// Runs every rule in rules.js against a home page. A rule that can't be judged is left out, never guessed.
import { context } from './context.js';
import { GROUPS } from './rules.js';

export function analyze(source, info) {
  const c = context(source, info);
  const issues = [];
  const groups = [];
  let ran = 0;
  for (const [group, needsContent, rules] of GROUPS) {
    const passed = [];
    for (const [good, title, why, test, weight] of rules) {
      if (needsContent && c.partial) continue;
      let result = null;
      try { result = test(c); } catch { /* a rule that trips over odd markup is skipped */ }
      if (result === null || result === undefined) continue;
      ran++;
      if (result === true) passed.push(good);
      else issues.push({ group, title, why, detail: typeof result === 'string' ? result.slice(0, 120) : '', weight });
    }
    groups.push({ name: group, passed });
  }
  issues.sort((a, b) => b.weight - a.weight);
  return { issues, groups, ran, partial: c.partial };
}
