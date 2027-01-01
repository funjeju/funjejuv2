import { SKY_CAMERAS } from "@/lib/sky/cameras";

/**
 * funjeju.com 공개 화면 모드 (2026-11-02~).
 *
 * true  → 공개 화면은 CCTV 별자리(/), 공식 원본 링크 목록(/cctv), 카메라별 페이지(/cctv/{id}, 옛 주소 그대로), 업소 홍보 랜딩(/promo),
 *         도민맛집(/food, /food/*), 틀린그림찾기(/game/spot, /game/spot/*), 옛 영상 주소(/watch/* → 운영 기관 공식 페이지로 이동)만 연다.
 *         나머지 공개 경로는 middleware.ts 가 / 로 돌려보낸다(307, 임시).
 *         기존 페이지·API·데이터는 지우지 않고 그대로 둔다. 관리자(/admin)와 업소 홈페이지(/biz/*)는 계속 열린다.
 * false → 원래 펀제주 전체 화면으로 복귀(원래 홈은 components/legacy/LegacyHomePage.tsx).
 */
export const SKY_ONLY_PUBLIC = true;

const SKY_CAMERA_IDS = new Set(SKY_CAMERAS.map((c) => c.id));

/** /cctv/{별자리 카메라 id} — 예전에 색인된 카메라 주소를 새 디자인으로 다시 연다 */
function isSkyCameraPath(pathname: string): boolean {
  const m = /^\/cctv\/([^/]+)\/?$/.exec(pathname);
  return !!m && SKY_CAMERA_IDS.has(decodeURIComponent(m[1]));
}

/** SKY_ONLY_PUBLIC 일 때 열어 두는 공개 경로 */
export function isSkyPublicPath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/promo" ||
    // 도민맛집 목록·상세 — 별자리 메인과 같은 다크 헤더를 쓰는 독립 화면(isSkyBarePath)
    pathname === "/food" ||
    pathname.startsWith("/food/") ||
    // 틀린그림찾기 목록·플레이 — 2026-12-22 공개 부활
    pathname === "/game/spot" ||
    pathname.startsWith("/game/spot/") ||
    pathname.startsWith("/watch/") ||
    pathname.startsWith("/biz/") ||
    // 공식 원본 링크 목록(/cctv) — 2027-01-01 링크 허브 전환으로 공개
    pathname === "/cctv" ||
    isSkyCameraPath(pathname)
  );
}

/** funjeju 공통 레이아웃(사이드바·헤더·하단탭·챗봇·공지 팝업) 없이 전체 화면으로 그리는 경로 */
export function isSkyBarePath(pathname: string): boolean {
  return (
    SKY_ONLY_PUBLIC &&
    (pathname === "/" ||
      pathname === "/promo" ||
      pathname === "/food" ||
      pathname.startsWith("/food/") ||
      pathname === "/game/spot" ||
      pathname.startsWith("/game/spot/") ||
      pathname.startsWith("/watch/") ||
      pathname === "/cctv" ||
      isSkyCameraPath(pathname))
  );
}
