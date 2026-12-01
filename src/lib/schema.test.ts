import { describe, expect, it } from "vitest";
import { ALL_SUBDOMAINS } from "./rubric";
import { blankForm, makeSchema, todayIST, type FormValues } from "./schema";

const schema = makeSchema(["gmail.com"]);

function validForm(): FormValues {
  const f = blankForm();
  return {
    ...f,
    submissionId: "3f1c8a52-7a0e-4a5e-9b8e-2d4f6c1a9b10",
    observerName: "Asha Rao",
    observerEmail: " Asha.Rao@Gmail.com ",
    teacherName: "Ravi",
    teacherEmail: "ravi.kumar@gmail.com",
    school: "Campus A",
    grade: "5",
    subject: "Maths",
    lessonObjective: "Add fractions with unlike denominators",
    observationDate: todayIST(),
    observationType: "Walkthrough (≤ 15 min)",
    ratings: Object.fromEntries(
      ALL_SUBDOMAINS.map((s) => [s.code, { ...f.ratings[s.code], finalRating: s.code === "CM1" ? "developing" : "not_observed" }]),
    ),
    glows: "Clear routines and warm tone throughout.",
    grows: "Check for understanding before moving to IP.",
    priorityFocus: "CM1",
    actionStep: "Use a 3-question exit ticket tomorrow.",
  };
}

const issuesFor = (f: FormValues) => {
  const r = schema.safeParse(f);
  return r.success ? [] : r.error.issues.map((i) => i.path.join("."));
};

describe("observation schema", () => {
  it("accepts a valid form and normalises the email", () => {
    const r = schema.safeParse(validForm());
    expect(r.success).toBe(true);
    expect(r.data?.observerEmail).toBe("asha.rao@gmail.com");
  });

  it("rejects non-Gmail observer and teacher emails", () => {
    expect(issuesFor({ ...validForm(), observerEmail: "asha@yahoo.com" })).toContain("observerEmail");
    expect(issuesFor({ ...validForm(), teacherEmail: "ravi@school.org" })).toContain("teacherEmail");
    expect(issuesFor({ ...validForm(), teacherEmail: "" })).toContain("teacherEmail");
  });

  it("allows extra domains from ALLOWED_EMAIL_DOMAINS", () => {
    const r = makeSchema(["gmail.com", "school.org"]).safeParse({ ...validForm(), observerEmail: "a@school.org" });
    expect(r.success).toBe(true);
  });

  it("accepts any domain when the list contains *", () => {
    const any = makeSchema(["*"]);
    expect(any.safeParse({ ...validForm(), observerEmail: "a@yahoo.com", teacherEmail: "b@school.org" }).success).toBe(true);
    expect(any.safeParse({ ...validForm(), observerEmail: "not-an-email" }).success).toBe(false);
  });

  it("requires every sub-domain to have a rating or Not observed", () => {
    const f = validForm();
    f.ratings = { ...f.ratings, LI7: { ...f.ratings.LI7, finalRating: "" } };
    expect(issuesFor(f)).toContain("ratings.LI7.finalRating");
  });

  it("priority focus must be a rated sub-domain", () => {
    expect(issuesFor({ ...validForm(), priorityFocus: "LI7" })).toContain("priorityFocus");
    expect(issuesFor({ ...validForm(), priorityFocus: "" })).toContain("priorityFocus");
  });

  it("rejects future observation dates, bad times and early follow-ups", () => {
    expect(issuesFor({ ...validForm(), observationDate: "2999-01-01" })).toContain("observationDate");
    expect(issuesFor({ ...validForm(), startTime: "10:00", endTime: "09:30" })).toContain("endTime");
    expect(issuesFor({ ...validForm(), followUpDate: "2000-01-01" })).toContain("followUpDate");
    expect(issuesFor({ ...validForm(), studentsPresent: "81" })).toContain("studentsPresent");
  });

  it("requires glows/grows of at least 20 characters", () => {
    expect(issuesFor({ ...validForm(), glows: "Good." })).toContain("glows");
  });
});
