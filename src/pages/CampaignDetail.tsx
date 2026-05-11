import { useState } from "react";
import { Link } from "react-router-dom";
import { useCampaignParametre, useCurrentCampaign, useStore } from "../store";
import CagnotteBar from "../components/CagnotteBar";
import CampaignProgress from "../components/CampaignProgress";
import AddSourceWizard from "../components/AddSourceWizard";
import { fmtMoney } from "../utils";
import { CULTURES, GUICHETS, fmtRepartition } from "../types";

export default function CampaignDetail() {
  const c = useCurrentCampaign();
  const param = useCampaignParametre(c);
  const { dispatch } = useStore();
  const [adding, setAdding] = useState(false);

  if (!c) {
    return (
      <div className="card text-center py-12">
        <p className="text-muted mb-4">Aucune campagne sélectionnée.</p>
        <Link to="/" className="btn-accent">Retour aux campagnes</Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <Link to="/" className="text-xs text-muted hover:text-ink">← Toutes les campagnes</Link>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight mt-1 truncate">{c.name}</h1>
        </div>
        {!adding && (
          <button className="btn-accent" onClick={() => setAdding(true)}>+ Source</button>
        )}
      </div>

      {param && (
        <div className="card">
          <div className="label">Paramètre de la campagne</div>
          <div className="flex items-center justify-between mt-1 gap-3">
            <div className="min-w-0">
              <div className="font-medium truncate">{param.name}</div>
              <div className="text-xs text-muted mt-0.5">
                {CULTURES.find((cu) => cu.id === param.culture)?.label} · {fmtRepartition(param)}
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-sm font-semibold tabular-nums">{fmtMoney(param.montant)}</div>
              <div className="text-[11px] text-muted">référence</div>
            </div>
          </div>
        </div>
      )}

      <CampaignProgress campaign={c} />

      <CagnotteBar campaign={c} />

      {adding && (
        <AddSourceWizard
          campaign={c}
          onCancel={() => setAdding(false)}
          onDone={() => setAdding(false)}
        />
      )}

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Sources ({c.fundingSources.length})</h2>
          <Link to="/producteurs" className="text-sm text-accent">Aller aux producteurs →</Link>
        </div>

        {c.fundingSources.length === 0 ? (
          <div className="card text-center py-8 text-muted text-sm">
            Aucune source. Ajoutez-en une pour alimenter la cagnotte.
          </div>
        ) : (
          <div className="space-y-3">
            {c.fundingSources.map((s) => {
              const total = Object.values(s.allocations).reduce((a, b) => a + b, 0);
              return (
                <div key={s.id} className="card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{s.name}</div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-sm font-semibold tabular-nums">{fmtMoney(total)}</div>
                      <button
                        className="text-xs text-muted hover:text-red-600 mt-1"
                        onClick={() => dispatch({ type: "DELETE_FUNDING_SOURCE", campaignId: c.id, sourceId: s.id })}
                      >
                        supprimer
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mt-3">
                    {GUICHETS.map((g) => (
                      <div key={g.id} className="text-xs flex justify-between gap-2 px-2 py-1 rounded bg-bg">
                        <span className="text-muted truncate">{g.label}</span>
                        <span className="tabular-nums">{fmtMoney(s.allocations[g.id])}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {c.disbursements.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-medium">Décaissements ({c.disbursements.length})</h2>
          <div className="card divide-y divide-line">
            {c.disbursements.slice().reverse().map((d) => {
              const src = c.fundingSources.find((s) => s.id === d.sourceId);
              const guichet = GUICHETS.find((g) => g.id === d.guichetId);
              return (
                <div key={d.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <div className="truncate">
                      <span className="font-medium">{guichet?.label}</span>
                      <span className="text-muted"> · {src?.name}</span>
                    </div>
                    <div className="text-xs text-muted">Itération {d.iteration} · prod #{d.producerId}</div>
                  </div>
                  <div className="font-medium tabular-nums shrink-0">{fmtMoney(d.amount)}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
