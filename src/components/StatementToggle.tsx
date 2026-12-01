import type { UseFormRegisterReturn } from "react-hook-form";
import { STATEMENT_STATUSES, type Statement } from "@/lib/rubric";

type Props = { statement: Statement; field: UseFormRegisterReturn };

export function StatementToggle({ statement, field }: Props) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm leading-snug text-gray-800">
        <span className="font-semibold">{statement.id}.</span> {statement.text}
      </legend>
      <div className="grid grid-cols-3 overflow-hidden rounded-lg border border-gray-300">
        {STATEMENT_STATUSES.map((s, i) => (
          <label key={s.value} className={`relative flex ${i > 0 ? "border-l border-gray-300" : ""}`}>
            <input type="radio" value={s.value} {...field} className="peer sr-only" />
            <span className="flex min-h-11 w-full cursor-pointer items-center justify-center px-1 py-2 text-center text-xs font-medium leading-tight text-gray-700 peer-checked:bg-indigo-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-4 peer-focus-visible:outline-indigo-600 peer-checked:peer-focus-visible:outline-white sm:text-sm">
              {s.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
