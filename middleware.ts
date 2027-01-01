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

  // 비노출 도민맛집 상세 — 페이지는 notFound()로 비노출 처리하고, 응답 헤더에도 noindex를 붙인다.
  const hiddenFoodMatch = /^\/food\/([^/]+)\/?$/.exec(pathname);
  if (hiddenFoodMatch && isHiddenFoodId(safeDecode(hiddenFoodMatch[1]))) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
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
