import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    {
      error: "suspended",
      message:
        "제주 실시간 CCTV 서비스가 「도지사에게 바란다」 공식 문의 결과 확인 전까지 임시 중단되었습니다.",
      contact: "064-710-3671",
    },
    { status: 503 }
  );
}
