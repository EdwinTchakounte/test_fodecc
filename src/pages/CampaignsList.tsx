import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useStore, getCagnotteByGuichet, emptyAllocations } from "../store";
import { fmtMoney } from "../utils";
import { CULTURES, fmtRepartition, GUICHETS, type FundingSource, type GuichetId } from "../types";

type Step = 1 | 2 | 3;

export default function CampaignsList() {
  const { state, dispatch } = useStore();
  const [opening, setOpening] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Campagnes</h1>
          <p className="text-sm text-muted mt-0.5">Créez et gérez vos campagnes de subvention</p>
        </div>
        {!opening && (
          <button className="btn-accent" onClick={() => setOpening(true)}>+ Nouvelle</button>
        )}
      </div>

      {opening && (
        <CreateCampaignWizard
          onCancel={() => setOpening(false)}
          onCreated={() => {
            setOpening(false);
            setTimeout(() => navigate("/campagne"), 0);
          }}
        />
      )}

      {state.campaigns.length === 0 ? (
        <div className="card text-center py-10">
          <div className="text-muted">Aucune campagne pour le moment.</div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {state.campaigns.map((c) => {
            const cagnotte = getCagnotteByGuichet(c);
            const total = Object.values(cagnotte).reduce((a, b) => a + b, 0);
            const param = state.parametres.find((p) => p.id === c.parametreId);
            return (
              <button
                key={c.id}
                className="card text-left hover:border-accent transition"
                onClick={() => {
                  dispatch({ type: "SET_CURRENT", campaignId: c.id });
                  navigate("/campagne");
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{c.name}</div>
                    <div className="text-xs text-muted mt-0.5">
                      {param ? `${CULTURES.find((cu) => cu.id === param.culture)?.label} · ${fmtRepartition(param)}` : "—"}
                    </div>
                    <div className="text-xs text-muted mt-0.5">
                      {c.fundingSources.length} source(s) · {c.disbursements.length} décaissement(s)
                    </div>
                  </div>
                  <span className="chip shrink-0">{fmtMoney(total)}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CreateCampaignWizard({ onCancel, onCreated }: { onCancel: () => void; onCreated: () => void }) {
  const { state, dispatch } = useStore();
  const bailleurs = state.bailleurs ?? [];
  const parametres = state.parametres ?? [];
  const [step, setStep] = useState<Step>(1);

  const [name, setName] = useState("");
  const [parametreId, setParametreId] = useState("");
  const [bailleurId, setBailleurId] = useState("");
  const [customName, setCustomName] = useState("");
  const [allocations, setAllocations] = useState<Record<GuichetId, number>>(emptyAllocations());

  const param = parametres.find((p) => p.id === parametreId);
  const totalAlloc = Object.values(allocations).reduce((a, b) => a + b, 0);
  const sourceName = bailleurId === "__custom__"
    ? customName
    : (() => {
        const b = bailleurs.find((x) => x.id === bailleurId);
        return b ? (b.sigle ? `${b.sigle} — ${b.name}` : b.name) : "";
      })();

  const submit = () => {
    if (!name.trim() || !parametreId || !bailleurId || totalAlloc <= 0) return;
    if (bailleurId === "__custom__" && !customName.trim()) return;
    const firstSource: FundingSource = {
      id: `s_${Date.now()}`,
      name: sourceName,
      bailleurId: bailleurId === "__custom__" ? undefined : bailleurId,
      allocations,
    };
    dispatch({ type: "CREATE_CAMPAIGN", name: name.trim(), parametreId, firstSource });
    onCreated();
  };

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StepDot active={step === 1} done={step > 1} n={1} label="Campagne" />
          <span className="w-6 h-px bg-line" />
          <StepDot active={step === 2} done={step > 2} n={2} label="Paramètre" />
          <span className="w-6 h-px bg-line" />
          <StepDot active={step === 3} done={false} n={3} label="Source" />
        </div>
        <button className="text-xs text-muted hover:text-ink" onClick={onCancel}>Annuler</button>
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <Field label="Nom de la campagne *">
            <input
              autoFocus
              className="input"
              placeholder="Ex: Campagne Cacao 2026"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && name.trim() && setStep(2)}
            />
          </Field>
          <div className="flex justify-end">
            <button className="btn-primary" disabled={!name.trim()} onClick={() => setStep(2)}>
              Suivant
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <div className="label">Choisir un paramètre</div>
          {parametres.length === 0 ? (
            <div className="rounded-lg bg-bg border border-line p-3 text-sm text-muted">
              Aucun paramètre. <Link to="/parametres" className="text-accent underline">Créer un paramètre</Link>.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-2">
              {parametres.map((p) => {
                const culture = CULTURES.find((c) => c.id === p.culture);
                return (
                  <button
                    key={p.id}
                    onClick={() => setParametreId(p.id)}
                    className={`text-left rounded-lg border px-3 py-2.5 transition ${
                      parametreId === p.id ? "border-accent bg-accentSoft" : "border-line bg-white hover:border-ink/30"
                    }`}
                  >
                    <div className="font-medium text-sm truncate">{p.name}</div>
                    <div className="text-xs text-muted mt-0.5">{culture?.label} · {fmtRepartition(p)}</div>
                    <div className="text-xs font-medium tabular-nums mt-1">{fmtMoney(p.montant)}</div>
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex justify-between">
            <button className="btn-ghost" onClick={() => setStep(1)}>Retour</button>
            <button className="btn-primary" disabled={!parametreId} onClick={() => setStep(3)}>
              Suivant
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-3">
          <div className="label">Première source de financement</div>
          {bailleurs.length === 0 ? (
            <div className="rounded-lg bg-bg border border-line p-3 text-sm text-muted">
              Aucune source. <Link to="/sources" className="text-accent underline">Créer une source</Link> ou saisir un nom ci-dessous.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-2">
              {bailleurs.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBailleurId(b.id)}
                  className={`text-left rounded-lg border px-3 py-2.5 text-sm transition ${
                    bailleurId === b.id ? "border-accent bg-accentSoft" : "border-line bg-white hover:border-ink/30"
                  }`}
                >
                  <div className="font-medium truncate">
                    {b.sigle ? `${b.sigle} — ` : ""}{b.name}
                  </div>
                  {b.pays && <div className="text-xs text-muted">{b.pays}</div>}
                </button>
              ))}
            </div>
          )}
          <button
            onClick={() => setBailleurId("__custom__")}
            className={`w-full text-left rounded-lg border px-3 py-2.5 text-sm transition ${
              bailleurId === "__custom__" ? "border-accent bg-accentSoft" : "border-line bg-white hover:border-ink/30"
            }`}
          >
            + Autre source (saisir le nom)
          </button>
          {bailleurId === "__custom__" && (
            <input
              className="input"
              placeholder="Nom de la source"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
          )}

          {bailleurId && (
            <>
              <div className="flex items-center justify-between pt-1">
                <div className="text-sm text-muted">Allocation par guichet pour <span className="text-ink font-medium">{sourceName}</span></div>
                <div className="text-right">
                  <div className="label">Total</div>
                  <div className="font-semibold tabular-nums">{fmtMoney(totalAlloc)}</div>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {GUICHETS.map((g) => (
                  <label key={g.id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-white px-3 py-2">
                    <span className="text-sm flex-1 min-w-0 truncate">{g.label}</span>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      className="w-32 text-right tabular-nums bg-transparent outline-none"
                      value={allocations[g.id] || ""}
                      placeholder="0"
                      onChange={(e) => setAllocations({ ...allocations, [g.id]: Number(e.target.value) || 0 })}
                    />
                  </label>
                ))}
              </div>
            </>
          )}

          <div className="flex justify-between pt-1">
            <button className="btn-ghost" onClick={() => setStep(2)}>Retour</button>
            <button
              className="btn-accent"
              disabled={
                !bailleurId ||
                (bailleurId === "__custom__" && !customName.trim()) ||
                totalAlloc <= 0 ||
                !param
              }
              onClick={submit}
            >
              Créer la campagne
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="label mb-1">{label}</div>
      {children}
    </div>
  );
}

function StepDot({ n, label, active, done }: { n: number; label: string; active: boolean; done: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <div
        className={`w-6 h-6 rounded-full grid place-items-center text-[11px] font-semibold ${
          active ? "bg-accent text-white" : done ? "bg-accentSoft text-accent" : "bg-bg text-muted border border-line"
        }`}
      >
        {done ? "✓" : n}
      </div>
      <span className={`text-xs ${active ? "text-ink font-medium" : "text-muted"} hidden sm:inline`}>{label}</span>
    </div>
  );
}
