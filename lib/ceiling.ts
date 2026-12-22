import rulesFile from '../rules.json';
import { getRule, type RulesFile } from './rules';

export type Ceiling = { agorot: number; source: string };

/** The ceiling for a year, or null when rules.json has none yet. A missing year is shown as missing, never guessed. */
export function ceilingFor(year: number): Ceiling | null {
  try {
    const rule = getRule(rulesFile as RulesFile, 'osek_patur_ceiling', `${year}-12-31`);
    return { agorot: Number(rule.value) * 100, source: rule.source_url };
  } catch {
    return null;
  }
}
