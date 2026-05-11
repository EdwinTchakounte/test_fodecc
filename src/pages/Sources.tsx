import { useState } from "react";
import { useStore } from "../store";
import { BAILLEUR_TYPES, type Bailleur, type BailleurType } from "../types";

type FormState = Omit<Bailleur, "id"> & { id?: string };

const empty: FormState = {
  name: "",
  sigle: "",
  type: "international",
  pays: "",
  contact: "",
  email: "",
  telephone: "",
  notes: "",
};

export default function Sources() {
  const { state, dispatch } = useStore();
  const bailleurs = state.bailleurs ?? [];
  const [editing, setEditing] = useState<FormState | null>(null);

  const submit = () => {
    if (!editing || !editing.name.trim()) return;
    if (editing.id) {
      dispatch({ type: "UPDATE_BAILLEUR", bailleur: { ...(editing as Bailleur) } });
    } else {
      dispatch({
        type: "ADD_BAILLEUR",
        bailleur: { ...empty, ...editing, id: `b_${Date.now()}` },
      });
    }
    setEditing(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Sources de financement</h1>
          <p className="text-sm text-muted mt-0.5">Catalogue des bailleurs réutilisables dans les campagnes</p>
        </div>
        {!editing && (
          <button className="btn-accent" onClick={() => setEditing({ ...empty })}>+ Nouvelle source</button>
        )}
      </div>

      {editing && (
        <div className="card space-y-3">
          <div className="font-medium">{editing.id ? "Modifier la source" : "Nouvelle source"}</div>

          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Nom complet *">
              <input
                autoFocus
                className="input"
                placeholder="Ex: Agence Française de Développement"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </Field>
            <Field label="Sigle">
              <input
                className="input"
                placeholder="Ex: AFD"
                value={editing.sigle ?? ""}
                onChange={(e) => setEditing({ ...editing, sigle: e.target.value })}
              />
            </Field>
            <Field label="Type">
              <select
                className="input"
                value={editing.type}
                onChange={(e) => setEditing({ ...editing, type: e.target.value as BailleurType })}
              >
                {BAILLEUR_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </Field>
            <Field label="Pays / Origine">
              <input
                className="input"
                placeholder="Ex: France"
                value={editing.pays ?? ""}
                onChange={(e) => setEditing({ ...editing, pays: e.target.value })}
              />
            </Field>
            <Field label="Personne de contact">
              <input
                className="input"
                placeholder="Ex: M. Dupont"
                value={editing.contact ?? ""}
                onChange={(e) => setEditing({ ...editing, contact: e.target.value })}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className="input"
                placeholder="contact@bailleur.org"
                value={editing.email ?? ""}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              />
            </Field>
            <Field label="Téléphone">
              <input
                className="input"
                placeholder="+237 ..."
                value={editing.telephone ?? ""}
                onChange={(e) => setEditing({ ...editing, telephone: e.target.value })}
              />
            </Field>
          </div>

          <Field label="Notes">
            <textarea
              className="input min-h-[80px]"
              placeholder="Informations complémentaires..."
              value={editing.notes ?? ""}
              onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
            />
          </Field>

          <div className="flex justify-end gap-2 pt-1">
            <button className="btn-ghost" onClick={() => setEditing(null)}>Annuler</button>
            <button className="btn-accent" onClick={submit} disabled={!editing.name.trim()}>
              {editing.id ? "Enregistrer" : "Ajouter"}
            </button>
          </div>
        </div>
      )}

      {bailleurs.length === 0 ? (
        <div className="card text-center py-10 text-muted text-sm">
          Aucune source de financement enregistrée.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {bailleurs.map((b) => (
            <div key={b.id} className="card">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-medium truncate">
                    {b.sigle ? `${b.sigle} — ` : ""}
                    {b.name}
                  </div>
                  <div className="text-xs text-muted mt-0.5">
                    {BAILLEUR_TYPES.find((t) => t.id === b.type)?.label}
                    {b.pays ? ` · ${b.pays}` : ""}
                  </div>
                </div>
                <span className="chip">{b.type}</span>
              </div>
              {(b.contact || b.email || b.telephone) && (
                <div className="text-xs text-muted mt-2 space-y-0.5">
                  {b.contact && <div>👤 {b.contact}</div>}
                  {b.email && <div className="truncate">✉️ {b.email}</div>}
                  {b.telephone && <div>☎ {b.telephone}</div>}
                </div>
              )}
              {b.notes && <div className="text-xs text-ink mt-2 line-clamp-2">{b.notes}</div>}
              <div className="flex gap-2 mt-3">
                <button className="text-xs text-accent hover:underline" onClick={() => setEditing({ ...b })}>
                  modifier
                </button>
                <button
                  className="text-xs text-muted hover:text-red-600"
                  onClick={() => {
                    if (confirm(`Supprimer "${b.name}" ?`)) {
                      dispatch({ type: "DELETE_BAILLEUR", id: b.id });
                    }
                  }}
                >
                  supprimer
                </button>
              </div>
            </div>
          ))}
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
