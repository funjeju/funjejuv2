import Link from "next/link";

/** 별자리 테마 페이지 공통 푸터 (도민맛집·틀린그림찾기) */
export function SkyFooter({ note }: { note?: string }) {
  return (
    <footer className="relative mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[#141B2E] px-5 pb-10 pt-8 text-xs leading-[1.8] text-[#6F7BA0] md:px-14">
      <span>{note ?? "펀제주 FunJeju · 제주 도민맛집 · 제주 틀린그림찾기"}</span>
      <Link href="/" className="hover:text-white">
        ← 별자리 지도로 돌아가기
      </Link>
    </footer>
  );
}
