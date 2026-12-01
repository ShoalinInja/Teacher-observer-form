import { Logo } from "./Logo";

type Props = {
  done: number;
  total: number;
  domains: { code: string; title: string; done: number; total: number }[];
  onJump: (code: string) => void;
};

export function ProgressHeader({ done, total, domains, onJump }: Props) {
  return (
    <header className="sticky top-0 z-10 border-b border-sand bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-3xl px-4 py-2">
        <div className="flex items-center gap-3">
          <Logo className="h-10 w-auto" />
          <h1 className="font-display text-lg leading-tight text-black">Classroom Observation</h1>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <div
            className="h-2 flex-1 overflow-hidden rounded-full bg-soft-white ring-1 ring-sand"
            role="progressbar"
            aria-label="Sub-domains rated"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={done}
          >
            <div className="h-full bg-brand-orange transition-[width]" style={{ width: `${(done / total) * 100}%` }} />
          </div>
          <p className="whitespace-nowrap text-sm text-gray-700" aria-live="polite">
            <strong className="text-black">{done}</strong> / {total} sub-domains rated
          </p>
        </div>
        <nav aria-label="Jump to domain" className="mt-2 flex gap-2">
          {domains.map((d) => (
            <button
              key={d.code}
              type="button"
              onClick={() => onJump(d.code)}
              title={d.title}
              className={`flex min-h-11 flex-1 flex-col items-center justify-center rounded-lg border text-xs font-semibold focus-visible:outline-2 focus-visible:outline-brand ${
                d.done === d.total ? "border-brand bg-brand-cyan/15 text-brand" : "border-line text-gray-800"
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
