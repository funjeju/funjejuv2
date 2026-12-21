"use client";

import { useState } from "react";
import { ShopRequestModal } from "./ShopRequestModal";

/** 틀린그림찾기 목록의 "우리 가게도 만들어주세요" CTA → 접수 모달 */
export function ShopRequestCta() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[rgba(255,214,140,0.35)] bg-[rgba(255,214,140,0.05)] p-4 text-left transition-colors hover:border-[rgba(255,214,140,0.6)] hover:bg-[rgba(255,214,140,0.08)]"
      >
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#F6F8FF]">우리 가게도 만들어주세요!</p>
          <p className="mt-0.5 text-xs leading-[1.6] text-[#93A0C4] [word-break:keep-all]">가게명·키워드·사진만 남기면 담당자가 우리 가게 틀린그림찾기를 만들어 드려요.</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#FFD58A] px-3.5 py-2 text-xs font-bold text-[#06140D]">신청하기 →</span>
      </button>
      {open && <ShopRequestModal onClose={() => setOpen(false)} />}
    </>
  );
}
