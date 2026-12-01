import { RATINGS, RUBRIC, type RatingValue, type StatementStatus } from "./rubric";

/** Suggested rating from statement statuses; null until every statement is marked. */
export function suggestRating(statuses: (StatementStatus | "")[]): RatingValue | null {
  const n = statuses.length;
  if (n === 0 || statuses.some((s) => s === "")) return null;
  const met = statuses.filter((s) => s === "met").length;
  const attempted = statuses.filter((s) => s !== "not_attempted").length;

  if (attempted === 0) return "beginning";
  if (met === n) return "well_developed";
  if (n === 1) return "emerging";
  if (attempted === n) return "developing";
  if (attempted > n / 2 && met === attempted) return "developing";
  return "emerging";
}

export const scoreOf = (rating: string): number | null =>
  RATINGS.find((r) => r.value === rating)?.score ?? null;

const avg = (xs: number[]): number | null =>
  xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 100) / 100 : null;

export type Summary = {
  scores: Record<string, number | null>;
  domainAvg: Record<string, number | null>;
  overallAvg: number | null;
  ratedCount: number;
  notObservedCount: number;
};

/** finalRatings: sub-domain code -> final rating value. */
export function summarize(finalRatings: Record<string, string>): Summary {
  const scores: Record<string, number | null> = {};
  const domainAvg: Record<string, number | null> = {};
  const all: number[] = [];
  let notObservedCount = 0;

  for (const d of RUBRIC) {
    const domainScores: number[] = [];
    for (const s of d.subDomains) {
      const score = scoreOf(finalRatings[s.code] ?? "");
      scores[s.code] = score;
      if (score !== null) domainScores.push(score);
      if (finalRatings[s.code] === "not_observed") notObservedCount++;
    }
    domainAvg[d.code] = avg(domainScores);
    all.push(...domainScores);
  }

  return { scores, domainAvg, overallAvg: avg(all), ratedCount: all.length, notObservedCount };
}
