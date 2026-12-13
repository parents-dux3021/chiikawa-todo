"use client";

import Image from "next/image";
import { Sparkles } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { Card } from "@/components/ui/Card";
import { PARTNER_ORDER, PARTNERS } from "@/lib/constants";

export function PartnerStage() {
  const { state, customSpeech, setPartner, cheerPartner } = useAppState();
  const partner = PARTNERS[state.currentPartner];
  const speech = customSpeech ?? partner.idleLines[0];

  return (
    <Card className="flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full bg-light-primary"
            aria-hidden="true"
          />
          <span className="font-mono text-[12px] font-medium tracking-[0.4px] text-light-primary">
            PARTNER STAGE
          </span>
        </div>
        <span className="text-[12px] font-medium text-light-on-surface-variant">
          {partner.badgeText}
        </span>
      </div>

      {/* Speech Bubble */}
      <div className="ink-bubble bg-light-surface-variant px-4 py-3 text-[14px] leading-[22px] text-light-on-surface min-h-[68px] flex items-center">
        <p>{speech}</p>
      </div>

      {/* Mascot Portrait */}
      <div className="relative rounded-[14px] border-2 border-light-on-surface bg-[#FAF8F3] overflow-hidden aspect-square flex items-center justify-center">
        <Image
          src={partner.image}
          alt={partner.alt}
          fill
          sizes="(max-width: 1024px) 100vw, 340px"
          className="object-contain p-3 mix-blend-multiply"
          priority
        />
        <button
          type="button"
          onClick={cheerPartner}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-light-secondary-container text-light-on-secondary-container border-2 border-light-on-surface text-[12px] font-semibold shadow-[2px_2px_0px_#3B2B23] cursor-pointer ink-press"
        >
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          응원하기
        </button>
      </div>

      <p className="text-[13px] font-semibold text-light-on-surface text-center">
        {partner.role}
      </p>

      {/* Partner Switcher */}
      <div className="grid grid-cols-3 gap-gutter-sm">
        {PARTNER_ORDER.map((id) => {
          const item = PARTNERS[id];
          const active = state.currentPartner === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setPartner(id)}
              aria-pressed={active}
              className={`px-2 py-2 rounded-[8px] border-2 text-[13px] font-semibold cursor-pointer transition-colors duration-120 ease-out ${
                active
                  ? "bg-light-primary text-light-on-primary border-light-on-surface shadow-[1px_1px_0px_#3B2B23]"
                  : "bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:border-light-primary hover:text-light-on-surface"
              }`}
            >
              {item.name}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
