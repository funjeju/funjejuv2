import type { Metadata } from "next";
import { SKY_ONLY_PUBLIC } from "@/constants/public-mode";
import { SkyFonts } from "@/components/sky/SkyFonts";
import { CctvSuspensionOverlay } from "@/components/sky/CctvSuspensionOverlay";
import { SkyHome } from "@/components/sky/SkyHome";
import { SKY_CAMERAS } from "@/lib/sky/cameras";
import LegacyHomePage from "@/components/legacy/LegacyHomePage";

// 카메라 지점 수는 lib/sky/cameras.ts 목록 길이에서 가져온다. 목록에 넣고 빼면 화면·제목·설명의 숫자가 함께 바뀐다.
const CAM_COUNT = SKY_CAMERAS.length;

// 홈 SEO — 공식 CCTV 원본 링크 허브 기준. 원래 홈 메타데이터는 components/legacy/LegacyHomePage.tsx 의 legacyHomeMetadata 에 보존.
// 2027-01-01 전환: 펀제주는 영상을 직접 재생·중계하지 않고 운영 기관의 공식 원본 페이지만 연결한다.
export const metadata: Metadata = {
  title: { absolute: `펀제주 — 제주 CCTV 공식 원본 링크 ${CAM_COUNT}곳 | 제주 바다와 한라산` },
  description:
    `펀제주(funjeju)에서 제주 해안과 한라산 CCTV ${CAM_COUNT}곳의 공식 원본 페이지를 별자리 지도에서 한눈에 찾아 연결합니다. 제주특별자치도·제주시·서귀포시 재난안전대책본부 등 운영 기관의 공식 사이트로 새 창에서 이동합니다.`,
  alternates: { canonical: "/" },
  keywords: [
    "펀제주", "funjeju", "제주 cctv", "제주도 cctv", "제주 실시간 cctv", "제주 라이브캠",
    "제주 cctv 공식 링크", "제주날씨", "제주도날씨", "오늘 제주 날씨", "제주 실시간 날씨", "실시간제주", "지금 제주", "한라산 cctv",
  ],
  openGraph: {
    title: `펀제주 — 제주 CCTV 공식 링크 ${CAM_COUNT}개의 별`,
    description: `제주 해안과 한라산 CCTV ${CAM_COUNT}곳의 공식 원본 링크를 별자리 지도로 모았습니다. 별을 누르면 운영 기관의 공식 페이지가 새 창에서 열립니다.`,
    url: "https://funjeju.com",
    siteName: "FunJeju",
    locale: "ko_KR",
    type: "website",
  },
};

export const revalidate = false; // 영구 캐시 — 별자리 화면은 데이터 조회가 없다. 원래 홈도 revalidatePath("/")로 갱신되던 구조 그대로.

export default function HomePage() {
  if (!SKY_ONLY_PUBLIC) return <LegacyHomePage />;
  return (
    <>
      <SkyFonts />
      <SkyHome />
      <CctvSuspensionOverlay />
    </>
  );
}
