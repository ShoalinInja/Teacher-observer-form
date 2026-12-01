import { z } from "zod";
import { ALL_SUBDOMAINS, RATINGS, STATEMENT_STATUSES } from "./rubric";

export const APP_VERSION = "1.0.0";
export const GRADES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const;
export const SUBJECTS = ["English", "Maths", "Science", "Social Studies", "Hindi", "Marathi", "Other"] as const;
export const OBSERVATION_TYPES = [
  "Full lesson observation",
  "Walkthrough (≤ 15 min)",
  "Lesson-plan review",
  "Coaching follow-up",
] as const;

/** "gmail.com, school.edu" -> ["gmail.com", "school.edu"]; defaults to gmail.com. */
export const parseDomains = (raw?: string): string[] => {
  const list = (raw ?? "").split(",").map((d) => d.trim().toLowerCase()).filter(Boolean);
  return list.length ? list : ["gmail.com"];
};

export const todayIST = (): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const OPTIONAL_TIME_RE = /^(\d{2}:\d{2})?$/;

const ANY_DOMAIN = "*";

export const emailError = (domains: string[]): string => {
  if (domains.includes(ANY_DOMAIN)) return "Enter a valid email address";
  if (domains.length === 1 && domains[0] === "gmail.com") return "Enter a valid Gmail address (name@gmail.com)";
  return `Enter a valid email address (${domains.map((d) => "@" + d).join(", ")})`;
};

/** "*" in the domain list accepts any valid email. */
const isAllowedEmail = (v: string, domains: string[]) =>
  EMAIL_RE.test(v) && (domains.includes(ANY_DOMAIN) || domains.includes(v.split("@")[1]));

/** Label for the email fields: "Gmail ID" when only Gmail is allowed, otherwise "email". */
export const emailLabel = (domains: string[]): string =>
  domains.length === 1 && domains[0] === "gmail.com" ? "Gmail ID" : "email";

/** Enum that also accepts "" (unset) in the form, but rejects it on validation. */
const requiredChoice = <T extends string>(values: readonly T[], message: string) =>
  z.enum(["", ...values] as [string, ...string[]]).refine((v) => v !== "", message) as unknown as z.ZodType<T | "", T | "">;

const text = (min: number, max: number, minMsg = "Required") =>
  z.string().trim().min(min, minMsg).max(max, `Keep it under ${max} characters`);

const RATING_VALUES = RATINGS.map((r) => r.value);
const STATUS_VALUES = ["", ...STATEMENT_STATUSES.map((s) => s.value)] as const;

const subDomainSchema = (statementIds: string[]) =>
  z.object({
    statuses: z.object(Object.fromEntries(statementIds.map((id) => [id, z.enum(STATUS_VALUES)]))),
    finalRating: requiredChoice(RATING_VALUES, "Pick a rating or Not observed"),
    overrideReason: z.string().trim().max(500),
    evidence: z.string().trim().max(2000),
  });

export function makeSchema(domains: string[]) {
  const msg = emailError(domains);
  const email = z.string().trim().toLowerCase().refine((v) => isAllowedEmail(v, domains), msg);

  return z
    .object({
      submissionId: z.uuid(),
      observerName: text(2, 80, "Enter at least 2 characters"),
      observerEmail: email,
      teacherName: text(1, 80),
      teacherEmail: email,
      school: text(1, 120),
      grade: requiredChoice(GRADES, "Pick a grade"),
      section: z.string().trim().max(5, "Max 5 characters"),
      subject: requiredChoice(SUBJECTS, "Pick a subject"),
      subjectOther: z.string().trim().max(60),
      lessonObjective: text(1, 1000),
      observationDate: z
        .string()
        .regex(DATE_RE, "Pick a date")
        .refine((v) => v <= todayIST(), "Date cannot be in the future"),
      startTime: z.string().regex(OPTIONAL_TIME_RE, "Invalid time"),
      endTime: z.string().regex(OPTIONAL_TIME_RE, "Invalid time"),
      observationType: requiredChoice(OBSERVATION_TYPES, "Pick an observation type"),
      studentsPresent: z
        .string()
        .trim()
        .refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) <= 80), "Enter a number from 0 to 80"),
      ratings: z.object(
        Object.fromEntries(ALL_SUBDOMAINS.map((s) => [s.code, subDomainSchema(s.statements.map((st) => st.id))])),
      ),
      glows: text(20, 2000, "Write at least 20 characters"),
      grows: text(20, 2000, "Write at least 20 characters"),
      priorityFocus: z.string(),
      actionStep: text(1, 1000),
      followUpDate: z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Invalid date"),
    })
    .superRefine((v, ctx) => {
      const add = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
      if (v.subject === "Other" && !v.subjectOther) add("subjectOther", "Enter the subject");
      if (v.startTime && v.endTime && v.endTime <= v.startTime) add("endTime", "End time must be after start time");
      if (v.followUpDate && v.followUpDate < v.observationDate)
        add("followUpDate", "Follow-up date cannot be before the observation date");
      const focus = v.ratings[v.priorityFocus];
      if (!focus || focus.finalRating === "" || focus.finalRating === "not_observed")
        add("priorityFocus", "Pick a sub-domain you rated");
    });
}

export type ObservationSchema = ReturnType<typeof makeSchema>;
export type FormValues = z.input<ObservationSchema>;
export type Observation = z.output<ObservationSchema>;

export function blankForm(): FormValues {
  return {
    submissionId: "",
    observerName: "",
    observerEmail: "",
    teacherName: "",
    teacherEmail: "",
    school: "",
    grade: "",
    section: "",
    subject: "",
    subjectOther: "",
    lessonObjective: "",
    observationDate: "",
    startTime: "",
    endTime: "",
    observationType: "",
    studentsPresent: "",
    ratings: Object.fromEntries(
      ALL_SUBDOMAINS.map((s) => [
        s.code,
        {
          statuses: Object.fromEntries(s.statements.map((st) => [st.id, ""])),
          finalRating: "",
          overrideReason: "",
          evidence: "",
        },
      ]),
    ),
    glows: "",
    grows: "",
    priorityFocus: "",
    actionStep: "",
    followUpDate: "",
  } as FormValues;
}
