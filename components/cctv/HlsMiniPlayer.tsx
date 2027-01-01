import { findSkyCamera } from "@/lib/sky/cameras";
import { officialUrlFor } from "@/lib/sky/official";

type Props = {
  id: string;
  /** (미사용) 옛 Worker 프록시 URL — 2027-01-01 영상 재생·프록시 종료 */
  proxyUrl: string | null;
  name: string;
  /** (미사용) 옛 자동재생 옵션 */
  forcePlay?: boolean;
};

/**
 * 컴팩트 미니 플레이어의 옛 자리.
 * 2027-01-01 전환: 영상을 재생하지 않고 운영 기관의 공식 원본 페이지로 보내는 링크 카드로 바뀌었다.
 */
export function HlsMiniPlayer({ id, name }: Props) {
  const cam = findSkyCamera(id);
  const external = !!cam;
  const href = cam ? officialUrlFor(cam) : "/cctv";
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-2xl border border-[#1A2238] bg-[#0A0F1E] px-4 text-center transition-colors hover:border-[#3A4A72]"
    >
      <span className="text-sm font-bold text-[#F6F8FF]">{name}</span>
      <span className="sky-mono text-[10.5px] tracking-[0.14em] text-[#8FB4FF]">공식 링크 안내</span>
      <span className="text-xs text-[#93A0C4]">공식 사이트에서 보기 ↗</span>
    </a>
  );
}
