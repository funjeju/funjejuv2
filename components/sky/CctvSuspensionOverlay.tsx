"use client";

import { useCallback, useEffect, useState } from "react";

/** 「다시 보지 않기」 — 이 브라우저에 영구 저장(기존 팝업과 충돌하지 않는 새 키) */
const DISMISS_KEY = "funjeju_cctv_notice_v2_dismissed";
/** 「닫기」 — 이번 세션(탭)에서만 다시 안 뜨게 */
const SESSION_KEY = "funjeju_cctv_notice_v2_closed";

export function CctvSuspensionOverlay() {
  // 첫 SSR 에서는 그리지 않고, 마운트 후 저장값을 확인해 띄운다(닫은 사람에게 깜빡임 없음).
  const [open, setOpen] = useState(false);

  const closeNow = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* 저장소 접근 불가 환경은 무시 */
    }
    setOpen(false);
  }, []);

  const dismissForever = useCallback(() => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* 저장소 접근 불가 환경은 무시 */
    }
    setOpen(false);
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
      if (sessionStorage.getItem(SESSION_KEY) === "1") return;
    } catch {
      // 저장소 접근 불가 환경에서도 팝업은 그대로 표시
    }
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNow();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeNow]);

  if (!open) return null;

  return (
    <div
      className="sky-root fixed inset-0 z-[99999] flex items-center justify-center bg-[#03050A]/75 p-4 backdrop-blur-sm"
      onClick={closeNow}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="안내"
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-[400px] overflow-y-auto rounded-2xl border border-[#24304D] bg-[#0B1220] px-5 pb-4 pt-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.55)] sm:px-6 sm:pb-5 sm:pt-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeNow}
          aria-label="닫기"
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full text-[#93A0C4] transition-colors hover:bg-white/5 hover:text-white"
        >
          <svg aria-hidden="true" width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M2 2l10 10M12 2L2 12" />
          </svg>
        </button>

        <div className="space-y-3 pr-5 text-[13.5px] leading-[1.75] text-[#C3CEEE] sm:text-[14px]">
          <p>
            제주도에서{" "}
            <strong className="font-semibold text-[#F6F8FF]">
              &quot;보안 강화가 우선이고, 현재 법적 조치 계획은 없다&quot;
            </strong>
            는 답변(10893번)을 받았습니다.
          </p>
          <p>혹시 법적 조치하시기 전에 연락 한 번만 다시 주세요~~ 너무 무섭게 하지 마시구요. 😅</p>
          <p>부디 시스템 어여 보완돼서 많은 분들이 더 편하게 보시고, 펀제주가 진짜 없어져도 될 날이 빨리 오길 바랍니다.</p>
        </div>

        <p className="mt-3 text-[11.5px] leading-[1.6] text-[#7C89AC]">
          ※ 영상의 출처는 제주특별자치도·제주시·서귀포시 재난안전대책본부입니다.
        </p>

        <div className="mt-4 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={dismissForever}
            className="h-9 rounded-full border border-[#2A3350] px-4 text-[13px] font-medium text-[#C3CEEE] transition-colors hover:border-[#4A5578] hover:text-white"
          >
            다시 보지 않기
          </button>
          <button
            type="button"
            onClick={closeNow}
            className="h-9 rounded-full bg-[#8FB4FF] px-5 text-[13px] font-bold text-[#061020] transition-colors hover:bg-[#A9C5FF]"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
