"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Database } from "@/types/database";
import type {
  AppState,
  CustomRewardItem,
  PartnerId,
  QuestItem,
  QuestType,
  RedeemRecord,
} from "@/types/kusa";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type QuestRow = Database["public"]["Tables"]["quests"]["Row"];
type CustomRewardRow = Database["public"]["Tables"]["custom_rewards"]["Row"];
type RedeemHistoryRow = Database["public"]["Tables"]["redeem_history"]["Row"];

interface ToggleQuestRpcResult {
  done: boolean;
  earned_amount?: number;
  bonus_amount?: number;
  mochi_bonus?: number;
  pudding_bonus?: number;
  master_bonus?: number;
  refund_amount?: number;
  quest: QuestRow;
  profile: ProfileRow;
}

interface RedeemRewardRpcResult {
  ok: boolean;
  reason?: string;
  profile: ProfileRow;
  redeem_record?: RedeemHistoryRow;
}

interface PromoteRankRpcResult {
  promoted: boolean;
  profile: ProfileRow;
}

export type SyncMode = "loading" | "supabase" | "local";

interface AppStateContextValue {
  state: AppState;
  customSpeech: string | null;
  syncMode: SyncMode;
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

function mapPartnerId(value: string): PartnerId {
  if (value === "pudding" || value === "master") return value;
  return "mochi";
}

function mapQuestRow(row: QuestRow): QuestItem {
  return {
    id: row.id,
    title: row.title,
    type: row.type === "subjugation" ? "subjugation" : "weeding",
    reward: row.reward,
    meta: row.meta,
    done: row.done,
    lastEarnedAmount: row.last_earned_amount ?? undefined,
  };
}

function mapCustomRewardRow(row: CustomRewardRow): CustomRewardItem {
  return {
    id: row.id,
    title: row.title,
    cost: row.cost,
    createdAt: row.created_at,
  };
}

function mapRedeemRow(row: RedeemHistoryRow): RedeemRecord {
  return {
    id: row.id,
    title: row.title,
    cost: row.cost,
    kind: row.kind === "snack" ? "snack" : "custom",
    at: row.redeemed_at,
  };
}

function applyProfileRow(prev: AppState, profile: ProfileRow): AppState {
  const todayKey = getTodayDateKey();
  const isStaleDay = profile.last_active_date < todayKey;
  return {
    ...prev,
    currentPartner: mapPartnerId(profile.current_partner),
    coins: profile.coins,
    todayEarned: isStaleDay ? 0 : profile.today_earned,
    todayCompletedCount: isStaleDay ? 0 : profile.today_completed_count,
    weedingStreak: profile.weeding_streak,
    totalEarned: profile.total_earned,
    bondPoints: profile.bond_points,
    rankIndex: profile.rank_index,
    lastActiveDate: profile.last_active_date,
  };
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [customSpeech, setCustomSpeech] = useState<string | null>(null);
  const [syncMode, setSyncMode] = useState<SyncMode>("loading");
  const stateRef = useRef<AppState>(state);
  const userIdRef = useRef<string | null>(null);

  const commitState = useCallback((updater: (prev: AppState) => AppState) => {
    const base = normalizeDailyState(stateRef.current);
    const next = updater(base);
    stateRef.current = next;
    setState(next);
    return next;
  }, []);

  const commitRawState = useCallback((updater: (prev: AppState) => AppState) => {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
    return next;
  }, []);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      if (!isSupabaseConfigured()) {
        if (active) setSyncMode("local");
        return;
      }

      try {
        const supabase = createClient();
        const { data: authData } = await supabase.auth.getUser();
        let user = authData.user;

        if (!user) {
          const { data: anonData, error: anonError } =
            await supabase.auth.signInAnonymously();
          if (anonError || !anonData.user) {
            console.warn(
              "Supabase anonymous sign-in unavailable; using local mode:",
              anonError?.message
            );
            if (active) setSyncMode("local");
            return;
          }
          user = anonData.user;
        }

        if (!active) return;
        userIdRef.current = user.id;

        const { error: upsertError } = await supabase
          .from("profiles")
          .upsert(
            { user_id: user.id, last_active_date: getTodayDateKey() },
            { onConflict: "user_id", ignoreDuplicates: true }
          );

        if (upsertError) {
          console.warn("Failed to ensure profile row:", upsertError.message);
        }

        const [profileRes, questsRes, rewardsRes, historyRes] =
          await Promise.all([
            supabase
              .from("profiles")
              .select("*")
              .eq("user_id", user.id)
              .single(),
            supabase
              .from("quests")
              .select("*")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false }),
            supabase
              .from("custom_rewards")
              .select("*")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false }),
            supabase
              .from("redeem_history")
              .select("*")
              .eq("user_id", user.id)
              .order("redeemed_at", { ascending: false }),
          ]);

        if (!active) return;

        if (profileRes.error) {
          console.warn("Failed to load profile:", profileRes.error.message);
          setSyncMode("local");
          return;
        }

        const loaded: AppState = {
          ...applyProfileRow(INITIAL_STATE, profileRes.data),
          quests: (questsRes.data ?? []).map(mapQuestRow),
          customRewards: (rewardsRes.data ?? []).map(mapCustomRewardRow),
          redeemHistory: (historyRes.data ?? []).map(mapRedeemRow),
        };

        stateRef.current = loaded;
        setState(loaded);
        setSyncMode("supabase");
      } catch (err) {
        console.warn("Supabase bootstrap failed; using local mode:", err);
        if (active) setSyncMode("local");
      }
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, []);

  const setPartner = useCallback(
    (id: PartnerId) => {
      const prevPartner = stateRef.current.currentPartner;
      commitState((prev) => ({ ...prev, currentPartner: id }));
      setCustomSpeech(null);

      const userId = userIdRef.current;
      if (!userId) return;

      void (async () => {
        const supabase = createClient();
        const { error } = await supabase
          .from("profiles")
          .update({ current_partner: id })
          .eq("user_id", userId);
        if (error) {
          console.warn("Failed to update partner:", error.message);
          commitRawState((prev) => ({ ...prev, currentPartner: prevPartner }));
        }
      })();
    },
    [commitRawState, commitState]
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
        (type === "subjugation"
          ? "신규 토벌 · 집중 필요"
          : "신규 제초 · 오늘 루틴");

      const tempId = -Date.now();
      commitState((prev) => ({
        ...prev,
        quests: [
          {
            id: tempId,
            title: trimmed,
            type,
            reward: safeReward,
            meta: safeMeta,
            done: false,
          },
          ...prev.quests,
        ],
      }));

      const userId = userIdRef.current;
      if (!userId) return;

      void (async () => {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("quests")
          .insert({
            user_id: userId,
            title: trimmed,
            type,
            reward: safeReward,
            meta: safeMeta,
            done: false,
          })
          .select("*")
          .single();

        if (error || !data) {
          console.warn("Failed to insert quest:", error?.message);
          commitRawState((prev) => ({
            ...prev,
            quests: prev.quests.filter((q) => q.id !== tempId),
          }));
          return;
        }

        const mapped = mapQuestRow(data);
        commitRawState((prev) => ({
          ...prev,
          quests: prev.quests.map((q) => (q.id === tempId ? mapped : q)),
        }));
      })();
    },
    [commitRawState, commitState]
  );

  const toggleQuest = useCallback(
    (id: number) => {
      const base = normalizeDailyState(stateRef.current);
      const target = base.quests.find((q) => q.id === id);
      if (!target) return;

      const userId = userIdRef.current;
      if (userId && id > 0) {
        void (async () => {
          const supabase = createClient();
          const { data, error } = await supabase.rpc("toggle_quest", {
            p_quest_id: id,
          });
          if (error || !data) {
            console.warn("Failed to toggle quest:", error?.message);
            return;
          }

          const res = data as unknown as ToggleQuestRpcResult;
          const updatedQuest = mapQuestRow(res.quest);
          commitRawState((prev) => ({
            ...applyProfileRow(prev, res.profile),
            quests: prev.quests.map((q) => (q.id === id ? updatedQuest : q)),
          }));

          const partner = PARTNERS[mapPartnerId(res.profile.current_partner)];
          if (res.done) {
            const earned = res.earned_amount ?? updatedQuest.reward;
            const bonusParts: string[] = [];
            if ((res.mochi_bonus ?? 0) > 0) {
              bonusParts.push(`제초 연속 보너스 +${res.mochi_bonus} C`);
            }
            if ((res.pudding_bonus ?? 0) > 0) {
              bonusParts.push(`야하 보너스 +${res.pudding_bonus} C`);
            }
            if ((res.master_bonus ?? 0) > 0) {
              bonusParts.push(`토벌 보너스 +${res.master_bonus} C`);
            }
            const baseLine =
              updatedQuest.type === "subjugation"
                ? partner.completeSubjugation
                : partner.completeWeeding;
            const bonusSuffix =
              bonusParts.length > 0 ? ` · ${bonusParts.join(", ")}` : "";
            setCustomSpeech(`${baseLine} (+${earned} C${bonusSuffix})`);
          } else {
            setCustomSpeech(`"${updatedQuest.title}" 완료를 취소했어요.`);
          }
        })();
        return;
      }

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
    [commitRawState, commitState]
  );

  const deleteQuest = useCallback(
    (id: number) => {
      const removed = stateRef.current.quests.find((q) => q.id === id);
      commitState((prev) => ({
        ...prev,
        quests: prev.quests.filter((q) => q.id !== id),
      }));

      const userId = userIdRef.current;
      if (!userId || id <= 0) return;

      void (async () => {
        const supabase = createClient();
        const { error } = await supabase
          .from("quests")
          .delete()
          .eq("id", id)
          .eq("user_id", userId);
        if (error && removed) {
          console.warn("Failed to delete quest:", error.message);
          commitRawState((prev) => ({
            ...prev,
            quests: [removed, ...prev.quests],
          }));
        }
      })();
    },
    [commitRawState, commitState]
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

      const tempRecordId = -Date.now();
      const prevCoins = base.coins;
      const prevBond = base.bondPoints;

      commitState((prev) => ({
        ...prev,
        coins: prev.coins - snack.cost,
        bondPoints: prev.bondPoints + snack.bondGain,
        redeemHistory: [
          {
            id: tempRecordId,
            title: snack.name,
            cost: snack.cost,
            kind: "snack",
            at: getNowIso(),
          },
          ...prev.redeemHistory,
        ],
      }));
      setCustomSpeech(PARTNERS[base.currentPartner].snackReaction);

      const userId = userIdRef.current;
      if (!userId) return true;

      void (async () => {
        const supabase = createClient();
        const { data, error } = await supabase.rpc("redeem_reward", {
          p_title: snack.name,
          p_cost: snack.cost,
          p_kind: "snack",
          p_bond_gain: snack.bondGain,
        });

        if (error || !data) {
          console.warn("Failed to redeem snack:", error?.message);
          commitRawState((prev) => ({
            ...prev,
            coins: prevCoins,
            bondPoints: prevBond,
            redeemHistory: prev.redeemHistory.filter(
              (r) => r.id !== tempRecordId
            ),
          }));
          return;
        }

        const res = data as unknown as RedeemRewardRpcResult;
        if (!res.ok) {
          commitRawState((prev) => ({
            ...applyProfileRow(prev, res.profile),
            redeemHistory: prev.redeemHistory.filter(
              (r) => r.id !== tempRecordId
            ),
          }));
          return;
        }

        const record = res.redeem_record
          ? mapRedeemRow(res.redeem_record)
          : null;
        commitRawState((prev) => ({
          ...applyProfileRow(prev, res.profile),
          redeemHistory: record
            ? prev.redeemHistory.map((r) =>
                r.id === tempRecordId ? record : r
              )
            : prev.redeemHistory,
        }));
      })();

      return true;
    },
    [commitRawState, commitState]
  );

  const addCustomReward = useCallback(
    (title: string, cost: number) => {
      const trimmed = title.trim();
      const safeCost = Math.max(10, Math.round(cost));
      if (!trimmed) return;

      const tempId = -Date.now();
      commitState((prev) => ({
        ...prev,
        customRewards: [
          {
            id: tempId,
            title: trimmed,
            cost: safeCost,
            createdAt: getNowIso(),
          },
          ...prev.customRewards,
        ],
      }));

      const userId = userIdRef.current;
      if (!userId) return;

      void (async () => {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("custom_rewards")
          .insert({
            user_id: userId,
            title: trimmed,
            cost: safeCost,
          })
          .select("*")
          .single();

        if (error || !data) {
          console.warn("Failed to insert custom reward:", error?.message);
          commitRawState((prev) => ({
            ...prev,
            customRewards: prev.customRewards.filter((r) => r.id !== tempId),
          }));
          return;
        }

        const mapped = mapCustomRewardRow(data);
        commitRawState((prev) => ({
          ...prev,
          customRewards: prev.customRewards.map((r) =>
            r.id === tempId ? mapped : r
          ),
        }));
      })();
    },
    [commitRawState, commitState]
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

      const tempRecordId = -Date.now();
      const prevCoins = base.coins;

      commitState((prev) => ({
        ...prev,
        coins: prev.coins - reward.cost,
        redeemHistory: [
          {
            id: tempRecordId,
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

      const userId = userIdRef.current;
      if (!userId) return true;

      void (async () => {
        const supabase = createClient();
        const { data, error } = await supabase.rpc("redeem_reward", {
          p_title: reward.title,
          p_cost: reward.cost,
          p_kind: "custom",
          p_bond_gain: 0,
        });

        if (error || !data) {
          console.warn("Failed to redeem custom reward:", error?.message);
          commitRawState((prev) => ({
            ...prev,
            coins: prevCoins,
            redeemHistory: prev.redeemHistory.filter(
              (r) => r.id !== tempRecordId
            ),
          }));
          return;
        }

        const res = data as unknown as RedeemRewardRpcResult;
        if (!res.ok) {
          commitRawState((prev) => ({
            ...applyProfileRow(prev, res.profile),
            redeemHistory: prev.redeemHistory.filter(
              (r) => r.id !== tempRecordId
            ),
          }));
          return;
        }

        const record = res.redeem_record
          ? mapRedeemRow(res.redeem_record)
          : null;
        commitRawState((prev) => ({
          ...applyProfileRow(prev, res.profile),
          redeemHistory: record
            ? prev.redeemHistory.map((r) =>
                r.id === tempRecordId ? record : r
              )
            : prev.redeemHistory,
        }));
      })();

      return true;
    },
    [commitRawState, commitState]
  );

  const deleteCustomReward = useCallback(
    (rewardId: number) => {
      const removed = stateRef.current.customRewards.find(
        (r) => r.id === rewardId
      );
      commitState((prev) => ({
        ...prev,
        customRewards: prev.customRewards.filter((r) => r.id !== rewardId),
      }));

      const userId = userIdRef.current;
      if (!userId || rewardId <= 0) return;

      void (async () => {
        const supabase = createClient();
        const { error } = await supabase
          .from("custom_rewards")
          .delete()
          .eq("id", rewardId)
          .eq("user_id", userId);
        if (error && removed) {
          console.warn("Failed to delete custom reward:", error.message);
          commitRawState((prev) => ({
            ...prev,
            customRewards: [removed, ...prev.customRewards],
          }));
        }
      })();
    },
    [commitRawState, commitState]
  );

  const promoteRank = useCallback(() => {
    const base = normalizeDailyState(stateRef.current);
    const nextIndex = base.rankIndex + 1;
    const nextStep = RANK_STEPS[nextIndex];
    if (!nextStep || base.totalEarned < nextStep.targetCoins) {
      return false;
    }

    const prevRankIndex = base.rankIndex;
    commitState((prev) => ({
      ...prev,
      rankIndex: nextIndex,
    }));
    setCustomSpeech(`\"축하해요! ${nextStep.label} 승급에 성공했어요!\"`);

    const userId = userIdRef.current;
    if (!userId) return true;

    void (async () => {
      const supabase = createClient();
      const { data, error } = await supabase.rpc("promote_rank");
      if (error || !data) {
        console.warn("Failed to promote rank:", error?.message);
        commitRawState((prev) => ({ ...prev, rankIndex: prevRankIndex }));
        return;
      }

      const res = data as unknown as PromoteRankRpcResult;
      commitRawState((prev) => applyProfileRow(prev, res.profile));
    })();

    return true;
  }, [commitRawState, commitState]);

  const value = useMemo(
    () => ({
      state,
      customSpeech,
      syncMode,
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
      syncMode,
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
