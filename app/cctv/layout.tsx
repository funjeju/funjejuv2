import type { Metadata } from "next";
import { SkyFonts } from "@/components/sky/SkyFonts";
import { CctvSuspensionOverlay } from "@/components/sky/CctvSuspensionOverlay";

export const metadata: Metadata = {
  title: "제주 CCTV 공식 원본 링크 안내",
  description:
    "제주특별자치도·제주시·서귀포시 재난안전대책본부, 한라산국립공원, 한국공항공사의 공식 CCTV 페이지로 연결되는 링크 안내. 펀제주는 영상을 직접 재생·중계하지 않습니다.",
  keywords: [
    "제주 실시간 CCTV",
    "제주 CCTV 공식 링크",
    "제주도 CCTV",
    "제주 라이브캠",
    "제주 날씨 실시간",
    "제주 파도",
    "한라산 CCTV",
  ],
};

export default function CctvLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SkyFonts />
      {children}
      <CctvSuspensionOverlay />
    </>
  );
}
