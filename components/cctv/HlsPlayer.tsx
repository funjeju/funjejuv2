import Link from "next/link";

type Props = {
  /** (미사용) 옛 Worker 프록시 URL — 2027-01-01 영상 재생·프록시 종료 */
  proxyUrl: string | null;
  /** 스트림이 없을 때 표시할 CCTV 이름 */
  label?: string;
  /** (미사용) 통계용 cctv ID */
  cctvId?: string;
  /** (미사용) 통계용 cctv 이름 */
  cctvName?: string;
};

/**
 * 2027-01-01 전환: 펀제주는 모든 CCTV 영상 재생·프록시를 종료했다.
 * 옛 레거시 화면이 이 컴포넌트를 부르면 재생 대신 공식 원본 링크 목록으로 안내한다.
 */
export function HlsPlayer({ label, cctvName }: Props) {
  return (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border-soft bg-[#0B1220] px-5 text-center">
      <p className="text-sm font-bold text-[#F6F8FF]">{label ?? cctvName ?? "제주 CCTV"}</p>
      <p className="text-xs leading-5 text-[#93A0C4]">
        펀제주는 CCTV 영상을 직접 재생하지 않습니다.
        <br />
        운영 기관의 공식 원본 페이지에서 확인하세요.
      </p>
      <Link href="/cctv" className="inline-flex h-10 items-center rounded-full bg-[#F6F8FF] px-4 text-xs font-bold text-[#03050A]">
        공식 CCTV 링크 목록 보기 ↗
      </Link>
    </div>
  );
}
