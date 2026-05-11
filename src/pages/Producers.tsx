import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStore, useCurrentCampaign, useCampaignParametre, computeDisbursement } from "../store";
import { GUICHETS, fmtRepartition, maxIterations, type GuichetId, type Producer } from "../types";
import { fmtMoney } from "../utils";

export default function Producers() {
  const { state, dispatch } = useStore();
  const c = useCurrentCampaign();
  const param = useCampaignParametre(c);
  const [open, setOpen] = useState<Producer | null>(null);

  if (!c) {
    return (
      <div className="card text-center py-12">
        <p className="text-muted mb-4">Aucune campagne active.</p>
        <Link to="/" className="btn-accent">Choisir une campagne</Link>
      </div>
    );
  }

  const maxIter = param ? maxIterations(param) : 1;
  const repLabel = param ? fmtRepartition(param) : "—";

  return (
    <div className="space-y-5">
      <div>
        <Link to="/campagne" className="text-xs text-muted hover:text-ink">← {c.name}</Link>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight mt-1">Producteurs</h1>
        <p className="text-sm text-muted mt-0.5">Répartition : {repLabel} · max {maxIter} participation{maxIter > 1 ? "s" : ""}</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {state.producers.map((p) => (
          <button
            key={p.id}
            className="card text-left hover:border-accent transition disabled:opacity-50"
            disabled={p.participations >= maxIter}
            onClick={() => setOpen(p)}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="font-medium truncate">{p.name}</div>
                <div className="text-xs text-muted mt-0.5">
                  {p.genre === "F" ? "Femme" : "Homme"} · {p.zone}
                </div>
              </div>
              <span className="chip">
                {p.participations}/{maxIter}
              </span>
            </div>
            <div className="flex gap-1 mt-3">
              {Array.from({ length: maxIter }).map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${
                    i < p.participations ? "bg-accent" : "bg-line"
                  }`}
                />
              ))}
            </div>
            {p.participations >= maxIter && (
              <div className="text-xs text-muted mt-2">Plafond atteint</div>
            )}
          </button>
        ))}
      </div>

      {open && (
        <DisbursementModal
          producer={open}
          campaignId={c.id}
          onClose={() => setOpen(null)}
          onSubmit={(guichet, requested) => {
            dispatch({
              type: "DISBURSE",
              campaignId: c.id,
              producerId: open.id,
              guichetId: guichet,
              requested,
            });
            setOpen(null);
          }}
        />
      )}
    </div>
  );
}

function DisbursementModal({
  producer,
  campaignId,
  onClose,
  onSubmit,
}: {
  producer: Producer;
  campaignId: string;
  onClose: () => void;
  onSubmit: (g: GuichetId, requested: number) => void;
}) {
  const { state } = useStore();
  const c = state.campaigns.find((x) => x.id === campaignId)!;
  const param = state.parametres.find((p) => p.id === c.parametreId);
  const [guichet, setGuichet] = useState<GuichetId>(GUICHETS[0].id);
  const [requested, setRequested] = useState<number>(param?.montant ?? 500_000);

  const preview = useMemo(
    () => (param ? computeDisbursement(c, producer, param, guichet, requested) : null),
    [c, producer, param, guichet, requested],
  );

  const maxIter = param ? maxIterations(param) : 1;

  return (
    <div className="fixed inset-0 z-30 bg-black/40 grid place-items-end sm:place-items-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 space-y-4 max-h-[90vh] overflow-auto">
        <div className="flex items-start justify-between">
          <div>
            <div className="font-semibold">{producer.name}</div>
            <div className="text-xs text-muted">
              {producer.genre === "F" ? "Femme" : "Homme"} · {producer.zone} · participation {producer.participations + 1}/{maxIter}
            </div>
          </div>
          <button className="text-muted hover:text-ink" onClick={onClose}>✕</button>
        </div>

        <div>
          <div className="label mb-1">Guichet</div>
          <select className="input" value={guichet} onChange={(e) => setGuichet(e.target.value as GuichetId)}>
            {GUICHETS.map((g) => (
              <option key={g.id} value={g.id}>{g.label}</option>
            ))}
          </select>
        </div>

        <div>
          <div className="label mb-1">Montant demandé (F)</div>
          <input
            type="number"
            min={0}
            step={10_000}
            className="input"
            value={requested}
            onChange={(e) => setRequested(Number(e.target.value) || 0)}
          />
        </div>

        <div className="rounded-lg bg-bg border border-line p-3 text-sm">
          {preview ? (
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-muted">Source retenue</span>
                <span className="font-medium">{preview.source.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Itération</span>
                <span>{preview.iteration} / {maxIter}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Montant attribué</span>
                <span className="font-semibold tabular-nums">{fmtMoney(preview.amount)}</span>
              </div>
            </div>
          ) : (
            <div className="text-muted">
              Aucune source disponible pour ce guichet.
              <div className="text-xs mt-1">Le producteur sera servi quand une nouvelle source abondera.</div>
            </div>
          )}
        </div>

        <div className="flex gap-2 justify-end">
          <button className="btn-ghost" onClick={onClose}>Annuler</button>
          <button
            className="btn-accent"
            disabled={!preview}
            onClick={() => onSubmit(guichet, requested)}
          >
            Décaisser
          </button>
        </div>
      </div>
    </div>
  );
}
