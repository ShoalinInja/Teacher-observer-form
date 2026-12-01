"use client";

import { memo, useEffect, useRef } from "react";
import { useFormState, useWatch, type Control, type UseFormReturn } from "react-hook-form";
import type { SubDomain, StatementStatus } from "@/lib/rubric";
import type { FormValues, Observation } from "@/lib/schema";
import { suggestRating } from "@/lib/scoring";
import { RatingPicker } from "./RatingPicker";
import { StatementToggle } from "./StatementToggle";

type Props = {
  sub: SubDomain;
  control: Control<FormValues, unknown, Observation>;
  register: UseFormReturn<FormValues, unknown, Observation>["register"];
  setValue: UseFormReturn<FormValues, unknown, Observation>["setValue"];
  getValues: UseFormReturn<FormValues, unknown, Observation>["getValues"];
};

const textareaClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base focus:outline-2 focus:outline-indigo-600";

function SubDomainCardImpl({ sub, control, register, setValue, getValues }: Props) {
  const base = `ratings.${sub.code}` as const;
  const values = useWatch({ control, name: base });
  const { errors, isSubmitted } = useFormState({ control, name: base });

  const statuses = sub.statements.map((st) => (values?.statuses?.[st.id] ?? "") as StatementStatus | "");
  const suggested = suggestRating(statuses);
  const finalRating = values?.finalRating ?? "";

  // Pre-fill the final rating with the suggestion, but never overwrite a rating the observer chose themselves.
  const prevSuggested = useRef(suggested);
  useEffect(() => {
    const prev = prevSuggested.current;
    prevSuggested.current = suggested;
    if (prev === suggested) return;
    const current = getValues(`${base}.finalRating`);
    if (current === "" || current === prev) {
      setValue(`${base}.finalRating`, suggested ?? "", { shouldDirty: true, shouldValidate: isSubmitted });
    }
  }, [suggested, base, getValues, setValue, isSubmitted]);

  const showOverride =
    suggested !== null && finalRating !== "" && finalRating !== "not_observed" && finalRating !== suggested;
  const ratingError = errors.ratings?.[sub.code]?.finalRating?.message;
  const id = `sd-${sub.code}`;

  return (
    <fieldset id={id} className="scroll-mt-32 space-y-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <legend className="sr-only">
        {sub.code} {sub.title}
      </legend>
      <div aria-hidden className="flex items-start gap-2">
        <span className="mt-0.5 rounded bg-gray-900 px-1.5 py-0.5 text-xs font-bold text-white">{sub.code}</span>
        <h3 className="flex-1 font-semibold text-gray-900">{sub.title}</h3>
        {sub.new && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-semibold text-amber-800">New</span>}
      </div>

      {sub.statements.map((st) => (
        <StatementToggle key={st.id} statement={st} field={register(`${base}.statuses.${st.id}`)} />
      ))}

      {sub.lookFors && (
        <details className="rounded-lg bg-gray-50 px-3 text-sm text-gray-700">
          <summary className="flex min-h-11 cursor-pointer items-center font-medium text-indigo-700">
            Show examples
          </summary>
          <p className="pb-3">{sub.lookFors}</p>
        </details>
      )}

      <div>
        <label htmlFor={`${id}-evidence`} className="mb-1 block text-sm font-medium text-gray-900">
          Evidence <span className="font-normal text-gray-500">(what did the teacher/students say or do?)</span>
        </label>
        <textarea
          id={`${id}-evidence`}
          rows={2}
          placeholder={`e.g. "T: 'Turn to your partner and explain step 2.' 22/28 students discussed."`}
          className={textareaClass}
          {...register(`${base}.evidence`)}
        />
      </div>

      <RatingPicker
        id={`${id}-rating`}
        field={register(`${base}.finalRating`)}
        value={finalRating}
        suggested={suggested}
        error={ratingError}
      />

      {showOverride && (
        <div>
          <label htmlFor={`${id}-override`} className="mb-1 block text-sm font-medium text-gray-900">
            Reason for override <span className="font-normal text-gray-500">(optional)</span>
          </label>
          <textarea id={`${id}-override`} rows={2} className={textareaClass} {...register(`${base}.overrideReason`)} />
        </div>
      )}
    </fieldset>
  );
}

export const SubDomainCard = memo(SubDomainCardImpl);
