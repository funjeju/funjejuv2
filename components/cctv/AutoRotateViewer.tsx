import Link from "next/link";

/**
 * 홈 회전뷰의 옛 자리.
 * 2027-01-01 전환: 모든 CCTV 영상 재생을 종료하고 공식 원본 링크 허브로 안내한다.
 */
export function AutoRotateViewer() {
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border-soft bg-[#0B1220] px-6 text-center">
      <p className="text-base font-bold text-[#F6F8FF]">제주 CCTV는 공식 원본 링크로 안내합니다</p>
      <p className="text-xs leading-5 text-[#93A0C4]">펀제주는 영상을 직접 재생·중계하지 않습니다. 운영 기관의 공식 페이지에서 확인하세요.</p>
      <Link href="/cctv" className="inline-flex h-10 items-center rounded-full bg-[#F6F8FF] px-4 text-xs font-bold text-[#03050A]">
        공식 CCTV 링크 목록 보기 ↗
      </Link>
    </div>
  );
}
