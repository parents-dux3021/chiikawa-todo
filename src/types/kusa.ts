export type PartnerId = "mochi" | "pudding" | "master";

export type QuestType = "weeding" | "subjugation";

export type QuestFilter = "all" | QuestType;

export interface PartnerMeta {
  id: PartnerId;
  name: string;
  role: string;
  badgeText: string;
  passiveTitle: string;
  passiveDesc: string;
  image: string;
  alt: string;
  idleLines: string[];
  completeWeeding: string;
  completeSubjugation: string;
  shopGreeting: string;
  snackReaction: string;
  statusLine: string;
}

export interface QuestItem {
  id: number;
  title: string;
  type: QuestType;
  reward: number;
  meta: string;
  done: boolean;
  lastEarnedAmount?: number;
}

export interface SnackItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  bondGain: number;
  image: string;
  alt: string;
}

export interface CustomRewardItem {
  id: number;
  title: string;
  cost: number;
  createdAt: string;
}

export interface RedeemRecord {
  id: number;
  title: string;
  cost: number;
  kind: "snack" | "custom";
  at: string;
}

export interface RankStep {
  level: number;
  label: string;
  shortLabel: string;
  title: string;
  targetCoins: number;
  description: string;
}

export interface AppState {
  currentPartner: PartnerId;
  coins: number;
  todayEarned: number;
  todayCompletedCount: number;
  weedingStreak: number;
  totalEarned: number;
  bondPoints: number;
  rankIndex: number;
  lastActiveDate: string;
  quests: QuestItem[];
  customRewards: CustomRewardItem[];
  redeemHistory: RedeemRecord[];
}
