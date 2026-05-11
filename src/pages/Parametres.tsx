import { useState } from "react";
import { useStore } from "../store";
import { CULTURES, fmtRepartition, type Culture, type Parametre } from "../types";
import { fmtMoney } from "../utils";

type FormState = Omit<Parametre, "id"> & { id?: string };

const empty: FormState = {
  name: "",
  montant: 500_000,
  culture: "cacao",
  repartitions: [40, 20, 10],
};

export default function Parametres() {
  const { state, dispatch } = useStore();
  const parametres = state.parametres ?? [];
  const [editing, setEditing] = useState<FormState | null>(null);

  const valid =
    !!editing &&
    editing.name.trim().length > 0 &&
    editing.montant > 0 &&
    editing.repartitions.length > 0 &&
    editing.repartitions.every((x) => x > 0);

  const submit = () => {
    if (!editing || !valid) return;
    if (editing.id) {
      dispatch({ type: "UPDATE_PARAMETRE", parametre: editing as Parametre });
    } else {
      dispatch({
        type: "ADD_PARAMETRE",
        parametre: { ...empty, ...editing, id: `param_${Date.now()}` },
      });
    }
    setEditing(null);
  };

  const setRep = (i: number, v: number) => {
    if (!editing) return;
    const next = editing.repartitions.slice();
    next[i] = v;
    setEditing({ ...editing, repartitions: next });
  };
  const addRep = () => editing && setEditing({ ...editing, repartitions: [...editing.repartitions, 0] });
  const removeRep = (i: number) =>
    editing &&
    setEditing({ ...editing, repartitions: editing.repartitions.filter((_, idx) => idx !== i) });

  const totalPct = editing ? editing.repartitions.reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Paramètres</h1>
          <p className="text-sm text-muted mt-0.5">Modèles de règles (montant · culture · répartition)</p>
        </div>
        {!editing && (
          <button className="btn-accent" onClick={() => setEditing({ ...empty, repartitions: [...empty.repartitions] })}>+ Nouveau</button>
        )}
      </div>

      {editing && (
        <div className="card space-y-3">
          <div className="font-medium">{editing.id ? "Modifier le paramètre" : "Nouveau paramètre"}</div>

          <Field label="Libellé *">
            <input
              autoFocus
              className="input"
              placeholder="Ex: Cacao — 40-20-10"
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
            />
          </Field>

          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Montant de référence — 100 % (F)">
              <input
                type="number"
                min={0}
                step={10_000}
                className="input"
                value={editing.montant || ""}
                onChange={(e) => setEditing({ ...editing, montant: Number(e.target.value) || 0 })}
              />
            </Field>
            <Field label="Culture">
              <select
                className="input"
                value={editing.culture}
                onChange={(e) => setEditing({ ...editing, culture: e.target.value as Culture })}
              >
                {CULTURES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Répartition — pourcentage par versement">
            <div className="space-y-2">
              {editing.repartitions.map((v, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-xs text-muted w-20 shrink-0">Versement {i + 1}</span>
                  <div className="flex items-center gap-1 flex-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={5}
                      className="input flex-1"
                      value={v || ""}
                      placeholder="0"
                      onChange={(e) => setRep(i, Number(e.target.value) || 0)}
                    />
                    <span className="text-sm text-muted">%</span>
                  </div>
                  <span className="text-xs text-muted w-28 text-right tabular-nums shrink-0">
                    {fmtMoney((editing.montant * v) / 100)}
                  </span>
                  <button
                    type="button"
                    className="text-muted hover:text-red-600 disabled:opacity-30 px-1"
                    disabled={editing.repartitions.length <= 1}
                    onClick={() => removeRep(i)}
                    aria-label="Retirer ce versement"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <div className="flex items-center justify-between pt-1">
                <button type="button" className="text-sm text-accent hover:underline" onClick={addRep}>
                  + Ajouter un versement
                </button>
                <span className="text-xs text-muted">
                  {editing.repartitions.length} versement{editing.repartitions.length > 1 ? "s" : ""} · cumul {totalPct} %
                </span>
              </div>
            </div>
          </Field>

          <div className="flex justify-end gap-2 pt-1">
            <button className="btn-ghost" onClick={() => setEditing(null)}>Annuler</button>
            <button className="btn-accent" onClick={submit} disabled={!valid}>
              {editing.id ? "Enregistrer" : "Ajouter"}
            </button>
          </div>
        </div>
      )}

      {parametres.length === 0 ? (
        <div className="card text-center py-10 text-muted text-sm">
          Aucun paramètre enregistré.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {parametres.map((p) => {
            const culture = CULTURES.find((c) => c.id === p.culture);
            return (
              <div key={p.id} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium truncate">{p.name}</div>
                    <div className="text-xs text-muted mt-0.5">
                      {culture?.label} · {p.repartitions.length} versement{p.repartitions.length > 1 ? "s" : ""}
                    </div>
                    <div className="text-xs text-muted mt-0.5">{fmtRepartition(p)}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-semibold tabular-nums">{fmtMoney(p.montant)}</div>
                    <div className="text-[11px] text-muted">référence</div>
                  </div>
                </div>
                <div className="flex gap-2 mt-3">
                  <button className="text-xs text-accent hover:underline" onClick={() => setEditing({ ...p, repartitions: [...p.repartitions] })}>
                    modifier
                  </button>
                  <button
                    className="text-xs text-muted hover:text-red-600"
                    onClick={() => {
                      if (confirm(`Supprimer "${p.name}" ?`)) {
                        dispatch({ type: "DELETE_PARAMETRE", id: p.id });
                      }
                    }}
                  >
                    supprimer
                  </button>
                </div>
              </div>
            );
          })}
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
