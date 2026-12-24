import { today } from "../utils/date";
export interface Entity {
  id: string;
  name: string;
  begin?: string;
}
export interface Account extends Entity {
  bank: string;
  start: number;
  color: number;
  owner?: number;
  exclude?: boolean;
  archived?: boolean;
}
export interface Plan {
  sub?: string;
  id: string;
  m: string;
  kind: number;
  cat: string;
  value: number;
  day: number;
  rec: boolean;
  until?: string;
  fixed?: boolean;
  goal?: string;
  account?: string;
}
export interface Entry extends Entity {
  value: number;
  date: string;
  m: string;
  kind: number;
  cat: string;
  account: string;
  to: string;
  goal: string;
  debt: string;
  wait: boolean;
  notes?: string;
  sub?: string;
  interest?: number;
  created?: string;
  updated?: string;
  fixed?: boolean;
  pleasure?: boolean;
}
export interface Project extends Entity {
  start: number;
  target: number;
  date: string;
  account?: string;
  investment?: boolean;
  monthly?: number;
  rate?: number;
  day?: number;
}
export interface Book {
  profile: string;
  partner: string;
  couple: boolean;
  share: number;
  start: string;
  currency: string;
  custom: string[];
  tags: { name: string; icon: string; subs: string[] }[];
  accounts: Account[];
  tx: Entry[];
  plans: Plan[];
  goals: Project[];
  debts: Project[];
  reminders: (Entity & { date: string; value: number; done?: boolean })[];
}
export const blank = (): Book => ({
  profile: "Moi",
  partner: "Partenaire",
  share: 50,
  couple: false,
  start: today,
  currency: "EUR",
  custom: [],
  tags: [],
  accounts: [],
  tx: [],
  goals: [],
  debts: [],
  plans: [],
  reminders: [],
});
