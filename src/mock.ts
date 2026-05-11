import type { Bailleur, Parametre, Producer } from "./types";

export const MOCK_BAILLEURS: Bailleur[] = [
  { id: "afd",   name: "Agence Française de Développement", sigle: "AFD", type: "international", pays: "France" },
  { id: "bm",    name: "Banque Mondiale",                   sigle: "BM",  type: "international", pays: "USA" },
  { id: "ue",    name: "Union Européenne",                  sigle: "UE",  type: "international", pays: "Belgique" },
  { id: "bad",   name: "Banque Africaine de Développement", sigle: "BAD", type: "international", pays: "Côte d'Ivoire" },
  { id: "fida",  name: "Fonds International de Développement Agricole", sigle: "FIDA", type: "international", pays: "Italie" },
  { id: "fao",   name: "Organisation des Nations Unies pour l'alimentation", sigle: "FAO", type: "international", pays: "Italie" },
  { id: "kfw",   name: "Kreditanstalt für Wiederaufbau",    sigle: "KfW", type: "international", pays: "Allemagne" },
  { id: "usaid", name: "United States Agency for International Development", sigle: "USAID", type: "international", pays: "USA" },
  { id: "etat",  name: "Budget national",                   sigle: "État", type: "etatique" },
];

export const MOCK_PARAMETRES: Parametre[] = [
  { id: "param_cacao_std", name: "Cacao — 40-20-10", montant: 1_000_000, culture: "cacao", repartitions: [40, 20, 10] },
  { id: "param_cafe_std",  name: "Café — 40-20-10",  montant: 800_000,   culture: "cafe",  repartitions: [40, 20, 10] },
  { id: "param_cacao_one", name: "Cacao — Versement unique", montant: 500_000, culture: "cacao", repartitions: [100] },
  { id: "param_cafe_4x",   name: "Café — 4 versements",      montant: 800_000, culture: "cafe",  repartitions: [40, 30, 20, 10] },
];

export const MOCK_ZONES = [
  "Centre", "Littoral", "Ouest", "Nord", "Sud", "Est", "Adamaoua", "Extrême-Nord", "Sud-Ouest", "Nord-Ouest",
];

export const MOCK_PRODUCERS: Producer[] = [
  { id: "p1", name: "Awa Ndiaye",       genre: "F", zone: "Centre",        participations: 0 },
  { id: "p2", name: "Jean Mballa",      genre: "H", zone: "Littoral",      participations: 1 },
  { id: "p3", name: "Aïcha Diallo",     genre: "F", zone: "Ouest",         participations: 2 },
  { id: "p4", name: "Pierre Etoundi",   genre: "H", zone: "Sud",           participations: 0 },
  { id: "p5", name: "Marie Kouam",      genre: "F", zone: "Est",           participations: 1 },
  { id: "p6", name: "Samuel Tchakounte", genre: "H", zone: "Adamaoua",     participations: 0 },
  { id: "p7", name: "Fatou Bamba",      genre: "F", zone: "Nord",          participations: 0 },
  { id: "p8", name: "Joseph Onana",     genre: "H", zone: "Extrême-Nord",  participations: 2 },
];
