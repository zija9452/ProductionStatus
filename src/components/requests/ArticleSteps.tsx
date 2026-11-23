import type { Stage } from "@/lib/domain/article-flow";

const STEPS = ["Submitted", "Design", "Your review", "Approved"] as const;

/**
 * One article's steps for the customer (owner 2026-11-03: a tracker like shopping sites, on each article's card):
 * Submitted → Design → Your review → Approved; done steps ticked green, the current one lit. `started`: J&S has handed
 * the request on (until then the article is only submitted). `changesSent` (owner 2026-11-03): the customer asked
 * changes and J&S has not passed them on yet; the first step reads "Changes sent" and is current again.
 * Full width, bigger text (owner 2026-11-13).
 */
export function ArticleSteps({ stage, started, changesSent = false }: { stage: Stage | null; started: boolean; changesSent?: boolean }) {
  // 0 = submitted (or changes sent), 1 = in design, 2 = waiting for the customer's review, 4 = approved (all done).
  const at = stage === "approved" ? 4 : stage === "client" ? 2 : changesSent || !started ? 0 : 1;
  const steps = changesSent ? ["Changes sent", ...STEPS.slice(1)] : STEPS;
  return (
    <div className="flex w-full items-start" aria-label={`Status: ${at === 4 ? "Approved" : steps[at]}`}>
      {steps.map((label, k) => {
        const done = k < at || (k === 3 && at === 4);
        const cur = k === at;
        return (
          <div key={label} className="relative flex flex-1 flex-col items-center gap-1.5">
            {/* The line from the previous step: green once this step is reached. */}
            {k > 0 && <span aria-hidden className={`absolute top-[14px] right-1/2 h-[3px] w-full ${k <= at ? "bg-ok" : "bg-line"}`} />}
            <span className={`keep-round relative z-[1] grid size-8 place-items-center rounded-full border-2 text-sm font-bold ${
              done ? "border-ok bg-ok text-surface" : cur ? (k === 2 ? "border-info bg-info text-surface" : "border-brand bg-brand text-brand-ink") : "border-line bg-surface text-muted"}`}>
              {done ? "✓" : k + 1}
            </span>
            <span className={`text-center text-sm leading-tight ${cur ? "font-bold text-ink" : done ? "text-ink" : "text-muted"}`}>{label}</span>
          </div>
        );
      })}
    </div>
  );
}
