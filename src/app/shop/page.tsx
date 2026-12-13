"use client";

import Image from "next/image";
import { useState, type FormEvent } from "react";
import {
  Coins,
  Gift,
  Heart,
  History,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import {
  PARTNERS,
  SNACK_ITEMS,
  formatTimestampLabel,
  getBondLevel,
} from "@/lib/constants";

export default function ShopPage() {
  const {
    state,
    customSpeech,
    buySnack,
    addCustomReward,
    buyCustomReward,
    deleteCustomReward,
  } = useAppState();
  const [rewardTitle, setRewardTitle] = useState("");
  const [rewardCost, setRewardCost] = useState("100");
  const [feedback, setFeedback] = useState<string | null>(null);

  const partner = PARTNERS[state.currentPartner];
  const bond = getBondLevel(state.bondPoints);

  function showToast(msg: string) {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  function handleBuySnack(id: string, name: string, cost: number) {
    const ok = buySnack(id);
    if (ok) {
      showToast(`${name} 선물 완료! (-${cost} C)`);
    } else {
      showToast(`코인이 부족합니다. (${cost} C 필요)`);
    }
  }

  function handleAddReward(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rewardTitle.trim()) return;
    const costNum = Number(rewardCost) || 100;
    addCustomReward(rewardTitle, costNum);
    setRewardTitle("");
    setRewardCost("100");
    showToast("나만의 보상을 등록했습니다.");
  }

  function handleBuyCustom(id: number, title: string, cost: number) {
    const ok = buyCustomReward(id);
    if (ok) {
      showToast(`'${title}' 교환 완료! (-${cost} C)`);
    } else {
      showToast(`코인이 부족합니다. (${cost} C 필요)`);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
      {/* Left Column: Bond & Redeem History */}
      <aside className="lg:col-span-4 flex flex-col gap-gutter-md lg:sticky lg:top-24">
        <Card className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-light-primary fill-light-primary" aria-hidden="true" />
              <span className="font-mono text-[12px] font-medium tracking-[0.4px] text-light-primary">
                BOND STAGE
              </span>
            </div>
            <span className="font-mono text-[12px] font-semibold px-2 py-0.5 rounded-full bg-light-surface-container text-light-on-surface border border-light-on-surface">
              Lv.{bond.level}
            </span>
          </div>

          <div className="ink-bubble bg-light-surface-variant px-4 py-3 text-[14px] leading-[22px] text-light-on-surface">
            <p>{customSpeech ?? partner.shopGreeting}</p>
          </div>

          <div className="relative rounded-[14px] border-2 border-light-on-surface bg-[#FAF8F3] overflow-hidden h-48 flex items-center justify-center">
            <Image
              src={partner.image}
              alt={partner.alt}
              fill
              sizes="(max-width: 1024px) 100vw, 340px"
              className="object-contain p-3 mix-blend-multiply"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold text-light-on-surface">
                {partner.name}와의 친밀도
              </span>
              <span className="font-mono text-[12px] font-semibold tabular-nums text-light-on-surface-variant">
                {bond.current} / {bond.target} PT
              </span>
            </div>
            <ProgressBar
              value={bond.percent}
              tone="primary"
              label="파트너 친밀도"
            />
          </div>
        </Card>

        <Card className="flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-1.5 text-light-on-surface-variant">
            <History className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <span className="font-mono text-[12px] font-medium tracking-[0.4px]">
              REDEEM HISTORY
            </span>
          </div>
          <h2 className="text-[16px] font-bold text-light-on-surface">
            최근 사용 내역
          </h2>
          <div className="flex flex-col gap-gutter-xs mt-1">
            {state.redeemHistory.length === 0 ? (
              <p className="text-[13px] text-light-on-surface-variant">
                아직 교환한 보상이 없습니다.
              </p>
            ) : (
              state.redeemHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 py-2 border-b border-light-outline-variant last:border-b-0 text-[13px]"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-light-on-surface truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-light-on-surface-variant">
                      {formatTimestampLabel(item.at)} · {item.kind === "snack" ? "파트너 간식" : "현실 보상"}
                    </p>
                  </div>
                  <span className="font-mono text-[12px] font-semibold text-subjugation shrink-0 tabular-nums">
                    -{item.cost} C
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </aside>

      {/* Right Column: Shop Items & Custom Rewards */}
      <section className="lg:col-span-8 flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-sm">
          <div>
            <span className="font-mono text-[12px] font-medium tracking-[0.4px] text-light-primary">
              REWARD SHOP
            </span>
            <h1 className="font-headline text-[24px] font-bold leading-8 tracking-[-0.4px] text-light-on-surface mt-0.5">
              보수 상점
            </h1>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-light-secondary-container border-2 border-light-on-surface shadow-[2px_2px_0px_#3B2B23]">
            <Coins className="w-4 h-4 text-light-secondary" aria-hidden="true" />
            <span className="font-mono text-[16px] font-bold tabular-nums text-light-on-secondary-container">
              보유 {state.coins} C
            </span>
          </div>
        </div>

        {feedback && (
          <div className="ink-row bg-weeding-container text-on-weeding-container border-weeding px-4 py-2.5 text-[13px] font-semibold">
            {feedback}
          </div>
        )}

        {/* Snack Grid */}
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <h2 className="text-[17px] font-bold text-light-on-surface">
              파트너 간식 & 특식
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            {SNACK_ITEMS.map((snack) => {
              const canAfford = state.coins >= snack.cost;
              return (
                <Card
                  key={snack.id}
                  className="p-4 flex flex-col gap-gutter-sm justify-between"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="relative aspect-square rounded-[12px] border-2 border-light-on-surface bg-[#FAF5EB] overflow-hidden">
                      <Image
                        src={snack.image}
                        alt={snack.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, 240px"
                        className="object-contain p-2"
                      />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-bold text-light-on-surface">
                        {snack.name}
                      </h3>
                      <p className="text-[12px] leading-[18px] text-light-on-surface-variant mt-1">
                        {snack.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-light-primary">
                        친밀도 +{snack.bondGain}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-light-on-surface">
                        {snack.cost} C
                      </span>
                    </div>
                    <Button
                      variant={canAfford ? "primary" : "outline"}
                      size="sm"
                      disabled={!canAfford}
                      onClick={() => handleBuySnack(snack.id, snack.name, snack.cost)}
                      className="w-full"
                    >
                      {canAfford ? "선물하기" : "코인 부족"}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Custom Rewards */}
        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <h2 className="text-[17px] font-bold text-light-on-surface">
                나만의 현실 보상
              </h2>
            </div>
            <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
              {state.customRewards.length}개
            </span>
          </div>

          <Card className="p-4">
            <form
              onSubmit={handleAddReward}
              className="flex flex-col sm:flex-row gap-gutter-sm"
            >
              <input
                type="text"
                value={rewardTitle}
                onChange={(e) => setRewardTitle(e.target.value)}
                placeholder="예: 치킨 시켜 먹기, 영화 1편 보기"
                className="ink-input flex-1 bg-light-surface-container-lowest px-3.5 py-2 text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/70 focus:outline-none focus:border-light-primary"
              />
              <input
                type="number"
                min={10}
                step={10}
                value={rewardCost}
                onChange={(e) => setRewardCost(e.target.value)}
                aria-label="보상 코인 가격"
                className="ink-input w-full sm:w-28 bg-light-surface-container-lowest px-3 py-2 text-[14px] font-mono tabular-nums text-light-on-surface focus:outline-none focus:border-light-primary"
              />
              <Button type="submit" variant="secondary" className="shrink-0">
                <Plus className="w-4 h-4" aria-hidden="true" />
                보상 등록
              </Button>
            </form>
          </Card>

          <div className="flex flex-col gap-gutter-sm">
            {state.customRewards.length === 0 ? (
              <Card variant="subtle" className="text-[13px] text-light-on-surface-variant">
                등록된 나만의 보상이 없습니다. 위 폼에서 직접 추가해 보세요!
              </Card>
            ) : (
              state.customRewards.map((reward) => {
                const canAfford = state.coins >= reward.cost;
                return (
                  <Card
                    key={reward.id}
                    variant="row"
                    className="flex items-center justify-between gap-gutter-md"
                  >
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-light-on-surface truncate">
                        {reward.title}
                      </p>
                      <p className="text-[12px] text-light-on-surface-variant">
                        {formatTimestampLabel(reward.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-gutter-sm shrink-0">
                      <span className="font-mono text-[14px] font-semibold text-light-secondary tabular-nums">
                        {reward.cost} C
                      </span>
                      <Button
                        size="sm"
                        variant={canAfford ? "primary" : "outline"}
                        disabled={!canAfford}
                        onClick={() =>
                          handleBuyCustom(reward.id, reward.title, reward.cost)
                        }
                      >
                        교환
                      </Button>
                      <button
                        type="button"
                        onClick={() => deleteCustomReward(reward.id)}
                        aria-label={`${reward.title} 삭제`}
                        className="p-1.5 rounded-[6px] text-light-on-surface-variant hover:text-light-error hover:bg-light-error-container/50 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </Card>
                );
              })
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
