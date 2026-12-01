import type { UseFormRegisterReturn } from "react-hook-form";
import { RATINGS, ratingLabel } from "@/lib/rubric";

type Props = {
  id: string;
  field: UseFormRegisterReturn;
  value: string;
  suggested: string | null;
  error?: string;
};

export function RatingPicker({ id, field, value, suggested, error }: Props) {
  const errorId = `${id}-error`;
  const selected = RATINGS.find((r) => r.value === value);

  return (
    <fieldset
      data-error={error ? "true" : undefined}
      aria-describedby={error ? errorId : undefined}
      className="space-y-2"
    >
      <legend className="flex w-full flex-wrap items-center justify-between gap-2 text-sm font-semibold text-gray-900">
        <span>Final rating</span>
        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
          Suggested: {suggested ? ratingLabel(suggested) : "mark every statement"}
        </span>
      </legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {RATINGS.map((r) => (
          <label key={r.value} title={r.descriptor} className="relative flex">
            <input type="radio" value={r.value} {...field} className="peer sr-only" />
            <span
              className={`flex min-h-11 w-full cursor-pointer flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-center text-sm font-medium text-gray-800 peer-checked:border-indigo-600 peer-checked:bg-indigo-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-600 ${
                r.value === suggested ? "border-indigo-400 border-dashed" : "border-gray-300"
              } ${error ? "border-red-500" : ""}`}
            >
              {r.label}
              {r.score && <span className="text-xs opacity-75">{r.score}</span>}
            </span>
          </label>
        ))}
      </div>
      {selected && <p className="text-xs text-gray-600">{selected.descriptor}</p>}
      {error && (
        <p id={errorId} className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
