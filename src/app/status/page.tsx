"use client";

import Image from "next/image";
import { Award, CheckCircle2, Sprout, Swords, Trophy } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { PARTNERS, RANK_STEPS, getBondLevel } from "@/lib/constants";

export default function StatusPage() {
  const { state, customSpeech, promoteRank } = useAppState();
  const partner = PARTNERS[state.currentPartner];
  const bond = getBondLevel(state.bondPoints);

  const currentRank = RANK_STEPS[state.rankIndex] ?? RANK_STEPS[0];
  const nextRank = RANK_STEPS[state.rankIndex + 1];
  const canPromote = Boolean(nextRank && state.totalEarned >= nextRank.targetCoins);

  const weedingAll = state.quests.filter((q) => q.type === "weeding");
  const weedingDone = weedingAll.filter((q) => q.done).length;
  const weedingPct = weedingAll.length
    ? Math.round((weedingDone / weedingAll.length) * 100)
    : 0;

  const subAll = state.quests.filter((q) => q.type === "subjugation");
  const subDone = subAll.filter((q) => q.done).length;
  const subPct = subAll.length ? Math.round((subDone / subAll.length) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left Column: Current Partner Summary */}
      <aside className="lg:col-span-4 flex flex-col gap-gutter-md lg:sticky lg:top-24">
        <Card className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[12px] font-medium tracking-[0.4px] text-light-primary">
              PARTNER PROFILE
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary text-[11px] font-semibold">
              {currentRank.label}
            </span>
          </div>

          <div className="ink-bubble bg-light-surface-variant px-4 py-3 text-[14px] leading-[22px] text-light-on-surface">
            <p>{customSpeech ?? partner.statusLine}</p>
          </div>

          <div className="relative aspect-square rounded-[14px] border-2 border-light-on-surface bg-[#FAF8F3] overflow-hidden flex items-center justify-center">
            <Image
              src={partner.image}
              alt={partner.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 340px"
              className="object-contain p-3 mix-blend-multiply"
            />
          </div>

          <div className="flex flex-col gap-1 text-center">
            <h2 className="text-[18px] font-bold text-light-on-surface">
              {partner.name}
            </h2>
            <p className="text-[13px] text-light-on-surface-variant">
              {partner.role}
            </p>
          </div>

          <div className="rounded-[12px] bg-light-surface-container-low border-2 border-light-outline-variant p-3 text-[13px]">
            <p className="font-semibold text-light-on-surface">
              패시브 스킬 · {partner.passiveTitle}
            </p>
            <p className="text-[12px] text-light-on-surface-variant mt-1">
              {partner.passiveDesc}
            </p>
          </div>

          <div className="flex items-center justify-between text-[13px] pt-1 border-t border-light-outline-variant">
            <span className="text-light-on-surface-variant font-medium">
              친밀도 레벨
            </span>
            <span className="font-mono font-bold text-light-primary tabular-nums">
              Lv.{bond.level} ({state.bondPoints} PT)
            </span>
          </div>
        </Card>
      </aside>

      {/* Right Column: Stats & Rank Roadmap */}
      <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
        <div>
          <span className="font-mono text-[12px] font-medium tracking-[0.4px] text-light-primary">
            LABOR ANALYTICS
          </span>
          <h1 className="font-headline text-[24px] font-bold leading-8 tracking-[-0.4px] text-light-on-surface mt-0.5">
            노동 기록 & 승급
          </h1>
        </div>

        {/* Summary KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <Card variant="row" className="flex flex-col gap-1 p-4">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              누적 획득 보수
            </span>
            <span className="font-mono text-[22px] font-bold text-light-on-surface tabular-nums">
              {state.totalEarned} C
            </span>
          </Card>
          <Card variant="row" className="flex flex-col gap-1 p-4">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              현재 보유 코인
            </span>
            <span className="font-mono text-[22px] font-bold text-light-secondary tabular-nums">
              {state.coins} C
            </span>
          </Card>
          <Card variant="row" className="flex flex-col gap-1 p-4">
            <span className="text-[12px] font-medium text-light-on-surface-variant">
              완료한 퀘스트
            </span>
            <span className="font-mono text-[22px] font-bold text-weeding tabular-nums">
              {weedingDone + subDone} / {state.quests.length}
            </span>
          </Card>
        </div>

        {/* Category Progress */}
        <Card className="flex flex-col gap-gutter-md">
          <h2 className="text-[17px] font-bold text-light-on-surface">
            유형별 달성 현황
          </h2>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-on-weeding-container">
                <Sprout className="w-4 h-4 text-weeding" aria-hidden="true" />
                제초 (일상 루틴)
              </span>
              <span className="font-mono text-[12px] font-semibold tabular-nums text-light-on-surface">
                {weedingDone} / {weedingAll.length} ({weedingPct}%)
              </span>
            </div>
            <ProgressBar value={weedingPct} tone="weeding" label="제초 달성률" />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="inline-flex items-center gap-1.5 font-semibold text-on-subjugation-container">
                <Swords className="w-4 h-4 text-subjugation" aria-hidden="true" />
                토벌 (집중 과업)
              </span>
              <span className="font-mono text-[12px] font-semibold tabular-nums text-light-on-surface">
                {subDone} / {subAll.length} ({subPct}%)
              </span>
            </div>
            <ProgressBar
              value={subPct}
              tone="subjugation"
              label="토벌 달성률"
            />
          </div>
        </Card>

        {/* Rank Roadmap */}
        <Card className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-light-primary" aria-hidden="true" />
              <h2 className="text-[18px] font-bold text-light-on-surface">
                검정 등급 승급 로드맵
              </h2>
            </div>
            {nextRank ? (
              <Button
                variant={canPromote ? "primary" : "outline"}
                size="sm"
                disabled={!canPromote}
                onClick={promoteRank}
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                {canPromote
                  ? `${nextRank.label} 승급하기`
                  : `${nextRank.label}까지 ${Math.max(
                      0,
                      nextRank.targetCoins - state.totalEarned
                    )} C`}
              </Button>
            ) : (
              <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-weeding">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                최고 등급 달성
              </span>
            )}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {RANK_STEPS.map((step, idx) => {
              const reached = idx <= state.rankIndex;
              const current = idx === state.rankIndex;
              return (
                <div
                  key={step.level}
                  className={`ink-row px-4 py-3 flex items-center justify-between gap-gutter-md ${
                    current
                      ? "bg-light-secondary-container"
                      : reached
                      ? "bg-weeding-container/60"
                      : "bg-light-surface-container-low opacity-75"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] font-bold px-2 py-0.5 rounded-[4px] bg-light-surface-container-lowest border border-light-on-surface">
                        {step.label}
                      </span>
                      <span className="text-[14px] font-bold text-light-on-surface">
                        {step.title}
                      </span>
                      {current && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-light-primary text-light-on-primary">
                          현재
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-light-on-surface-variant mt-1">
                      {step.description}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] font-semibold tabular-nums text-light-on-surface shrink-0">
                    {step.targetCoins === 0 ? "기본" : `${step.targetCoins} C`}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </section>
    </div>
  );
}
