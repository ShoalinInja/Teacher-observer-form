import { ALL_SUBDOMAINS, RUBRIC, ratingLabel } from "@/lib/rubric";
import type { Observation } from "@/lib/schema";
import { summarize } from "@/lib/scoring";
import { Logo } from "./Logo";

type Props = { data: Observation; onNew: () => void };

const fmt = (n: number | null) => (n === null ? "—" : n.toFixed(2));

export function SuccessSummary({ data, onNew }: Props) {
  const finals = Object.fromEntries(ALL_SUBDOMAINS.map((s) => [s.code, data.ratings[s.code]?.finalRating ?? ""]));
  const summary = summarize(finals);
  const focus = ALL_SUBDOMAINS.find((s) => s.code === data.priorityFocus);

  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Logo className="h-12 w-auto" />
      <div className="rounded-2xl bg-brand-cyan p-4 text-black" role="status">
        <h1 className="font-display text-2xl">Observation submitted</h1>
        <p className="text-sm">
          {data.teacherName} · {data.observationDate} · saved to the sheet.
        </p>
      </div>

      <section className="rounded-2xl bg-soft-white p-4">
        <h2 className="mb-3 font-semibold">Averages</h2>
        <dl className="grid grid-cols-5 gap-2 text-center text-sm">
          {RUBRIC.map((d) => (
            <div key={d.code}>
              <dt className="text-gray-600">{d.code}</dt>
              <dd className="font-semibold">{fmt(summary.domainAvg[d.code])}</dd>
            </div>
          ))}
          <div>
            <dt className="text-gray-600">Overall</dt>
            <dd className="font-bold text-brand">{fmt(summary.overallAvg)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-xs text-gray-600">
          {summary.ratedCount} rated · {summary.notObservedCount} not observed
        </p>
      </section>

      <section className="overflow-x-auto rounded-2xl bg-soft-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-white text-gray-700">
            <tr>
              <th className="px-3 py-2">Sub-domain</th>
              <th className="px-3 py-2">Rating</th>
              <th className="px-3 py-2 text-right">Score</th>
            </tr>
          </thead>
          <tbody>
            {ALL_SUBDOMAINS.map((s) => (
              <tr key={s.code} className="border-t border-sand">
                <td className="px-3 py-2">
                  <span className="font-semibold">{s.code}</span> {s.title}
                </td>
                <td className="px-3 py-2">{ratingLabel(finals[s.code])}</td>
                <td className="px-3 py-2 text-right">{summary.scores[s.code] ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-3 rounded-2xl bg-soft-white p-4 text-sm">
        <div>
          <h2 className="font-semibold">Glows</h2>
          <p className="whitespace-pre-wrap text-gray-800">{data.glows}</p>
        </div>
        <div>
          <h2 className="font-semibold">Grows</h2>
          <p className="whitespace-pre-wrap text-gray-800">{data.grows}</p>
        </div>
        <div>
          <h2 className="font-semibold">Priority focus</h2>
          <p>{focus ? `${focus.code} · ${focus.title}` : data.priorityFocus}</p>
        </div>
        <div>
          <h2 className="font-semibold">Action step</h2>
          <p className="whitespace-pre-wrap text-gray-800">{data.actionStep}</p>
        </div>
        {data.followUpDate && <p className="text-gray-700">Follow-up: {data.followUpDate}</p>}
      </section>

      <button
        type="button"
        onClick={onNew}
        className="min-h-12 w-full rounded-full border border-black bg-brand-orange px-6 font-bold text-black transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        Start new observation <span aria-hidden>→</span>
      </button>
    </main>
  );
}
