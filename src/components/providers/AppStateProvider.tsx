"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  INITIAL_STATE,
  PARTNERS,
  RANK_STEPS,
  SNACK_ITEMS,
  getNowIso,
  getTodayDateKey,
} from "@/lib/constants";
import type { AppState, PartnerId, QuestType } from "@/types/kusa";

interface AppStateContextValue {
  state: AppState;
  customSpeech: string | null;
  setPartner: (id: PartnerId) => void;
  cheerPartner: () => void;
  addQuest: (
    title: string,
    type: QuestType,
    reward?: number,
    meta?: string
  ) => void;
  toggleQuest: (id: number) => void;
  deleteQuest: (id: number) => void;
  buySnack: (snackId: string) => boolean;
  addCustomReward: (title: string, cost: number) => void;
  buyCustomReward: (rewardId: number) => boolean;
  deleteCustomReward: (rewardId: number) => void;
  promoteRank: () => boolean;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function normalizeDailyState(state: AppState): AppState {
  const todayKey = getTodayDateKey();
  if (state.lastActiveDate === todayKey) return state;
  return {
    ...state,
    todayEarned: 0,
    todayCompletedCount: 0,
    lastActiveDate: todayKey,
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [customSpeech, setCustomSpeech] = useState<string | null>(null);
  const stateRef = useRef<AppState>(state);

  const commitState = useCallback((updater: (prev: AppState) => AppState) => {
    const base = normalizeDailyState(stateRef.current);
    const next = updater(base);
    stateRef.current = next;
    setState(next);
    return next;
  }, []);

  const setPartner = useCallback(
    (id: PartnerId) => {
      commitState((prev) => ({ ...prev, currentPartner: id }));
      setCustomSpeech(null);
    },
    [commitState]
  );

  const cheerPartner = useCallback(() => {
    const lines = PARTNERS[stateRef.current.currentPartner].idleLines;
    const nextLine = lines[Math.floor(Math.random() * lines.length)];
    setCustomSpeech(nextLine);
  }, []);

  const addQuest = useCallback(
    (title: string, type: QuestType, reward?: number, meta?: string) => {
      const trimmed = title.trim();
      if (!trimmed) return;
      const defaultReward = type === "subjugation" ? 60 : 15;
      const safeReward =
        typeof reward === "number" && Number.isFinite(reward)
          ? Math.max(5, Math.round(reward))
          : defaultReward;
      const safeMeta =
        meta?.trim() ||
        (type === "subjugation" ? "신규 토벌 · 집중 필요" : "신규 제초 · 오늘 루틴");

      commitState((prev) => ({
        ...prev,
        quests: [
          {
            id: Date.now(),
            title: trimmed,
            type,
            reward: safeReward,
            meta: safeMeta,
            done: false,
          },
          ...prev.quests,
        ],
      }));
    },
    [commitState]
  );

  const toggleQuest = useCallback(
    (id: number) => {
      const base = normalizeDailyState(stateRef.current);
      const target = base.quests.find((q) => q.id === id);
      if (!target) return;

      const nextDone = !target.done;
      const partner = PARTNERS[base.currentPartner];

      if (nextDone) {
        const rewardBase = target.reward;
        let bonus = 0;
        const bonusParts: string[] = [];

        const nextTodayCompleted = base.todayCompletedCount + 1;
        const nextWeedingStreak =
          target.type === "weeding" ? base.weedingStreak + 1 : 0;

        if (
          base.currentPartner === "mochi" &&
          target.type === "weeding" &&
          nextWeedingStreak > 0 &&
          nextWeedingStreak % 3 === 0
        ) {
          const mochiBonus = Math.max(1, Math.round(rewardBase * 0.1));
          bonus += mochiBonus;
          bonusParts.push(`제초 연속 보너스 +${mochiBonus} C`);
        }

        if (base.currentPartner === "pudding" && nextTodayCompleted >= 3) {
          const puddingBonus = 10 + Math.floor(Math.random() * 21);
          bonus += puddingBonus;
          bonusParts.push(`야하 보너스 +${puddingBonus} C`);
        }

        if (
          base.currentPartner === "master" &&
          target.type === "subjugation"
        ) {
          const masterBonus = Math.max(1, Math.round(rewardBase * 0.2));
          bonus += masterBonus;
          bonusParts.push(`토벌 보너스 +${masterBonus} C`);
        }

        const earned = rewardBase + bonus;
        const baseLine =
          target.type === "subjugation"
            ? partner.completeSubjugation
            : partner.completeWeeding;
        const bonusSuffix =
          bonusParts.length > 0 ? ` · ${bonusParts.join(", ")}` : "";

        commitState((prev) => ({
          ...prev,
          coins: prev.coins + earned,
          todayEarned: prev.todayEarned + earned,
          todayCompletedCount: nextTodayCompleted,
          weedingStreak: nextWeedingStreak,
          totalEarned: prev.totalEarned + earned,
          quests: prev.quests.map((q) =>
            q.id === id
              ? { ...q, done: true, lastEarnedAmount: earned }
              : q
          ),
        }));
        setCustomSpeech(`${baseLine} (+${earned} C${bonusSuffix})`);
      } else {
        const refund = target.lastEarnedAmount ?? target.reward;
        commitState((prev) => ({
          ...prev,
          coins: Math.max(0, prev.coins - refund),
          todayEarned: Math.max(0, prev.todayEarned - refund),
          todayCompletedCount: Math.max(0, prev.todayCompletedCount - 1),
          weedingStreak:
            target.type === "weeding"
              ? Math.max(0, prev.weedingStreak - 1)
              : prev.weedingStreak,
          totalEarned: Math.max(0, prev.totalEarned - refund),
          quests: prev.quests.map((q) =>
            q.id === id
              ? { ...q, done: false, lastEarnedAmount: undefined }
              : q
          ),
        }));
        setCustomSpeech(`"${target.title}" 완료를 취소했어요.`);
      }
    },
    [commitState]
  );

  const deleteQuest = useCallback(
    (id: number) => {
      commitState((prev) => ({
        ...prev,
        quests: prev.quests.filter((q) => q.id !== id),
      }));
    },
    [commitState]
  );

  const buySnack = useCallback(
    (snackId: string) => {
      const snack = SNACK_ITEMS.find((s) => s.id === snackId);
      if (!snack) return false;

      const base = normalizeDailyState(stateRef.current);
      if (base.coins < snack.cost) {
        setCustomSpeech(
          "\"조금만 더 코인을 모아볼까요? 할 일 완료하면 금방이에요!\""
        );
        return false;
      }

      commitState((prev) => ({
        ...prev,
        coins: prev.coins - snack.cost,
        bondPoints: prev.bondPoints + snack.bondGain,
        redeemHistory: [
          {
            id: Date.now(),
            title: snack.name,
            cost: snack.cost,
            kind: "snack",
            at: getNowIso(),
          },
          ...prev.redeemHistory,
        ],
      }));
      setCustomSpeech(PARTNERS[base.currentPartner].snackReaction);
      return true;
    },
    [commitState]
  );

  const addCustomReward = useCallback(
    (title: string, cost: number) => {
      const trimmed = title.trim();
      const safeCost = Math.max(10, Math.round(cost));
      if (!trimmed) return;
      commitState((prev) => ({
        ...prev,
        customRewards: [
          {
            id: Date.now(),
            title: trimmed,
            cost: safeCost,
            createdAt: getNowIso(),
          },
          ...prev.customRewards,
        ],
      }));
    },
    [commitState]
  );

  const buyCustomReward = useCallback(
    (rewardId: number) => {
      const base = normalizeDailyState(stateRef.current);
      const reward = base.customRewards.find((r) => r.id === rewardId);
      if (!reward) return false;

      if (base.coins < reward.cost) {
        setCustomSpeech(
          "\"조금만 더 코인을 모아볼까요? 할 일 완료하면 금방이에요!\""
        );
        return false;
      }

      commitState((prev) => ({
        ...prev,
        coins: prev.coins - reward.cost,
        redeemHistory: [
          {
            id: Date.now(),
            title: reward.title,
            cost: reward.cost,
            kind: "custom",
            at: getNowIso(),
          },
          ...prev.redeemHistory,
        ],
      }));
      setCustomSpeech(
        `\"'${reward.title}' 보상 교환 완료! 충분히 누려도 돼요!\"`
      );
      return true;
    },
    [commitState]
  );

  const deleteCustomReward = useCallback(
    (rewardId: number) => {
      commitState((prev) => ({
        ...prev,
        customRewards: prev.customRewards.filter((r) => r.id !== rewardId),
      }));
    },
    [commitState]
  );

  const promoteRank = useCallback(() => {
    const base = normalizeDailyState(stateRef.current);
    const nextIndex = base.rankIndex + 1;
    const nextStep = RANK_STEPS[nextIndex];
    if (!nextStep || base.totalEarned < nextStep.targetCoins) {
      return false;
    }

    commitState((prev) => ({
      ...prev,
      rankIndex: nextIndex,
    }));
    setCustomSpeech(`\"축하해요! ${nextStep.label} 승급에 성공했어요!\"`);
    return true;
  }, [commitState]);

  const value = useMemo(
    () => ({
      state,
      customSpeech,
      setPartner,
      cheerPartner,
      addQuest,
      toggleQuest,
      deleteQuest,
      buySnack,
      addCustomReward,
      buyCustomReward,
      deleteCustomReward,
      promoteRank,
    }),
    [
      state,
      customSpeech,
      setPartner,
      cheerPartner,
      addQuest,
      toggleQuest,
      deleteQuest,
      buySnack,
      addCustomReward,
      buyCustomReward,
      deleteCustomReward,
      promoteRank,
    ]
  );

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return ctx;
}
