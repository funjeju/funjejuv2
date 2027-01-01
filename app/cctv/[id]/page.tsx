import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKY_CAMERAS, findSkyCamera } from "@/lib/sky/cameras";
import { getSkyLocation } from "@/lib/sky/locations";
import { skyOperator } from "@/lib/sky/official";
import { SkyCameraPage } from "@/components/sky/SkyCameraPage";

type Props = { params: Promise<{ id: string }> };

const SITE_URL = "https://funjeju.com";

// CCTV 전용 공개 모드: 별자리 화면의 카메라 페이지(옛 주소 그대로)를 미리 만든다.
export async function generateStaticParams() {
  return SKY_CAMERAS.map((c) => ({ id: c.id }));
}

/**
 * 카메라 페이지 메타데이터.
 * 예전에 색인된 제목 공식("{정식명}날씨·실시간 CCTV·가볼만한곳 | {시설} - 펀제주")을 그대로 써서 검색 순위를 이어받는다.
 * 2027-01-01 전환: 펀제주는 영상을 직접 재생하지 않고 운영 기관 공식 페이지로만 연결한다.
 */
async function skyMetadata(id: string): Promise<Metadata | null> {
  const cam = findSkyCamera(id);
  if (!cam) return null;
  const loc = await getSkyLocation(id);
  const op = skyOperator(cam);
  const url = `${SITE_URL}/cctv/${id}`;
  const fac = loc?.facility?.[0] ?? cam.name;
  const title = loc
    ? `${loc.titleLead ?? loc.formal}날씨·실시간 CCTV·가볼만한곳 | ${fac} - 펀제주`
    : `${cam.name} 실시간 CCTV 공식 원본 링크 - 펀제주`;
  const description = loc
    ? `${loc.region ? loc.region + " " : ""}${loc.formal}(${loc.short}) 실시간 CCTV 공식 원본 링크. ${op.name} 공식 페이지로 바로 이동해 지금 날씨·파도·바람을 확인하고, ${loc.formal} 가볼만한 곳·주변 여행 코스·가는 길까지 한눈에. 펀제주는 영상을 직접 재생하지 않고 공식 링크만 안내합니다.`
    : `${cam.name} 실시간 CCTV는 ${op.name} 공식 페이지에서 확인하세요. 펀제주는 영상을 직접 재생하지 않고 공식 원본 링크만 안내합니다.`;
  const image = cam.thumb ? `${SITE_URL}/sky/cams/${id}.jpg` : `${SITE_URL}/og-image.png`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "FunJeju", locale: "ko_KR", type: "website", images: [{ url: image, alt: `${cam.name} 최근 캡처 사진` }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    keywords: loc
      ? [`${loc.formal}날씨`, `${loc.formal} cctv`, `${loc.short}날씨`, `${loc.short} cctv`, `${loc.formal} 실시간`, `${loc.formal} 가볼만한곳`, ...(loc.region ? [loc.region] : []), ...(loc.facility ?? []).map((f) => `${f} 실시간`)]
      : [`${cam.name} cctv`, `${cam.name} 실시간`],
  };
}

// 새 ID 동적 생성 허용 (404 안 나게)
export const dynamicParams = true;
// 캐시 영구 유지 — 어드민 저장 시 app/api/admin/cctv가 revalidatePath로 즉시 반영.
export const revalidate = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const sky = await skyMetadata(id);
  if (!sky) return { title: "CCTV 정보 없음 | FunJeju" };
  return sky;
}

export default async function CctvDetailPage({ params }: Props) {
  const { id } = await params;
  const cam = findSkyCamera(id);
  if (!cam) notFound();
  return <SkyCameraPage cam={cam} loc={await getSkyLocation(id)} />;
}
