"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  INITIAL_STATE,
  PARTNERS,
  RANK_STEPS,
  SNACK_ITEMS,
  STORAGE_KEY,
  formatNowTime,
} from "@/lib/constants";
import type { AppState, PartnerId, QuestType } from "@/types/kusa";

interface AppStateContextValue {
  state: AppState;
  partnerSpeech: string;
  hydrated: boolean;
  setPartner: (id: PartnerId) => void;
  cheerPartner: () => void;
  addQuest: (title: string, type: QuestType) => void;
  toggleQuest: (id: number) => void;
  deleteQuest: (id: number) => void;
  buySnack: (snackId: string) => boolean;
  addCustomReward: (title: string, cost: number) => void;
  buyCustomReward: (rewardId: number) => boolean;
  deleteCustomReward: (rewardId: number) => void;
  promoteRank: () => boolean;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedState: AppState = INITIAL_STATE;

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientSnapshot(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = INITIAL_STATE;
      return cachedState;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const safePartner: PartnerId =
      parsed.currentPartner && parsed.currentPartner in PARTNERS
        ? parsed.currentPartner
        : INITIAL_STATE.currentPartner;
    cachedState = {
      ...INITIAL_STATE,
      ...parsed,
      currentPartner: safePartner,
    };
    return cachedState;
  } catch {
    return INITIAL_STATE;
  }
}

function getServerSnapshot(): AppState {
  return INITIAL_STATE;
}

function commitState(updater: (prev: AppState) => AppState): AppState {
  const prev = getClientSnapshot();
  const next = updater(prev);
  if (next === prev) return prev;
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedState = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors.
  }
  listeners.forEach((l) => l());
  return next;
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const [customSpeech, setCustomSpeech] = useState<string | null>(null);
  const partnerSpeech =
    customSpeech ?? PARTNERS[state.currentPartner].idleLines[0];

  const setPartner = useCallback((id: PartnerId) => {
    commitState((prev) => ({ ...prev, currentPartner: id }));
    setCustomSpeech(PARTNERS[id].idleLines[0]);
  }, []);

  const cheerPartner = useCallback(() => {
    const prev = getClientSnapshot();
    const lines = PARTNERS[prev.currentPartner].idleLines;
    const nextLine = lines[Math.floor(Math.random() * lines.length)];
    setCustomSpeech(nextLine);
  }, []);

  const addQuest = useCallback((title: string, type: QuestType) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    commitState((prev) => ({
      ...prev,
      quests: [
        {
          id: Date.now(),
          title: trimmed,
          type,
          reward: type === "subjugation" ? 60 : 15,
          meta: type === "subjugation" ? "신규 토벌 · 집중 필요" : "신규 제초 · 오늘 루틴",
          done: false,
        },
        ...prev.quests,
      ],
    }));
  }, []);

  const toggleQuest = useCallback((id: number) => {
    commitState((prev) => {
      const target = prev.quests.find((q) => q.id === id);
      if (!target) return prev;
      const nextDone = !target.done;
      const partner = PARTNERS[prev.currentPartner];

      if (nextDone) {
        setCustomSpeech(
          target.type === "subjugation"
            ? `${partner.completeSubjugation} (+${target.reward} C)`
            : `${partner.completeWeeding} (+${target.reward} C)`
        );
      }

      return {
        ...prev,
        coins: nextDone
          ? prev.coins + target.reward
          : Math.max(0, prev.coins - target.reward),
        todayEarned: nextDone
          ? prev.todayEarned + target.reward
          : Math.max(0, prev.todayEarned - target.reward),
        totalEarned: nextDone
          ? prev.totalEarned + target.reward
          : Math.max(0, prev.totalEarned - target.reward),
        quests: prev.quests.map((q) =>
          q.id === id ? { ...q, done: nextDone } : q
        ),
      };
    });
  }, []);

  const deleteQuest = useCallback((id: number) => {
    commitState((prev) => ({
      ...prev,
      quests: prev.quests.filter((q) => q.id !== id),
    }));
  }, []);

  const buySnack = useCallback((snackId: string) => {
    const snack = SNACK_ITEMS.find((s) => s.id === snackId);
    if (!snack) return false;

    let succeeded = false;
    commitState((prev) => {
      if (prev.coins < snack.cost) {
        setCustomSpeech("\"조금만 더 코인을 모아볼까요? 할 일 완료하면 금방이에요!\"");
        return prev;
      }
      succeeded = true;
      setCustomSpeech(PARTNERS[prev.currentPartner].snackReaction);
      return {
        ...prev,
        coins: prev.coins - snack.cost,
        bondPoints: prev.bondPoints + snack.bondGain,
        redeemHistory: [
          {
            id: Date.now(),
            title: snack.name,
            cost: snack.cost,
            kind: "snack" as const,
            at: formatNowTime(),
          },
          ...prev.redeemHistory,
        ].slice(0, 12),
      };
    });
    return succeeded;
  }, []);

  const addCustomReward = useCallback((title: string, cost: number) => {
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
          createdAt: formatNowTime(),
        },
        ...prev.customRewards,
      ],
    }));
  }, []);

  const buyCustomReward = useCallback((rewardId: number) => {
    let succeeded = false;
    commitState((prev) => {
      const reward = prev.customRewards.find((r) => r.id === rewardId);
      if (!reward || prev.coins < reward.cost) return prev;
      succeeded = true;
      setCustomSpeech(`\"'${reward.title}' 보상 교환 완료! 충분히 누려도 돼요!\"`);
      return {
        ...prev,
        coins: prev.coins - reward.cost,
        redeemHistory: [
          {
            id: Date.now(),
            title: reward.title,
            cost: reward.cost,
            kind: "custom" as const,
            at: formatNowTime(),
          },
          ...prev.redeemHistory,
        ].slice(0, 12),
      };
    });
    return succeeded;
  }, []);

  const deleteCustomReward = useCallback((rewardId: number) => {
    commitState((prev) => ({
      ...prev,
      customRewards: prev.customRewards.filter((r) => r.id !== rewardId),
    }));
  }, []);

  const promoteRank = useCallback(() => {
    let promoted = false;
    commitState((prev) => {
      const nextIndex = prev.rankIndex + 1;
      const nextStep = RANK_STEPS[nextIndex];
      if (!nextStep || prev.totalEarned < nextStep.targetCoins) {
        return prev;
      }
      promoted = true;
      setCustomSpeech(`\"축하해요! ${nextStep.label} 승급에 성공했어요!\"`);
      return {
        ...prev,
        rankIndex: nextIndex,
      };
    });
    return promoted;
  }, []);

  const value = useMemo(
    () => ({
      state,
      partnerSpeech,
      hydrated,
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
      partnerSpeech,
      hydrated,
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
