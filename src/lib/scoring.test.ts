import { describe, expect, it } from "vitest";
import { RUBRIC } from "./rubric";
import { suggestRating, summarize } from "./scoring";

const N = "not_attempted" as const;
const A = "attempted" as const;
const M = "met" as const;

describe("suggestRating", () => {
  it("returns null while any statement is unset", () => {
    expect(suggestRating([])).toBeNull();
    expect(suggestRating([M, ""])).toBeNull();
  });

  it("n=1", () => {
    expect(suggestRating([N])).toBe("beginning");
    expect(suggestRating([A])).toBe("emerging");
    expect(suggestRating([M])).toBe("well_developed");
  });

  it("n=2", () => {
    expect(suggestRating([N, N])).toBe("beginning");
    expect(suggestRating([M, M])).toBe("well_developed");
    expect(suggestRating([A, M])).toBe("developing"); // all attempted, some not met
    expect(suggestRating([A, A])).toBe("developing");
    expect(suggestRating([M, N])).toBe("emerging"); // half is not "most"
    expect(suggestRating([A, N])).toBe("emerging");
  });

  it("n=3", () => {
    expect(suggestRating([N, N, N])).toBe("beginning");
    expect(suggestRating([M, M, M])).toBe("well_developed");
    expect(suggestRating([M, A, A])).toBe("developing");
    expect(suggestRating([M, M, N])).toBe("developing"); // most attempted, all of those met
    expect(suggestRating([M, A, N])).toBe("emerging"); // most attempted, impact missing
    expect(suggestRating([M, N, N])).toBe("emerging"); // some attempted
  });

  it("n=4", () => {
    expect(suggestRating([N, N, N, N])).toBe("beginning");
    expect(suggestRating([M, M, M, M])).toBe("well_developed");
    expect(suggestRating([A, A, A, M])).toBe("developing");
    expect(suggestRating([M, M, M, N])).toBe("developing");
    expect(suggestRating([M, M, N, N])).toBe("emerging"); // exactly half
    expect(suggestRating([M, M, A, N])).toBe("emerging");
    expect(suggestRating([A, N, N, N])).toBe("emerging");
  });
});

describe("summarize", () => {
  it("excludes not observed and leaves an all-not-observed domain blank", () => {
    const final: Record<string, string> = {};
    for (const d of RUBRIC) for (const s of d.subDomains) final[s.code] = "not_observed";
    final.CM1 = "well_developed";
    final.CM2 = "emerging";
    final.LI7 = "developing";

    const s = summarize(final);

    expect(s.scores.CM1).toBe(4);
    expect(s.scores.CM3).toBeNull();
    expect(s.domainAvg.CM).toBe(3);
    expect(s.domainAvg.CEC).toBeNull();
    expect(s.domainAvg.LP).toBeNull();
    expect(s.domainAvg.LI).toBe(3);
    expect(s.overallAvg).toBe(3);
    expect(s.ratedCount).toBe(3);
    expect(s.notObservedCount).toBe(16);
  });

  it("rounds averages to 2 decimals", () => {
    const s = summarize({ CM1: "well_developed", CM2: "well_developed", CM3: "developing" });
    expect(s.domainAvg.CM).toBe(3.67);
  });

  it("rubric has 19 sub-domains split 3/3/6/7", () => {
    expect(RUBRIC.map((d) => [d.code, d.subDomains.length])).toEqual([
      ["CM", 3],
      ["CEC", 3],
      ["LP", 6],
      ["LI", 7],
    ]);
  });
});
