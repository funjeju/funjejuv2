"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * 공식 원본 링크 안내 팝업 (2027-01-01).
 * - 닫기(×·버튼)는 sessionStorage — 이번 탭에서만 다시 안 뜸
 * - 다시 보지 않기는 localStorage — 이 브라우저에 영구 저장
 * - ESC·배경 클릭으로도 닫힘
 * - 문구는 사용자 확정안 그대로다. 한 글자도 바꾸지 말 것.
 */
const DISMISS_KEY = "funjeju_cctv_linkhub_notice_v3_dismissed";
const SESSION_KEY = "funjeju_cctv_linkhub_notice_v3_closed";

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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNow();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeNow]);

  if (!open) return null;

  return (
    <div
      className="sky-root fixed inset-0 z-[99999] flex items-center justify-center overflow-y-auto bg-[#03050A]/80 p-4 backdrop-blur-sm"
      onClick={closeNow}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cctv-linkhub-notice-title"
        className="relative my-auto w-full max-w-[420px] rounded-2xl border border-[#24304D] bg-[#0B1220] px-5 pb-4 pt-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.6)] sm:px-6 sm:pb-5 sm:pt-6"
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

        <div className="flex flex-col gap-3 pr-6">
          <span className="sky-mono inline-flex w-fit items-center gap-1.5 rounded-full border border-[rgba(143,180,255,0.35)] bg-[rgba(143,180,255,0.10)] px-3 py-1 text-[10.5px] tracking-[0.14em] text-[#A9C0FF]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#8FB4FF]" />
            공식 원본 링크 안내
          </span>
          <h2
            id="cctv-linkhub-notice-title"
            className="sky-serif text-[21px] font-extrabold leading-[1.3] tracking-[-0.02em] text-[#F6F8FF] sm:text-[23px]"
          >
            공식 원본 링크 안내로 전환합니다
          </h2>
        </div>

        <div className="mt-3.5 space-y-2.5 text-[13px] leading-[1.68] text-[#C3CEEE] sm:text-[13.5px]">
          <p>제주도·제주시·서귀포시 공식 안내에 따라 직접 영상 재생은 중단하고, 공식 링크만 최소한으로 안내합니다.</p>
          <p>
            흩어진 페이지를 일일이 찾는 불편을 줄이려 만들었는데, 도에서는 이용 편의보다 다른 가치가 더 중요한가 봅니다.
            그래서 이제는 여러 사이트에 흩어진 공식 원본 링크를 모아 연결해 드리는 방식으로만 제공합니다. 불편을 드려
            죄송합니다.
          </p>
          <p className="text-[#E3E9F8]">마음을 접으려 했던 자체 설치 CCTV에 대한 의욕이 다시 조금씩 생겨나고 있네요.</p>
        </div>

        <p className="mt-3 border-t border-[#1A2238] pt-3 text-[11px] leading-[1.55] text-[#7C89AC] sm:text-[11.5px]">
          ※ 영상 출처: 제주특별자치도·제주시·서귀포시 재난안전대책본부 등 각 운영 기관 · 펀제주는 해당 기관과 제휴·보증 관계가 없는 비공식 링크 안내 서비스입니다.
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
