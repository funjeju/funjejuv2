import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { findSkyCamera } from "@/lib/sky/cameras";
import { officialUrlFor } from "@/lib/sky/official";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cam = findSkyCamera((await params).id);
  return {
    title: cam ? `${cam.name} 공식 CCTV 페이지로 이동` : "실시간 CCTV",
    robots: { index: false, follow: false },
  };
}

/**
 * 옛 영상 새 창 주소(/watch/{id}).
 * 2027-01-01 전환: 펀제주는 영상을 직접 재생하지 않으므로, 이 주소로 들어오면
 * 해당 지점 운영 기관의 공식 원본 페이지로 바로 보낸다.
 */
export default async function WatchPage({ params }: Props) {
  const cam = findSkyCamera((await params).id);
  if (!cam) notFound();
  redirect(officialUrlFor(cam));
}
