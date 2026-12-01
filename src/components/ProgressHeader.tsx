type Props = {
  done: number;
  total: number;
  domains: { code: string; title: string; done: number; total: number }[];
  onJump: (code: string) => void;
};

export function ProgressHeader({ done, total, domains, onJump }: Props) {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-3xl px-4 py-2">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-base font-bold text-gray-900">Classroom Observation</h1>
          <p className="text-sm text-gray-700" aria-live="polite">
            <strong>{done}</strong> / {total} sub-domains rated
          </p>
        </div>
        <div
          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-200"
          role="progressbar"
          aria-label="Sub-domains rated"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <div className="h-full bg-indigo-600 transition-[width]" style={{ width: `${(done / total) * 100}%` }} />
        </div>
        <nav aria-label="Jump to domain" className="mt-2 flex gap-2">
          {domains.map((d) => (
            <button
              key={d.code}
              type="button"
              onClick={() => onJump(d.code)}
              title={d.title}
              className={`flex min-h-11 flex-1 flex-col items-center justify-center rounded-lg border text-xs font-semibold focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                d.done === d.total ? "border-indigo-600 bg-indigo-50 text-indigo-800" : "border-gray-300 text-gray-800"
              }`}
            >
              {d.code}
              <span className="font-normal text-gray-600">
                {d.done}/{d.total}
              </span>
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
