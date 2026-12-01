"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { ALL_SUBDOMAINS, RUBRIC } from "@/lib/rubric";
import {
  GRADES,
  OBSERVATION_TYPES,
  SUBJECTS,
  blankForm,
  emailLabel,
  makeSchema,
  todayIST,
  type FormValues,
  type Observation,
} from "@/lib/schema";
import { ProgressHeader } from "./ProgressHeader";
import { SubDomainCard } from "./SubDomainCard";
import { SuccessSummary } from "./SuccessSummary";

const DRAFT_KEY = "obs-draft-v1";
const EMAIL_KEY = "obs-observer-email";
const SAVE_DEBOUNCE_MS = 500;
const TOTAL = ALL_SUBDOMAINS.length;

const inputClass =
  "block min-h-11 w-full rounded-lg border border-line bg-white px-3 py-2 text-base text-black focus:outline-2 focus:outline-brand aria-[invalid=true]:border-red-600";

const a11y = (id: string, error?: string) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : undefined,
});

function Field(props: { id: string; label: string; error?: string; optional?: boolean; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={props.id} className="mb-1 block text-sm font-medium text-black">
        {props.label}
        {props.optional && <span className="font-normal text-gray-500"> (optional)</span>}
      </label>
      {props.children}
      {props.error && (
        <p id={`${props.id}-error`} className="mt-1 text-sm font-medium text-red-700">
          {props.error}
        </p>
      )}
    </div>
  );
}

/** A fresh form: new submission id, today's date, and the observer email remembered from last time. */
function freshForm(): FormValues {
  return {
    ...blankForm(),
    submissionId: crypto.randomUUID(),
    observationDate: todayIST(),
    observerEmail: localStorage.getItem(EMAIL_KEY) ?? "",
  };
}

function loadDraft(): FormValues | null {
  const raw = localStorage.getItem(DRAFT_KEY);
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw) as Partial<FormValues>;
    const blank = blankForm();
    return {
      ...blank,
      ...draft,
      ratings: { ...blank.ratings, ...draft.ratings },
      submissionId: draft.submissionId || crypto.randomUUID(),
    };
  } catch {
    localStorage.removeItem(DRAFT_KEY); // corrupt draft: drop it rather than crash the form
    return null;
  }
}

