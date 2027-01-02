import { NextRequest, NextResponse } from "next/server";
import { SKY_ONLY_PUBLIC, isSkyPublicPath } from "@/constants/public-mode";
import { isHiddenFoodId } from "@/constants/hidden-food";
import { findSkyCamera } from "@/lib/sky/cameras";
import { officialUrlFor } from "@/lib/sky/official";

function safeDecode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}

// 비노출 도민맛집 상세 응답(410 Gone) — 최소한의 안내 페이지만 담는다.
const HIDDEN_FOOD_GONE_HTML = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>삭제된 페이지 | 펀제주</title>
<style>
  html,body{margin:0;height:100%;background:#0b1020;color:#e8ecf7;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
  main{min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;box-sizing:border-box}
  h1{margin:0;font-size:56px;font-weight:800;letter-spacing:-0.02em;color:#c8f751}
  p{margin:0;font-size:17px;color:#c3cbe0}
  a{margin-top:14px;display:inline-block;padding:11px 22px;border-radius:999px;background:#c8f751;color:#0b1020;font-weight:700;text-decoration:none}
</style>
</head>
<body>
<main>
  <h1>410</h1>
  <p>삭제된 페이지입니다.</p>
  <a href="/food">도민맛집 목록으로</a>
</main>
</body>
</html>`;

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // /admin/* 경로 보호 (login 페이지 제외)
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const cookie = req.cookies.get("admin_auth")?.value;
    if (cookie !== process.env.ADMIN_SECRET) {
      // 로그인 페이지로 리다이렉트
      const loginUrl = new URL("/admin/login", req.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 비노출 도민맛집 상세 — ISR 캐시를 타지 않고 middleware에서 바로 HTTP 410 Gone을 응답한다.
  const hiddenFoodMatch = /^\/food\/([^/]+)\/?$/.exec(pathname);
  if (hiddenFoodMatch && isHiddenFoodId(safeDecode(hiddenFoodMatch[1]))) {
    return new NextResponse(HIDDEN_FOOD_GONE_HTML, {
      status: 410,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "CDN-Cache-Control": "no-store",
        "Vercel-CDN-Cache-Control": "no-store",
      },
    });
  }

  // 옛 영상 새 창 주소(/watch/{id}) — 2027-01-01 링크 허브 전환으로 영상 재생을 종료했다.
  // 들어오는 즉시 해당 지점 운영 기관의 공식 원본 페이지로 보낸다(307). 모르는 id는 공식 링크 목록으로.
  if (SKY_ONLY_PUBLIC) {
    const watchMatch = /^\/watch\/([^/]+)\/?$/.exec(pathname);
    if (watchMatch) {
      const cam = findSkyCamera(safeDecode(watchMatch[1]));
      return NextResponse.redirect(cam ? officialUrlFor(cam) : new URL("/cctv", req.url));
    }
    // 옛 4분할 멀티뷰도 공식 링크 목록으로.
    if (pathname === "/cctv/multiview" || pathname.startsWith("/cctv/multiview/")) {
      return NextResponse.redirect(new URL("/cctv", req.url));
    }
  }

  // CCTV 전용 공개 모드 — 별자리(/)·홍보 랜딩·영상 새 창 외의 공개 화면은 / 로 (임시 307, 페이지는 지우지 않음)
  if (SKY_ONLY_PUBLIC && !pathname.startsWith("/admin") && !isSkyPublicPath(pathname)) {
    return NextResponse.redirect(new URL("/", req.url), 307);
  }

  return NextResponse.next();
}

export const config = {
  // _next 정적 파일, API, 확장자가 있는 파일(robots.txt, sitemap.xml, 이미지 등)은 건너뛴다
  // 이전 값: matcher: ["/admin/:path*"],
  matcher: ["/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)"],
};
