import type { Campaign } from "../types";

type StepState = "done" | "active" | "todo";

export default function CampaignProgress({ campaign }: { campaign: Campaign }) {
  const hasSource = campaign.fundingSources.length > 0;
  const hasDisbursement = campaign.disbursements.length > 0;

  const steps: { label: string; hint: string; state: StepState }[] = [
    {
      label: "Création",
      hint: "Campagne nommée",
      state: "done",
    },
    {
      label: "Financement",
      hint: hasSource
        ? `${campaign.fundingSources.length} bailleur(s)`
        : "Ajouter un bailleur",
      state: hasSource ? "done" : "active",
    },
    {
      label: "Décaissement",
      hint: hasDisbursement
        ? `${campaign.disbursements.length} décaissement(s)`
        : "Servir les producteurs",
      state: hasDisbursement ? "done" : hasSource ? "active" : "todo",
    },
    {
      label: "Suivi",
      hint: "Campagne en cours",
      state: hasDisbursement ? "active" : "todo",
    },
  ];

  return (
    <div className="card">
      <div className="label mb-3">Parcours de la campagne</div>
      <ol className="flex items-start gap-1 sm:gap-2">
        {steps.map((s, i) => (
          <li key={i} className="flex-1 flex items-start gap-2 sm:gap-3 min-w-0">
            <div className="flex flex-col items-center shrink-0">
              <Dot state={s.state} n={i + 1} />
              {i < steps.length - 1 && (
                <span className="hidden sm:block w-px flex-1 bg-line mt-1" />
              )}
            </div>
            <div className="min-w-0 pt-0.5">
              <div
                className={`text-xs sm:text-sm font-medium truncate ${
                  s.state === "todo" ? "text-muted" : "text-ink"
                }`}
              >
                {s.label}
              </div>
              <div className="text-[11px] text-muted truncate hidden sm:block">{s.hint}</div>
            </div>
            {i < steps.length - 1 && (
              <span className="sm:hidden flex-1 h-px bg-line mt-3" />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Dot({ state, n }: { state: StepState; n: number }) {
  const base = "w-7 h-7 rounded-full grid place-items-center text-xs font-semibold shrink-0";
  if (state === "done") {
    return <div className={`${base} bg-accent text-white`}>✓</div>;
  }
  if (state === "active") {
    return (
      <div className={`${base} bg-accentSoft text-accent ring-2 ring-accent`}>{n}</div>
    );
  }
  return <div className={`${base} bg-bg text-muted border border-line`}>{n}</div>;
}
