"use client";

import { useState, type FormEvent } from "react";
import {
  CheckSquare,
  ChevronDown,
  ChevronUp,
  PencilLine,
  Plus,
  Search,
  Sprout,
  Square,
  Swords,
  Trash2,
} from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import type { QuestFilter, QuestItem, QuestType } from "@/types/kusa";

const INITIAL_VISIBLE_COUNT = 5;

export function QuestWorkspace() {
  const { state, addQuest, toggleQuest, deleteQuest } = useAppState();
  const [title, setTitle] = useState("");
  const [rewardInput, setRewardInput] = useState("15");
  const [metaInput, setMetaInput] = useState("");
  const [selectedType, setSelectedType] = useState<QuestType>("weeding");
  const [filter, setFilter] = useState<QuestFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expanded, setExpanded] = useState<Record<QuestType, boolean>>({
    subjugation: false,
    weeding: false,
  });

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchingQuests = trimmedQuery
    ? state.quests.filter(
        (q) =>
          q.title.toLowerCase().includes(trimmedQuery) ||
          q.meta.toLowerCase().includes(trimmedQuery)
      )
    : state.quests;

  const doneCount = state.quests.filter((q) => q.done).length;
  const subQuests = matchingQuests.filter((q) => q.type === "subjugation");
  const weedQuests = matchingQuests.filter((q) => q.type === "weeding");
  const visibleSubQuests = expanded.subjugation
    ? subQuests
    : subQuests.slice(0, INITIAL_VISIBLE_COUNT);
  const visibleWeedQuests = expanded.weeding
    ? weedQuests
    : weedQuests.slice(0, INITIAL_VISIBLE_COUNT);
  const hiddenSubCount = Math.max(0, subQuests.length - INITIAL_VISIBLE_COUNT);
  const hiddenWeedCount = Math.max(0, weedQuests.length - INITIAL_VISIBLE_COUNT);

  function handleSelectType(type: QuestType) {
    setSelectedType(type);
    setRewardInput(type === "subjugation" ? "60" : "15");
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedReward = Number(rewardInput);
    addQuest(
      title,
      selectedType,
      Number.isFinite(parsedReward) && parsedReward > 0
        ? parsedReward
        : undefined,
      metaInput
    );
    setTitle("");
    setMetaInput("");
    setRewardInput(selectedType === "subjugation" ? "60" : "15");
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Page Title & Daily Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
        <div>
          <span className="font-mono text-[12px] font-medium tracking-[0.4px] text-light-primary">
            DAILY QUEST LEDGER
          </span>
          <h1 className="font-headline text-[24px] font-bold leading-8 tracking-[-0.4px] text-light-on-surface mt-0.5">
            오늘의 할 일
          </h1>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-light-on-surface font-mono text-[12px] font-semibold tabular-nums">
            +{state.todayEarned} C 오늘
          </span>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-light-surface-container-lowest text-light-on-surface border-2 border-light-on-surface font-mono text-[12px] font-semibold tabular-nums">
            {doneCount} / {state.quests.length} 완료
          </span>
        </div>
      </div>

      {/* Quick Add Quest Form */}
      <Card className="flex flex-col gap-gutter-md">
        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          <div className="flex flex-col sm:flex-row gap-gutter-sm">
            <div className="relative flex-1">
              <PencilLine
                className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="새 제초 루틴이나 토벌 과업을 입력하세요..."
                className="ink-input w-full bg-light-surface-container-lowest pl-10 pr-4 py-2.5 text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary"
              />
            </div>
            <Button type="submit" variant="primary" className="shrink-0">
              <Plus className="w-4 h-4" aria-hidden="true" />
              퀘스트 추가
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row gap-gutter-sm">
            <input
              type="text"
              value={metaInput}
              onChange={(e) => setMetaInput(e.target.value)}
              placeholder="마감·메모 (선택, 예: 오늘 18:00 마감)"
              aria-label="퀘스트 메모 또는 마감"
              className="ink-input flex-1 bg-light-surface-container-lowest px-3.5 py-2 text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary"
            />
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[12px] font-medium text-light-on-surface-variant">
                보수
              </span>
              <input
                type="number"
                min={5}
                step={5}
                value={rewardInput}
                onChange={(e) => setRewardInput(e.target.value)}
                aria-label="퀘스트 보수 코인"
                className="ink-input w-24 bg-light-surface-container-lowest px-3 py-2 text-[13px] font-mono tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary"
              />
              <span className="font-mono text-[12px] font-semibold text-light-on-surface-variant">
                C
              </span>
            </div>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="text-[12px] font-medium text-light-on-surface-variant">
            유형 선택:
          </span>
          <Chip
            active={selectedType === "weeding"}
            tone="weeding"
            onClick={() => handleSelectType("weeding")}
          >
            <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
            제초 (기본 +15 C)
          </Chip>
          <Chip
            active={selectedType === "subjugation"}
            tone="subjugation"
            onClick={() => handleSelectType("subjugation")}
          >
            <Swords className="w-3.5 h-3.5" aria-hidden="true" />
            토벌 (기본 +60 C)
          </Chip>
        </div>
      </Card>

      {/* Filter Chips & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <Chip active={filter === "all"} onClick={() => setFilter("all")}>
            전체 ({matchingQuests.length})
          </Chip>
          <Chip
            active={filter === "subjugation"}
            tone="subjugation"
            onClick={() => setFilter("subjugation")}
          >
            <Swords className="w-3.5 h-3.5" aria-hidden="true" />
            토벌 ({subQuests.length})
          </Chip>
          <Chip
            active={filter === "weeding"}
            tone="weeding"
            onClick={() => setFilter("weeding")}
          >
            <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
            제초 ({weedQuests.length})
          </Chip>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="제목·메모 검색..."
            aria-label="퀘스트 검색"
            className="ink-input w-full bg-light-surface-container-lowest pl-9 pr-3 py-1.5 text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary"
          />
        </div>
      </div>

      {/* Split Quest Sections */}
      <div className="flex flex-col gap-gutter-lg">
        {filter !== "weeding" && (
          <section className="flex flex-col gap-gutter-sm" aria-labelledby="subjugation-heading">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-subjugation-container text-on-subjugation-container border border-subjugation text-[12px] font-semibold">
                  <Swords className="w-3.5 h-3.5" aria-hidden="true" />
                  토벌
                </span>
                <h2
                  id="subjugation-heading"
                  className="text-[15px] font-semibold text-light-on-surface"
                >
                  집중 · 중요 과업
                </h2>
              </div>
              <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                {subQuests.length}건
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {subQuests.length === 0 ? (
                <Card variant="subtle" className="text-[13px] text-light-on-surface-variant">
                  {trimmedQuery
                    ? `"${searchQuery.trim()}" 검색 결과가 없습니다.`
                    : "등록된 토벌 과업이 없습니다."}
                </Card>
              ) : (
                visibleSubQuests.map((quest) => (
                  <QuestRow
                    key={quest.id}
                    quest={quest}
                    onToggle={toggleQuest}
                    onDelete={deleteQuest}
                  />
                ))
              )}
              {hiddenSubCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setExpanded((prev) => ({
                      ...prev,
                      subjugation: !prev.subjugation,
                    }))
                  }
                  className="w-full"
                >
                  {expanded.subjugation ? (
                    <>
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      접기
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      토벌 {hiddenSubCount}건 더 보기
                    </>
                  )}
                </Button>
              )}
            </div>
          </section>
        )}

        {filter !== "subjugation" && (
          <section className="flex flex-col gap-gutter-sm" aria-labelledby="weeding-heading">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] bg-weeding-container text-on-weeding-container border border-weeding text-[12px] font-semibold">
                  <Sprout className="w-3.5 h-3.5" aria-hidden="true" />
                  제초
                </span>
                <h2
                  id="weeding-heading"
                  className="text-[15px] font-semibold text-light-on-surface"
                >
                  일상 루틴 · 습관
                </h2>
              </div>
              <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                {weedQuests.length}건
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {weedQuests.length === 0 ? (
                <Card variant="subtle" className="text-[13px] text-light-on-surface-variant">
                  {trimmedQuery
                    ? `"${searchQuery.trim()}" 검색 결과가 없습니다.`
                    : "등록된 제초 루틴이 없습니다."}
                </Card>
              ) : (
                visibleWeedQuests.map((quest) => (
                  <QuestRow
                    key={quest.id}
                    quest={quest}
                    onToggle={toggleQuest}
                    onDelete={deleteQuest}
                  />
                ))
              )}
              {hiddenWeedCount > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setExpanded((prev) => ({
                      ...prev,
                      weeding: !prev.weeding,
                    }))
                  }
                  className="w-full"
                >
                  {expanded.weeding ? (
                    <>
                      <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      접기
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      제초 {hiddenWeedCount}건 더 보기
                    </>
                  )}
                </Button>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function QuestRow({
  quest,
  onToggle,
  onDelete,
}: {
  quest: QuestItem;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const isSub = quest.type === "subjugation";

  return (
    <Card
      variant="row"
      className={`flex items-center justify-between gap-gutter-md transition-colors duration-120 ease-out ${
        quest.done ? "opacity-80" : "hover:border-light-primary"
      }`}
    >
      <div className="flex items-start gap-gutter-sm min-w-0 flex-1">
        <button
          type="button"
          onClick={() => onToggle(quest.id)}
          aria-label={`${quest.title} 완료 토글`}
          className="mt-0.5 text-light-on-surface hover:text-light-primary cursor-pointer shrink-0 transition-colors duration-120"
        >
          {quest.done ? (
            <CheckSquare className="w-5 h-5 text-light-primary" aria-hidden="true" />
          ) : (
            <Square className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <p
            className={`text-[15px] font-semibold leading-6 text-pretty ${
              quest.done
                ? "line-through text-light-on-surface-variant"
                : "text-light-on-surface"
            }`}
          >
            {quest.title}
          </p>
          <div className="flex flex-wrap items-center gap-gutter-sm mt-0.5">
            <span
              className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-[4px] ${
                isSub
                  ? "bg-subjugation-container text-on-subjugation-container"
                  : "bg-weeding-container text-on-weeding-container"
              }`}
            >
              {isSub ? "토벌" : "제초"}
            </span>
            <span className="text-[12px] text-light-on-surface-variant">
              {quest.meta}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-gutter-sm shrink-0">
        <span
          className={`font-mono text-[14px] font-semibold tabular-nums ${
            isSub ? "text-subjugation" : "text-weeding"
          }`}
        >
          +{quest.done && quest.lastEarnedAmount ? quest.lastEarnedAmount : quest.reward} C
        </span>
        <button
          type="button"
          onClick={() => onDelete(quest.id)}
          aria-label={`${quest.title} 삭제`}
          className="p-1.5 rounded-[6px] text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 cursor-pointer transition-colors duration-120"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </Card>
  );
}
