import { createContext, useContext, useEffect, useReducer, type ReactNode } from "react";
import {
  GUICHETS,
  maxIterations,
  pctFor,
  type Bailleur,
  type Campaign,
  type Disbursement,
  type FundingSource,
  type GuichetId,
  type Parametre,
  type Producer,
} from "./types";
import { MOCK_BAILLEURS, MOCK_PARAMETRES, MOCK_PRODUCERS } from "./mock";

const STORAGE_KEY = "fodecc.state.v2";

type State = {
  campaigns: Campaign[];
  currentCampaignId: string | null;
  producers: Producer[];
  bailleurs: Bailleur[];
  parametres: Parametre[];
};

type Action =
  | { type: "CREATE_CAMPAIGN"; name: string; parametreId: string; firstSource?: FundingSource }
  | { type: "SET_CURRENT"; campaignId: string }
  | { type: "DELETE_CAMPAIGN"; campaignId: string }
  | { type: "ADD_FUNDING_SOURCE"; campaignId: string; source: FundingSource }
  | { type: "DELETE_FUNDING_SOURCE"; campaignId: string; sourceId: string }
  | { type: "DISBURSE"; campaignId: string; producerId: string; guichetId: GuichetId; requested: number }
  | { type: "ADD_BAILLEUR"; bailleur: Bailleur }
  | { type: "UPDATE_BAILLEUR"; bailleur: Bailleur }
  | { type: "DELETE_BAILLEUR"; id: string }
  | { type: "ADD_PARAMETRE"; parametre: Parametre }
  | { type: "UPDATE_PARAMETRE"; parametre: Parametre }
  | { type: "DELETE_PARAMETRE"; id: string }
  | { type: "RESET" };

const emptyAllocations = () =>
  Object.fromEntries(GUICHETS.map((g) => [g.id, 0])) as Record<GuichetId, number>;

const seedState = (): State => ({
  campaigns: [],
  currentCampaignId: null,
  producers: MOCK_PRODUCERS,
  bailleurs: MOCK_BAILLEURS,
  parametres: MOCK_PARAMETRES,
});

