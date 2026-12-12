"use client";

import Link from "next/link";
import { Award, ChevronRight } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { RANK_STEPS } from "@/lib/constants";

export function RankLedgerCard() {
  const { state } = useAppState();
  const currentRank = RANK_STEPS[state.rankIndex] ?? RANK_STEPS[0];
  const nextRank = RANK_STEPS[state.rankIndex + 1];

  const target = nextRank ? nextRank.targetCoins : currentRank.targetCoins;
  const pct = nextRank
    ? Math.min(100, Math.round((state.totalEarned / nextRank.targetCoins) * 100))
    : 100;
  const remaining = nextRank ? Math.max(0, nextRank.targetCoins - state.totalEarned) : 0;

  return (
    <Card className="flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-1.5 text-light-on-surface-variant">
          <Award className="w-4 h-4 text-light-primary" aria-hidden="true" />
          <span className="font-mono text-[12px] font-medium tracking-[0.4px]">
            RANK LEDGER
          </span>
        </div>
        <Link
          href="/status"
          className="inline-flex items-center gap-0.5 text-[12px] font-semibold text-light-primary hover:underline"
        >
          기록 보기
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      <h2 className="font-headline text-[18px] font-bold leading-6 tracking-[-0.2px] text-light-on-surface">
        {currentRank.label} · {currentRank.title}
      </h2>

      <ProgressBar
        value={pct}
        tone="gold"
        label="다음 등급 진행률"
      />

      <div className="flex items-center justify-between text-[12px] gap-2">
        <span className="text-light-on-surface-variant font-medium">
          {nextRank
            ? remaining === 0
              ? `${nextRank.label} 승급 시험 응시 가능!`
              : `다음 등급(${nextRank.shortLabel})까지 ${remaining} C`
            : "최고 등급 달성 완료!"}
        </span>
        <span className="font-mono font-semibold text-light-on-surface tabular-nums">
          {state.totalEarned} / {target} C
        </span>
      </div>
    </Card>
  );
}