export default function ObservationForm({ allowedDomains }: { allowedDomains: string[] }) {
  const schema = useMemo(() => makeSchema(allowedDomains), [allowedDomains]);
  const emailPlaceholder = `name@${allowedDomains[0] === "*" ? "example.com" : allowedDomains[0]}`;
  const { register, control, handleSubmit, reset, setValue, getValues, subscribe, formState } = useForm<
    FormValues,
    unknown,
    Observation
  >({ resolver: zodResolver(schema), defaultValues: blankForm(), shouldFocusError: false });
  const { errors, isSubmitting, isSubmitted } = formState;

  const [restored, setRestored] = useState(false);
  const [today, setToday] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState<Observation | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Restore draft (or start fresh) after mount so server and client render the same markup.
  useEffect(() => {
    const draft = loadDraft();
    reset(draft ?? freshForm());
    // localStorage is only readable after mount; one extra render here is intended.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRestored(Boolean(draft));
    setToday(todayIST());
  }, [reset]);

  // Autosave on every user change, debounced.
  useEffect(() => {
    const unsubscribe = subscribe({
      formState: { values: true },
      callback: ({ values, name }) => {
      if (!name) return; // reset() fires with no name; nothing to save
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        try {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
          if (values.observerEmail) localStorage.setItem(EMAIL_KEY, values.observerEmail.trim().toLowerCase());
        } catch {
          // Storage full or blocked (private mode): the form still works, only the draft is lost.
        }
      }, SAVE_DEBOUNCE_MS);
      },
    });
    return () => {
      clearTimeout(saveTimer.current);
      unsubscribe();
    };
  }, [subscribe]);

  const ratings = useWatch({ control, name: "ratings" });
  const subject = useWatch({ control, name: "subject" });
  const priorityFocus = useWatch({ control, name: "priorityFocus" });

  const finalOf = (code: string) => ratings?.[code]?.finalRating ?? "";
  const doneCount = ALL_SUBDOMAINS.filter((s) => finalOf(s.code) !== "").length;
  const ratedSubs = ALL_SUBDOMAINS.filter((s) => !["", "not_observed"].includes(finalOf(s.code)));
  const ratedKey = ratedSubs.map((s) => s.code).join(",");

  // Priority focus must stay a rated sub-domain.
  useEffect(() => {
    if (priorityFocus && !ratedKey.split(",").includes(priorityFocus)) setValue("priorityFocus", "");
  }, [ratedKey, priorityFocus, setValue]);

  const domainProgress = RUBRIC.map((d) => ({
    code: d.code,
    title: d.title,
    total: d.subDomains.length,
    done: d.subDomains.filter((s) => finalOf(s.code) !== "").length,
  }));

  const jumpTo = (code: string) => {
    setCollapsed((c) => ({ ...c, [code]: false }));
    requestAnimationFrame(() => document.getElementById(`domain-${code}`)?.scrollIntoView({ behavior: "smooth" }));
  };

  const startNew = () => {
    clearTimeout(saveTimer.current);
    localStorage.removeItem(DRAFT_KEY);
    reset(freshForm());
    setRestored(false);
    setSubmitError("");
    setSubmitted(null);
    window.scrollTo(0, 0);
  };

  const onInvalid = (errs: FieldErrors<FormValues>) => {
    const badDomains = RUBRIC.filter((d) => d.subDomains.some((s) => errs.ratings?.[s.code])).map((d) => d.code);
    setCollapsed((c) => ({ ...c, ...Object.fromEntries(badDomains.map((k) => [k, false])) }));
    setTimeout(() => {
      const el = document.querySelector<HTMLElement>("[aria-invalid='true'], [data-error='true']");
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      (el.matches("input,select,textarea") ? el : el.querySelector<HTMLElement>("input"))?.focus({
        preventScroll: true,
      });
    }, 50);
  };

  // Double submits are blocked by the disabled button and, as a backstop, by submissionId idempotency in Code.gs.
  const onSubmit = async (data: Observation) => {
    setSubmitError("");
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !json?.ok) throw new Error(json?.error || "Could not submit. Your draft is saved, try again.");
      clearTimeout(saveTimer.current);
      localStorage.removeItem(DRAFT_KEY);
      localStorage.setItem(EMAIL_KEY, data.observerEmail);
      setSubmitted(data);
      window.scrollTo(0, 0);
    } catch (e) {
      setSubmitError(
        e instanceof TypeError
          ? "No connection. Your draft is saved, try again when you're back online."
          : e instanceof Error
            ? e.message
            : "Could not submit. Your draft is saved, try again.",
      );
    }
  };

  if (submitted) return <SuccessSummary data={submitted} onNew={startNew} />;

  const hasErrors = isSubmitted && Object.keys(errors).length > 0;

  return (
    <>
      <ProgressHeader done={doneCount} total={TOTAL} domains={domainProgress} onJump={jumpTo} />
      <form noValidate onSubmit={(e) => handleSubmit(onSubmit, onInvalid)(e)} className="mx-auto max-w-3xl space-y-6 px-4 py-6">
        {restored && (
          <div role="status" className="flex items-center justify-between gap-3 rounded-2xl bg-brand-yellow/40 px-4 py-2 text-sm text-black">
            <span>Draft restored</span>
            <button type="button" onClick={startNew} className="min-h-11 px-2 font-semibold underline">
              Clear
            </button>
          </div>
        )}

        <section aria-labelledby="details-heading" className="space-y-4 rounded-2xl bg-soft-white p-4">
          <h2 id="details-heading" className="font-display text-xl text-black">
            Observation details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="observerName" label="Observer name" error={errors.observerName?.message}>
              <input {...register("observerName")} {...a11y("observerName", errors.observerName?.message)} autoComplete="name" className={inputClass} />
            </Field>
            <Field id="observerEmail" label={`Observer ${emailLabel(allowedDomains)}`} error={errors.observerEmail?.message}>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={emailPlaceholder}
                {...register("observerEmail")}
                {...a11y("observerEmail", errors.observerEmail?.message)}
                className={inputClass}
              />
            </Field>
            <Field id="teacherName" label="Teacher observed — name" error={errors.teacherName?.message}>
              <input {...register("teacherName")} {...a11y("teacherName", errors.teacherName?.message)} className={inputClass} />
            </Field>
            <Field id="teacherEmail" label={`Teacher ${emailLabel(allowedDomains)}`} error={errors.teacherEmail?.message}>
              <input type="email" inputMode="email" autoComplete="off" placeholder={emailPlaceholder} {...register("teacherEmail")} {...a11y("teacherEmail", errors.teacherEmail?.message)} className={inputClass} />
            </Field>
            <Field id="school" label="School / campus" error={errors.school?.message}>
              <input {...register("school")} {...a11y("school", errors.school?.message)} className={inputClass} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field id="grade" label="Grade" error={errors.grade?.message}>
                <select {...register("grade")} {...a11y("grade", errors.grade?.message)} className={inputClass}>
                  <option value="">Select</option>
                  {GRADES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="section" label="Section" optional error={errors.section?.message}>
                <input maxLength={5} {...register("section")} {...a11y("section", errors.section?.message)} className={inputClass} />
              </Field>
            </div>
            <Field id="subject" label="Subject" error={errors.subject?.message}>
              <select {...register("subject")} {...a11y("subject", errors.subject?.message)} className={inputClass}>
                <option value="">Select</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            {subject === "Other" && (
              <Field id="subjectOther" label="Subject name" error={errors.subjectOther?.message}>
                <input {...register("subjectOther")} {...a11y("subjectOther", errors.subjectOther?.message)} className={inputClass} />
              </Field>
            )}
          </div>

          <Field id="lessonObjective" label="Lesson topic / objective as written" error={errors.lessonObjective?.message}>
            <textarea rows={2} {...register("lessonObjective")} {...a11y("lessonObjective", errors.lessonObjective?.message)} className={inputClass} />
          </Field>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <Field id="observationDate" label="Observation date" error={errors.observationDate?.message}>
                <input type="date" max={today || undefined} {...register("observationDate")} {...a11y("observationDate", errors.observationDate?.message)} className={inputClass} />
              </Field>
            </div>
            <Field id="startTime" label="Start time" optional error={errors.startTime?.message}>
              <input type="time" {...register("startTime")} {...a11y("startTime", errors.startTime?.message)} className={inputClass} />
            </Field>
            <Field id="endTime" label="End time" optional error={errors.endTime?.message}>
              <input type="time" {...register("endTime")} {...a11y("endTime", errors.endTime?.message)} className={inputClass} />
            </Field>
            <div className="col-span-2 sm:col-span-1">
              <Field id="studentsPresent" label="Students present" optional error={errors.studentsPresent?.message}>
                <input type="number" inputMode="numeric" min={0} max={80} {...register("studentsPresent")} {...a11y("studentsPresent", errors.studentsPresent?.message)} className={inputClass} />
              </Field>
            </div>
          </div>

          <fieldset
            data-error={errors.observationType ? "true" : undefined}
            aria-describedby={errors.observationType ? "observationType-error" : undefined}
          >
            <legend className="mb-1 text-sm font-medium text-black">Observation type</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {OBSERVATION_TYPES.map((t) => (
                <label key={t} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 has-[:checked]:border-brand has-[:checked]:bg-brand-cyan/15 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand">
                  <input type="radio" value={t} {...register("observationType")} className="h-4 w-4 accent-brand" />
                  <span className="text-sm">{t}</span>
                </label>
              ))}
            </div>
            {errors.observationType && (
              <p id="observationType-error" className="mt-1 text-sm font-medium text-red-700">
                {errors.observationType.message}
              </p>
            )}
          </fieldset>
        </section>

        {RUBRIC.map((d) => {
          const isOpen = !collapsed[d.code];
          return (
            <section key={d.code} id={`domain-${d.code}`} aria-labelledby={`domain-${d.code}-heading`} className="scroll-mt-36 space-y-3">
              <h2 id={`domain-${d.code}-heading`}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`domain-${d.code}-body`}
                  onClick={() => setCollapsed((c) => ({ ...c, [d.code]: isOpen }))}
                  className="flex min-h-11 w-full items-center justify-between gap-2 rounded-2xl bg-brand-cyan px-4 py-2 text-left text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  <span className="font-display text-lg">
                    {d.code} · {d.title}
                  </span>
                  <span aria-hidden className="text-sm">
                    {isOpen ? "▲" : "▼"}
                  </span>
                </button>
              </h2>
              <div id={`domain-${d.code}-body`} hidden={!isOpen} className="space-y-3">
                {d.note && <p className="px-1 text-sm italic text-gray-600">{d.note}</p>}
                {d.subDomains.map((s) => (
                  <SubDomainCard key={s.code} sub={s} control={control} register={register} setValue={setValue} getValues={getValues} />
                ))}
              </div>
            </section>
          );
        })}

        <section aria-labelledby="feedback-heading" className="space-y-4 rounded-2xl bg-soft-white p-4">
          <h2 id="feedback-heading" className="font-display text-xl text-black">
            Feedback
          </h2>
          <Field id="glows" label="Glows (strengths)" error={errors.glows?.message}>
            <textarea rows={3} {...register("glows")} {...a11y("glows", errors.glows?.message)} className={inputClass} />
          </Field>
          <Field id="grows" label="Grows (areas to improve)" error={errors.grows?.message}>
            <textarea rows={3} {...register("grows")} {...a11y("grows", errors.grows?.message)} className={inputClass} />
          </Field>
          <Field id="priorityFocus" label="Priority focus area" error={errors.priorityFocus?.message}>
            <select {...register("priorityFocus")} {...a11y("priorityFocus", errors.priorityFocus?.message)} className={inputClass}>
              <option value="">{ratedSubs.length ? "Select a rated sub-domain" : "Rate a sub-domain first"}</option>
              {ratedSubs.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} · {s.title}
                </option>
              ))}
            </select>
          </Field>
          <Field id="actionStep" label="Action step (one concrete, practiceable next step)" error={errors.actionStep?.message}>
            <textarea rows={2} {...register("actionStep")} {...a11y("actionStep", errors.actionStep?.message)} className={inputClass} />
          </Field>
          <Field id="followUpDate" label="Follow-up / debrief date" optional error={errors.followUpDate?.message}>
            <input type="date" {...register("followUpDate")} {...a11y("followUpDate", errors.followUpDate?.message)} className={inputClass} />
          </Field>
        </section>

        <div className="space-y-3 pb-10">
          {hasErrors && (
            <p role="alert" className="text-sm font-medium text-red-700">
              Some answers need attention. They are highlighted above.
            </p>
          )}
          {submitError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
              {submitError}
            </p>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-black bg-brand-orange px-6 font-bold text-black transition active:scale-[0.98] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            {isSubmitting && (
              <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
            )}
            {isSubmitting ? "Submitting…" : <>Submit observation <span aria-hidden>→</span></>}
          </button>
        </div>
      </form>
    </>
  );
}
