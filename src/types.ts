export type GuichetId =
  | "ebon"
  | "plan_affaire"
  | "ctb"
  | "cooperative"
  | "transition_eco"
  | "cta"
  | "ctd"
  | "investissement_vert"
  | "platdtd";

export const GUICHETS: { id: GuichetId; label: string }[] = [
  { id: "ebon", label: "EBON" },
  { id: "plan_affaire", label: "Plan d'affaire" },
  { id: "ctb", label: "CTB" },
  { id: "cooperative", label: "Coopérative" },
  { id: "transition_eco", label: "Transition écologique" },
  { id: "cta", label: "CTA" },
  { id: "ctd", label: "CTD" },
  { id: "investissement_vert", label: "Investissement vert" },
  { id: "platdtd", label: "PLATDTD" },
];

export type Genre = "F" | "H";

export type BailleurType = "international" | "etatique" | "prive" | "ong" | "autre";

export type Bailleur = {
  id: string;
  name: string;
  sigle?: string;
  type: BailleurType;
  pays?: string;
  contact?: string;
  email?: string;
  telephone?: string;
  notes?: string;
};

export const BAILLEUR_TYPES: { id: BailleurType; label: string }[] = [
  { id: "international", label: "International" },
  { id: "etatique", label: "Étatique" },
  { id: "prive", label: "Privé" },
  { id: "ong", label: "ONG" },
  { id: "autre", label: "Autre" },
];

// ====== Paramètres ======

export type Culture = "cacao" | "cafe";
export const CULTURES: { id: Culture; label: string }[] = [
  { id: "cacao", label: "Cacao" },
  { id: "cafe", label: "Café" },
];

// Répartition : liste des pourcentages (du `montant`) à verser, un par participation.
// Ex: [100] = versement unique ; [40, 20, 10] = règle classique sur 3 fois.
export type Parametre = {
  id: string;
  name: string;            // libellé du paramètre
  montant: number;         // montant de référence (100 %) par producteur
  culture: Culture;
  repartitions: number[];  // pourcentages par participation ; longueur = nombre de versements
};

export function maxIterations(p: Pick<Parametre, "repartitions">): number {
  return Math.max(1, p.repartitions.length);
}

export function pctFor(p: Pick<Parametre, "repartitions">, iter: number): number {
  return (p.repartitions[iter - 1] ?? 0) / 100;
}

export function fmtRepartition(p: Pick<Parametre, "repartitions">): string {
  if (p.repartitions.length === 0) return "—";
  if (p.repartitions.length === 1) return `Versement unique (${p.repartitions[0]} %)`;
  return p.repartitions.map((x) => `${x} %`).join(" → ");
}

// ====== Sources ======

export type FundingSource = {
  id: string;
  name: string;
  bailleurId?: string;
  allocations: Record<GuichetId, number>;
};

// ====== Producteurs / Décaissements / Campagnes ======

export type Producer = {
  id: string;
  name: string;
  genre: Genre;
  zone: string;
  participations: number;
};

export type Disbursement = {
  id: string;
  producerId: string;
  guichetId: GuichetId;
  sourceId: string;
  amount: number;
  iteration: number;
  at: number;
};

export type Campaign = {
  id: string;
  name: string;
  parametreId: string;
  createdAt: number;
  fundingSources: FundingSource[];
  disbursements: Disbursement[];
};

