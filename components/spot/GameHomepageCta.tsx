"use client";

import { useMySpot } from "@/hooks/useMySpot";
import type { MySpotCategory } from "@/types/my-spot";

type GameSpot = {
  id: string;
  name: string;
  category: MySpotCategory;
  lat: number;
  lng: number;
  address?: string;
  imageUrl?: string;
  detailUrl?: string;
};

/** 틀린그림찾기 게임 아래: 연결 업체 홈페이지 CTA + 마이스팟 찜하기 */
export function GameHomepageCta({
  homepageUrl,
  homepageName,
  spot,
}: {
  homepageUrl: string;
  homepageName?: string;
  spot?: GameSpot | null;
}) {
  const { isSpot, toggle } = useMySpot();
  const saved = spot ? isSpot(spot.id) : false;
  const external = !homepageUrl.startsWith("/");

  return (
    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
      <a
        href={homepageUrl}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#F6F8FF] px-5 py-3.5 text-sm font-bold !text-[#03050A] transition-colors hover:bg-white"
      >
        🏠 {homepageName || "이 가게"} 홈페이지 보러가기 →
      </a>
      {spot && (
        <button
          type="button"
          onClick={() =>
            toggle(spot.id, {
              name: spot.name,
              category: spot.category,
              lat: spot.lat,
              lng: spot.lng,
              address: spot.address,
              source: "game",
              imageUrl: spot.imageUrl,
              detailUrl: spot.detailUrl,
            })
          }
          className={[
            "flex shrink-0 items-center justify-center gap-1.5 rounded-full border px-5 py-3.5 text-sm font-bold transition-colors",
            saved
              ? "border-[#FFD58A] bg-[#FFD58A]/10 text-[#FFD58A]"
              : "border-[#2A3350] bg-[#0A0F1E] text-[#C3CEEE] hover:border-[#4A5578] hover:text-white",
          ].join(" ")}
          title={saved ? "마이스팟에서 빼기" : "마이스팟에 저장"}
        >
          {saved ? "⭐ 찜함" : "☆ 마이스팟 찜"}
        </button>
      )}
    </div>
  );
}
