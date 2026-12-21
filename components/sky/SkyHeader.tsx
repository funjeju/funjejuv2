import Link from "next/link";
import { SKY_CAMERAS } from "@/lib/sky/cameras";
import { mungHomeUrl } from "@/lib/sky/mung";

/** 별자리 공통 상단 헤더 — 메인(/)·도민맛집(/food)·틀린그림찾기(/game/spot)가 같은 메뉴를 쓴다. */
export type SkyNavKey = "sky" | "food" | "spot";

type Props = {
  /** 현재 보고 있는 메뉴 — 밑줄·흰색으로 강조 */
  active?: SkyNavKey;
  /** 별자리 메인(/) 위면 섹션 안으로 바로 스크롤되도록 앵커 주소를 쓴다 */
  home?: boolean;
};

function NavItem({
  href,
  active,
  className = "",
  children,
}: {
  href: string;
  active?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative inline-flex items-center transition-colors ${
        active ? "text-white" : "text-[#93A0C4] hover:text-white"
      } ${className}`}
    >
      {children}
      {active && (
        <span aria-hidden="true" className="absolute -bottom-1 left-0 h-px w-full bg-[#8FB4FF]/80" />
      )}
    </Link>
  );
}

export function SkyHeader({ active, home = false }: Props) {
  const skyHref = home ? "#sky" : "/#sky";
  const camsHref = home ? "#cams" : "/#cams";

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-3 md:gap-y-4 md:px-14 md:py-4">
      <Link href="/" className="flex items-center gap-4">
        <span className="sky-serif text-[22px] font-extrabold tracking-[0.24em] text-[#F4F6FF]">FUNJEJU</span>
        <span className="hidden h-[18px] w-px bg-[#2A3350] sm:block" />
        <span className="hidden text-[13px] tracking-[0.08em] text-[#93A0C4] sm:inline">제주 실시간 CCTV</span>
      </Link>
      <nav
        aria-label="주 메뉴"
        className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[13px] font-medium sm:gap-x-6 sm:text-sm"
      >
        <NavItem href={skyHref} active={active === "sky"}>
          <span className="sm:hidden">지도</span>
          <span className="hidden sm:inline">별자리 지도</span>
        </NavItem>
        <NavItem href={camsHref}>
          카메라 목록
        </NavItem>
        <NavItem href="/food" active={active === "food"}>
          도민맛집
        </NavItem>
        <NavItem href="/game/spot" active={active === "spot"}>
          틀린그림찾기
        </NavItem>
        <a
          href={mungHomeUrl("nav")}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1.5 text-[#9FE3BE] hover:text-[#C9F5DC]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#9FE3BE]" />제주멍
        </a>
      </nav>
      <div className="sky-mono hidden items-center gap-2.5 text-xs tracking-[0.14em] text-[#93A0C4] lg:flex">
        <span className="sky-pulse h-2 w-2 rounded-full bg-[#7CF0C8]" />
        {SKY_CAMERAS.length} CAMERAS ON AIR
      </div>
    </header>
  );
}
