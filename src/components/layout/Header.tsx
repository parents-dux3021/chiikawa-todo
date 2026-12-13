"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Coins, ListTodo, Store } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { RANK_STEPS } from "@/lib/constants";

const NAV_ITEMS = [
  { href: "/", label: "할 일", icon: ListTodo },
  { href: "/shop", label: "상점", icon: Store },
  { href: "/status", label: "기록", icon: BarChart3 },
] as const;

export function Header() {
  const pathname = usePathname();
  const { state } = useAppState();
  const rank = RANK_STEPS[state.rankIndex] ?? RANK_STEPS[0];

  return (
    <header className="sticky top-0 z-30 bg-light-inverse-surface text-light-inverse-on-surface border-b-2 border-light-on-surface">
      <div className="max-w-[1200px] mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        {/* Brand Mark */}
        <Link href="/" className="flex items-center gap-gutter-sm shrink-0">
          <div className="relative w-9 h-9 rounded-[8px] bg-[#FAF8F3] flex items-center justify-center border-2 border-light-on-surface shadow-[1px_1px_0px_#3B2B23] overflow-hidden">
            <Image
              src="/images/partner-pudding.png"
              alt="우사기 로고"
              fill
              sizes="36px"
              className="object-contain p-0.5 mix-blend-multiply"
            />
          </div>
          <div className="flex items-baseline gap-gutter-sm">
            <span className="font-display text-[18px] font-bold leading-6 tracking-tight text-light-inverse-on-surface">
              KUSA LABOR
            </span>
            <span className="hidden sm:inline font-mono text-[12px] font-medium tracking-[0.4px] text-light-inverse-primary">
              QUEST OS
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="주 메뉴"
          className="hidden md:flex items-center gap-gutter-xs bg-light-surface-container-low p-1 rounded-full border-2 border-light-on-surface"
        >
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[12px] font-semibold transition-colors duration-120 ease-out ${
                  active
                    ? "bg-light-primary text-light-on-primary"
                    : "text-light-on-surface-variant hover:text-light-on-surface"
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Rank & Coin Balance */}
        <div className="flex items-center gap-gutter-sm shrink-0">
          <Link
            href="/status"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-light-primary text-light-on-primary border-2 border-light-on-surface text-[12px] font-semibold"
          >
            <span className="font-mono text-[11px]">검정</span>
            <span>{rank.shortLabel}</span>
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[6px] bg-light-secondary-container text-light-on-secondary-container border-2 border-light-on-surface shadow-[2px_2px_0px_#3B2B23]"
          >
            <Coins className="w-4 h-4 text-light-secondary" aria-hidden="true" />
            <span className="font-mono text-[14px] font-semibold tabular-nums">
              {state.coins} C
            </span>
          </Link>
        </div>
      </div>

      {/* Mobile Navigation Strip */}
      <nav
        aria-label="모바일 메뉴"
        className="md:hidden border-t-2 border-light-outline-variant px-gutter-md py-1.5 grid grid-cols-3 gap-gutter-xs bg-light-inverse-surface"
      >
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-[8px] text-[12px] font-semibold transition-colors duration-120 ease-out ${
                active
                  ? "bg-light-primary text-light-on-primary"
                  : "text-light-on-surface-variant"
              }`}
            >
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