function loadState(): State {
  if (typeof window === "undefined") return seedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw) as Partial<State>;
    const seed = seedState();
    const validParametres =
      Array.isArray(parsed.parametres) &&
      parsed.parametres.length > 0 &&
      parsed.parametres.every((p) => Array.isArray((p as Parametre).repartitions));
    return {
      campaigns: parsed.campaigns ?? seed.campaigns,
      currentCampaignId: parsed.currentCampaignId ?? seed.currentCampaignId,
      producers: parsed.producers && parsed.producers.length > 0 ? parsed.producers : seed.producers,
      bailleurs: parsed.bailleurs && parsed.bailleurs.length > 0 ? parsed.bailleurs : seed.bailleurs,
      parametres: validParametres ? (parsed.parametres as Parametre[]) : seed.parametres,
    };
  } catch {
    return seedState();
  }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "CREATE_CAMPAIGN": {
      const id = `c_${Date.now()}`;
      const c: Campaign = {
        id,
        name: action.name,
        parametreId: action.parametreId,
        createdAt: Date.now(),
        fundingSources: action.firstSource ? [action.firstSource] : [],
        disbursements: [],
      };
      return { ...state, campaigns: [c, ...state.campaigns], currentCampaignId: id };
    }
    case "SET_CURRENT":
      return { ...state, currentCampaignId: action.campaignId };
    case "DELETE_CAMPAIGN":
      return {
        ...state,
        campaigns: state.campaigns.filter((c) => c.id !== action.campaignId),
        currentCampaignId: state.currentCampaignId === action.campaignId ? null : state.currentCampaignId,
      };
    case "ADD_FUNDING_SOURCE":
      return {
        ...state,
        campaigns: state.campaigns.map((c) =>
          c.id === action.campaignId
            ? { ...c, fundingSources: [...c.fundingSources, action.source] }
            : c,
        ),
      };
    case "DELETE_FUNDING_SOURCE":
      return {
        ...state,
        campaigns: state.campaigns.map((c) =>
          c.id === action.campaignId
            ? {
                ...c,
                fundingSources: c.fundingSources.filter((s) => s.id !== action.sourceId),
              }
            : c,
        ),
      };
    case "DISBURSE": {
      const c = state.campaigns.find((x) => x.id === action.campaignId);
      const p = state.producers.find((x) => x.id === action.producerId);
      const param = c ? state.parametres.find((pp) => pp.id === c.parametreId) : null;
      if (!c || !p || !param) return state;

      const result = computeDisbursement(c, p, param, action.guichetId, action.requested);
      if (!result) return state;

      const dis: Disbursement = {
        id: `d_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        producerId: p.id,
        guichetId: action.guichetId,
        sourceId: result.source.id,
        amount: result.amount,
        iteration: result.iteration,
        at: Date.now(),
      };

      return {
        ...state,
        campaigns: state.campaigns.map((cc) =>
          cc.id === c.id ? { ...cc, disbursements: [...cc.disbursements, dis] } : cc,
        ),
        producers: state.producers.map((pp) =>
          pp.id === p.id ? { ...pp, participations: pp.participations + 1 } : pp,
        ),
      };
    }
    case "ADD_BAILLEUR":
      return { ...state, bailleurs: [action.bailleur, ...state.bailleurs] };
    case "UPDATE_BAILLEUR":
      return {
        ...state,
        bailleurs: state.bailleurs.map((b) => (b.id === action.bailleur.id ? action.bailleur : b)),
      };
    case "DELETE_BAILLEUR":
      return { ...state, bailleurs: state.bailleurs.filter((b) => b.id !== action.id) };
    case "ADD_PARAMETRE":
      return { ...state, parametres: [action.parametre, ...state.parametres] };
    case "UPDATE_PARAMETRE":
      return {
        ...state,
        parametres: state.parametres.map((p) => (p.id === action.parametre.id ? action.parametre : p)),
      };
    case "DELETE_PARAMETRE":
      return { ...state, parametres: state.parametres.filter((p) => p.id !== action.id) };
    case "RESET":
      return seedState();
    default:
      return state;
  }
}

// ====== Sélecteurs ======

export function getCagnotteByGuichet(c: Campaign): Record<GuichetId, number> {
  const total = emptyAllocations();
  for (const s of c.fundingSources) {
    for (const g of GUICHETS) {
      total[g.id] += s.allocations[g.id] ?? 0;
    }
  }
  for (const d of c.disbursements) {
    total[d.guichetId] -= d.amount;
  }
  return total;
}

export function getRemainingPerSource(c: Campaign, sourceId: string, guichet: GuichetId) {
  const s = c.fundingSources.find((x) => x.id === sourceId);
  if (!s) return 0;
  const allocated = s.allocations[guichet] ?? 0;
  const used = c.disbursements
    .filter((d) => d.sourceId === sourceId && d.guichetId === guichet)
    .reduce((sum, d) => sum + d.amount, 0);
  return Math.max(0, allocated - used);
}

// ====== Moteur d'allocation ======

type DisbursementResult = {
  source: FundingSource;
  amount: number;
  iteration: number;
};

export function computeDisbursement(
  c: Campaign,
  p: Producer,
  param: Parametre,
  guichet: GuichetId,
  requested: number,
): DisbursementResult | null {
  const maxIter = maxIterations(param);
  if (p.participations >= maxIter) return null;
  const iteration = p.participations + 1;

  // Plafond pour ce versement = montant * pourcentage de l'itération
  const plafond = param.montant * pctFor(param, iteration);

  for (const s of c.fundingSources) {
    const remaining = getRemainingPerSource(c, s.id, guichet);
    if (remaining <= 0) continue;
    const amount = Math.min(requested, remaining, plafond);
    if (amount <= 0) continue;
    return { source: s, amount, iteration };
  }
  return null;
}

// ====== Context ======

const Ctx = createContext<{
  state: State;
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota or serialization issue — silent
    }
  }, [state]);

  return <Ctx.Provider value={{ state, dispatch }}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}

export function useCurrentCampaign() {
  const { state } = useStore();
  return state.campaigns.find((c) => c.id === state.currentCampaignId) ?? null;
}

export function useCampaignParametre(c: Campaign | null) {
  const { state } = useStore();
  if (!c) return null;
  return state.parametres.find((p) => p.id === c.parametreId) ?? null;
}

export { emptyAllocations };
