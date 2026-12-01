import { NextResponse } from "next/server";
import { ALL_SUBDOMAINS, type StatementStatus } from "@/lib/rubric";
import { APP_VERSION, makeSchema, parseDomains, type Observation } from "@/lib/schema";
import { suggestRating, summarize } from "@/lib/scoring";

const TIMEOUT_MS = 15_000;
const BACKEND_DOWN = "Sheet backend unreachable. Your draft is saved, try again.";

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });
const blankIfNull = (n: number | null) => n ?? "";

/** Rows keyed by Sheet header name; Code.gs writes them in header order. */
function buildPayload(o: Observation, userAgent: string) {
  const finals = Object.fromEntries(ALL_SUBDOMAINS.map((s) => [s.code, o.ratings[s.code].finalRating]));
  const sum = summarize(finals);
  const subject = o.subject === "Other" ? o.subjectOther : o.subject;

  const observation = {
    submission_id: o.submissionId,
    observer_name: o.observerName,
    observer_email: o.observerEmail,
    teacher_name: o.teacherName,
    teacher_email: o.teacherEmail,
    school: o.school,
    grade: Number(o.grade),
    section: o.section,
    subject,
    lesson_objective: o.lessonObjective,
    observation_date: o.observationDate,
    start_time: o.startTime,
    end_time: o.endTime,
    observation_type: o.observationType,
    students_present: o.studentsPresent === "" ? "" : Number(o.studentsPresent),
    CM_avg: blankIfNull(sum.domainAvg.CM),
    CEC_avg: blankIfNull(sum.domainAvg.CEC),
    LP_avg: blankIfNull(sum.domainAvg.LP),
    LI_avg: blankIfNull(sum.domainAvg.LI),
    overall_avg: blankIfNull(sum.overallAvg),
    rated_count: sum.ratedCount,
    not_observed_count: sum.notObservedCount,
    glows: o.glows,
    grows: o.grows,
    priority_focus_code: o.priorityFocus,
    action_step: o.actionStep,
    follow_up_date: o.followUpDate,
    app_version: APP_VERSION,
  };

  const ratings = ALL_SUBDOMAINS.map((s) => {
    const r = o.ratings[s.code];
    const statuses = s.statements.map((st) => (r.statuses[st.id] ?? "") as StatementStatus | "");
    const suggested = suggestRating(statuses);
    const isOverride = suggested !== null && r.finalRating !== suggested && r.finalRating !== "not_observed";
    return {
      submission_id: o.submissionId,
      observation_date: o.observationDate,
      observer_email: o.observerEmail,
      teacher_name: o.teacherName,
      school: o.school,
      grade: Number(o.grade),
      subject,
      domain_code: s.domainCode,
      subdomain_code: s.code,
      subdomain_title: s.title,
      statement_statuses: s.statements.map((st, i) => `${st.id}:${statuses[i] || "unset"}`).join("|"),
      suggested_rating: suggested ?? "",
      final_rating: r.finalRating,
      score: blankIfNull(sum.scores[s.code]),
      override_reason: isOverride ? r.overrideReason : "",
      evidence: r.evidence,
    };
  });

  return { submissionId: o.submissionId, appVersion: APP_VERSION, userAgent, observation, ratings };
}

export async function POST(req: Request) {
  const url = process.env.APPS_SCRIPT_URL;
  const secret = process.env.APPS_SCRIPT_SECRET;
  if (!url || !secret) {
    console.error("[submit] APPS_SCRIPT_URL or APPS_SCRIPT_SECRET is not set");
    return fail(500, BACKEND_DOWN);
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, "Invalid request body.");
  }

  const parsed = makeSchema(parseDomains(process.env.ALLOWED_EMAIL_DOMAINS)).safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(400, `${issue.path.join(".") || "form"}: ${issue.message}`);
  }

  const payload = buildPayload(parsed.data, req.headers.get("user-agent") ?? "");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" }, // avoids a CORS preflight Apps Script can't answer
      body: JSON.stringify({ secret, payload }),
      redirect: "follow", // Apps Script answers with a 302 to googleusercontent.com
      signal: controller.signal,
      cache: "no-store",
    });
    const text = await res.text();
    let result: { ok?: boolean; error?: string };
    try {
      result = JSON.parse(text);
    } catch {
      // HTML error page: wrong deployment, permissions not granted, or bad URL.
      console.error("[submit] Apps Script returned non-JSON", res.status, text.slice(0, 200));
      return fail(502, BACKEND_DOWN);
    }
    if (!result.ok) {
      console.error("[submit] Apps Script rejected the payload:", result.error);
      return fail(502, BACKEND_DOWN);
    }
    return NextResponse.json({ ok: true, submissionId: payload.submissionId });
  } catch (err) {
    console.error("[submit] Apps Script request failed:", err);
    return fail(controller.signal.aborted ? 504 : 502, BACKEND_DOWN);
  } finally {
    clearTimeout(timer);
  }
}
