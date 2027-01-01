import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

/**
 * 옛 4분할 멀티뷰(/cctv/multiview).
 * 2027-01-01 전환: 모든 CCTV 재생을 끄고 공식 원본 링크 허브로 옮겼다. 이 주소는 공식 링크 목록으로 보낸다.
 */
export default function CctvMultiviewPage() {
  redirect("/cctv");
}
