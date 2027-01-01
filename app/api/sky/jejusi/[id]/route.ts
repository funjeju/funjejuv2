import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * 옛 제주시 CCTV 스트림 토큰 API.
 * 2027-01-01 전환: 모든 CCTV 재생·프록시를 종료했다. 이 API 는 어떤 경우에도 복구하지 않는다(항상 503).
 */
export async function GET() {
  return NextResponse.json(
    {
      error: "disabled",
      message:
        "제주 실시간 CCTV 직접 재생·프록시는 종료되었습니다. 운영 기관의 공식 CCTV 페이지에서 확인하세요. 펀제주는 공식 원본 링크만 안내합니다.",
      officialHub: "https://funjeju.com/cctv",
    },
    { status: 503 }
  );
}
