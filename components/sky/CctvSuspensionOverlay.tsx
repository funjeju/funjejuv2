"use client";

import { useEffect } from "react";

export function CctvSuspensionOverlay() {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevTouchAction = document.body.style.touchAction;
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.touchAction = prevTouchAction;
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cctv-suspension-title"
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-[#0b1220]/80 p-4 backdrop-blur-md select-none"
      onClick={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.preventDefault()}
    >
      <div className="w-full max-w-[440px] rounded-3xl bg-white px-6 py-8 text-center shadow-[0_24px_64px_rgba(0,0,0,0.45)] sm:px-8 sm:py-9">
        <div className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full bg-[#fef3c7] px-3.5 py-1.5 text-[13px] font-bold text-[#92400e]">
          <span
            aria-hidden="true"
            className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#d97706] text-[9px] font-black text-white"
          >
            II
          </span>
          임시 중단 안내
        </div>

        <h1
          id="cctv-suspension-title"
          className="text-[22px] font-extrabold leading-[1.35] tracking-[-0.03em] text-[#0f172a] sm:text-[24px]"
        >
          제주 실시간 CCTV 서비스를
          <br />
          잠시 중단합니다
        </h1>

        <div className="mt-5 space-y-3 text-[14px] leading-[1.68] text-[#334155] sm:text-[14.5px]">
          <p>
            <strong>2026년 12월 22일 오전 9:04</strong>, 제주특별자치도
            자연재난과 상황경보팀(
            <strong className="font-bold text-[#0f172a]">064-710-3652</strong>
            ) 측의 중단 요청 전화를 받고 우선 PC·모바일 전체 CCTV 화면을 임시
            중단했습니다.
          </p>
          <p>
            공공의 목적에 맞게 도청 홈페이지에서도 대중에게 공개 중인 재난감시
            영상을 더 많은 도민과 방문객이 함께 보고 살피면 좋을 텐데, 막는
            이유를 확인하기 어렵습니다.
          </p>
          <p>
            이에{" "}
            <strong className="font-bold text-[#0f172a]">
              「도지사에게 바란다」
            </strong>
            를 통해 공식 문의를 진행하고, 답변 결과에 따라 향후 공개 여부를
            결정하겠습니다.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 rounded-2xl bg-[#f8fafc] px-3 py-3 text-[11.5px] font-medium text-[#64748b] sm:gap-2 sm:text-[12px]">
          <span>중단 요청 전화 접수</span>
          <span aria-hidden="true" className="text-[#94a3b8]">
            →
          </span>
          <span className="font-bold text-[#0f172a]">
            도지사에게 바란다 문의
          </span>
          <span aria-hidden="true" className="text-[#94a3b8]">
            →
          </span>
          <span>결과에 따라 결정</span>
        </div>

        <p className="mt-5 text-[12px] text-[#94a3b8]">
          수신 확인: 064-710-3652 (2026.12.22 오전 9:04)
        </p>
      </div>
    </div>
  );
}
