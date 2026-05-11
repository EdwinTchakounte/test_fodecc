import { useState } from "react";
import { useStore, emptyAllocations } from "../store";
import { GUICHETS, type Campaign, type FundingSource, type GuichetId } from "../types";
import { fmtMoney } from "../utils";

type Step = 1 | 2;

export default function AddSourceWizard({
  campaign,
  onCancel,
  onDone,
}: {
  campaign: Campaign;
  onCancel: () => void;
  onDone: () => void;
}) {
  const { state, dispatch } = useStore();
  const bailleurs = state.bailleurs ?? [];
  const [step, setStep] = useState<Step>(1);

  const [bailleurId, setBailleurId] = useState<string>("");
  const [customName, setCustomName] = useState("");
  const [allocations, setAllocations] = useState<Record<GuichetId, number>>(emptyAllocations());

  const totalAlloc = Object.values(allocations).reduce((a, b) => a + b, 0);
  const chosenName = bailleurId === "__custom__"
    ? customName
    : (() => {
        const b = bailleurs.find((x) => x.id === bailleurId);
        return b ? (b.sigle ? `${b.sigle} — ${b.name}` : b.name) : "";
      })();

  const submit = () => {
    const source: FundingSource = {
      id: `s_${Date.now()}`,
      name: chosenName,
      bailleurId: bailleurId === "__custom__" ? undefined : bailleurId,
      allocations,
    };
    dispatch({ type: "ADD_FUNDING_SOURCE", campaignId: campaign.id, source });
    onDone();
  };

  return (
    <div className="card space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <StepDot active={step === 1} done={step > 1} n={1} label="Source" />
          <span className="w-6 h-px bg-line" />
          <StepDot active={step === 2} done={false} n={2} label="Allocations" />
        </div>
        <button className="text-xs text-muted hover:text-ink" onClick={onCancel}>Annuler</button>
      </div>

      {step === 1 && (
        <div className="space-y-3">
          <div className="label">Choisir une source</div>
          {bailleurs.length === 0 ? (
            <div className="rounded-lg bg-bg border border-line p-3 text-sm text-muted">
              Aucune source enregistrée. Allez sur l'onglet <span className="text-ink font-medium">Sources</span> pour en créer une, ou saisissez un nom ci-dessous.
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
              autoFocus
              className="input"
              placeholder="Nom de la source"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
            />
          )}
          <div className="flex justify-end">
            <button
              className="btn-primary"
              disabled={!bailleurId || (bailleurId === "__custom__" && !customName.trim())}
              onClick={() => setStep(2)}
            >
              Suivant
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="label">Montant alloué par guichet</div>
              <div className="text-sm text-muted">Source : <span className="text-ink font-medium">{chosenName}</span></div>
            </div>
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
                  onChange={(e) =>
                    setAllocations({ ...allocations, [g.id]: Number(e.target.value) || 0 })
                  }
                />
              </label>
            ))}
          </div>

          <div className="flex justify-between">
            <button className="btn-ghost" onClick={() => setStep(1)}>Retour</button>
            <button className="btn-accent" onClick={submit} disabled={totalAlloc <= 0}>
              Ajouter la source
            </button>
          </div>
        </div>
      )}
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
