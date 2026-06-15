"use client";

import { hexToHsl, readableTextColor } from "@/lib/color";

interface Props {
  hex: string;
  locked: boolean;
  onToggleLock: () => void;
  onCopy: () => void;
  index: number;
}

export default function ColorBlock({
  hex,
  locked,
  onToggleLock,
  onCopy,
  index,
}: Props) {
  const text = readableTextColor(hex);
  const hsl = hexToHsl(hex);
  const subtle = text === "#ffffff" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.6)";

  return (
    <div
      className="group relative flex flex-1 flex-col items-center justify-end overflow-hidden transition-[flex] duration-300 ease-out"
      style={{ backgroundColor: hex }}
    >
      {/* 상단 컨트롤 (lock) */}
      <div className="absolute right-0 top-0 flex w-full items-start justify-end p-3 sm:justify-center">
        <button
          type="button"
          onClick={onToggleLock}
          aria-label={
            locked ? `${index + 1}번 색 잠금 해제` : `${index + 1}번 색 잠금`
          }
          aria-pressed={locked}
          title={locked ? "잠금 해제" : "이 색 고정"}
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 ${
            locked
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
          } hover:scale-110 active:scale-95`}
          style={{
            color: text,
            backgroundColor:
              text === "#ffffff"
                ? "rgba(255,255,255,0.12)"
                : "rgba(0,0,0,0.08)",
          }}
        >
          {locked ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" />
              <path
                d="M8 11V8a4 4 0 1 1 8 0v3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="5"
                y="11"
                width="14"
                height="9"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M8 11V8a4 4 0 0 1 7.5-2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>

      {/* HEX (클릭 시 복사) */}
      <button
        type="button"
        onClick={onCopy}
        aria-label={`${hex} 복사`}
        className="mb-10 flex flex-col items-center gap-1.5 rounded-xl px-4 py-2 transition-transform duration-200 hover:scale-105 active:scale-95 sm:mb-14"
        style={{ color: text }}
      >
        <span className="font-mono text-base font-bold tracking-wide sm:text-xl">
          {hex.replace("#", "")}
        </span>
        {hsl && (
          <span
            className="font-mono text-[10px] tracking-wide sm:text-xs"
            style={{ color: subtle }}
          >
            H{hsl.h} S{hsl.s} L{hsl.l}
          </span>
        )}
        <span
          className="mt-1 flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          style={{ color: subtle }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect
              x="9"
              y="9"
              width="11"
              height="11"
              rx="2"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M5 15V5a2 2 0 0 1 2-2h10"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          복사
        </span>
      </button>
    </div>
  );
}
