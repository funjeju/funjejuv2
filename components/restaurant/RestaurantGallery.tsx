"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import type { RestaurantSummary } from "@/types/restaurant";
import { FoodMap } from "@/components/restaurant/FoodMap";
import { useMySpot } from "@/hooks/useMySpot";
import { ShareButton } from "@/components/common/ShareButton";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://funjeju.com";

type Props = {
  restaurants: RestaurantSummary[];
  regions: string[];
  menus: string[];
};

const PAGE_SIZE = 24;

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Fisher-Yates shuffle (stable reference)
function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const CHIP_ON = "border-[#F6F8FF] bg-[#F6F8FF] text-[#03050A]";
const CHIP_OFF = "border-[#2A3350] text-[#C3CEEE] hover:border-[#4A5578]";

export function RestaurantGallery({ restaurants, regions, menus }: Props) {
  const [activeRegion, setActiveRegion] = useState<string>("전체");
  const [activeMenu, setActiveMenu] = useState<string>("전체");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const { isSpot, toggle: toggleSpot } = useMySpot();
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState<"pending" | "ok" | "denied">("pending");
  // 위치 거부 시에만 랜덤 순서를 한 번 만들어 둔다 (서버 렌더와 하이드레이션 불일치 방지)
  const [randomOrder, setRandomOrder] = useState<RestaurantSummary[] | null>(null);

  useEffect(() => {
    if (!navigator.geolocation) {
      const t = setTimeout(() => setGeoStatus("denied"), 0);
      return () => clearTimeout(t);
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => { setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }); setGeoStatus("ok"); },
      () => { setRandomOrder((prev) => prev ?? shuffled(restaurants)); setGeoStatus("denied"); },
      { timeout: 5000 }
    );
  }, [restaurants]);

  // 기본 순서: 위치 OK → 거리순, 아니면 랜덤
  const baseOrder = useMemo(() => {
    if (geoStatus === "ok" && userPos) {
      return [...restaurants].sort((a, b) => {
        const da = a.lat && a.lng ? distanceKm(userPos.lat, userPos.lng, a.lat, a.lng) : 9999;
        const db2 = b.lat && b.lng ? distanceKm(userPos.lat, userPos.lng, b.lat, b.lng) : 9999;
        return da - db2;
      });
    }
    if (geoStatus === "denied" && randomOrder) return randomOrder;
    return restaurants; // pending: 원래 순서
  }, [geoStatus, userPos, restaurants, randomOrder]);

  const filtered = useMemo(() => {
    return baseOrder.filter((r) => {
      if (activeRegion !== "전체" && r.region !== activeRegion) return false;
      if (activeMenu !== "전체" && r.menu !== activeMenu) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          r.title.toLowerCase().includes(q) ||
          r.shortDescription.toLowerCase().includes(q) ||
          r.region.toLowerCase().includes(q) ||
          r.menu.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [baseOrder, activeRegion, activeMenu, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function resetPage() { setPage(1); }

  return (
    <div>
      {/* 검색 + 필터 */}
      <div className="mb-5 space-y-4">
        {/* 검색바 */}
        <div className="flex items-center gap-2 rounded-2xl border border-[#1A2238] bg-[#0A0F1E] px-4 py-2.5 transition-colors focus-within:border-[#8FB4FF]/60">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0 text-[#6F7BA0]">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.6-3.6" strokeLinecap="round" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); resetPage(); }}
            placeholder="식당 이름·메뉴·지역 검색"
            className="min-w-0 flex-1 bg-transparent text-sm text-[#E8EEFF] placeholder:text-[#5D6A8E] outline-none"
          />
          {search && (
            <button type="button" onClick={() => setSearch("")} aria-label="검색어 지우기" className="shrink-0 text-[#6F7BA0] hover:text-white">
              ✕
            </button>
          )}
          <div className="ml-2 flex shrink-0 overflow-hidden rounded-full border border-[#2A3350] bg-[#0A0F1E] text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={["px-3 py-1 transition-colors", viewMode === "grid" ? "bg-[#F6F8FF] text-[#03050A]" : "text-[#93A0C4] hover:text-white"].join(" ")}
            >
              목록
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              className={["px-3 py-1 transition-colors", viewMode === "map" ? "bg-[#F6F8FF] text-[#03050A]" : "text-[#93A0C4] hover:text-white"].join(" ")}
            >
              지도
            </button>
          </div>
        </div>

        {/* 메뉴 필터 */}
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-[#8FB4FF]">메뉴</p>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible">
            {["전체", ...menus].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setActiveMenu(m); resetPage(); }}
                className={[
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  activeMenu === m ? CHIP_ON : CHIP_OFF,
                ].join(" ")}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* 지역 필터 */}
        <div>
          <p className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-[#8FB4FF]">지역</p>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible">
            {["전체", ...regions].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => { setActiveRegion(r); resetPage(); }}
                className={[
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  activeRegion === r ? CHIP_ON : CHIP_OFF,
                ].join(" ")}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* 결과 카운트 + 위치 상태 */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#1A2238] bg-[rgba(8,12,24,0.6)] px-4 py-2.5">
          <p className="min-w-0 text-xs font-medium text-[#C3CEEE]">
            <span className="font-bold text-[#7CF0C8]">{filtered.length}개</span>의 도민맛집
            {geoStatus === "ok" && <span className="ml-2 text-[11px] text-[#7CF0C8]">· 거리순</span>}
            {geoStatus === "denied" && <span className="ml-2 text-[11px] text-[#6F7BA0]">· 랜덤순</span>}
          </p>
          {(activeRegion !== "전체" || activeMenu !== "전체" || search) && (
            <button
              type="button"
              onClick={() => { setActiveRegion("전체"); setActiveMenu("전체"); setSearch(""); resetPage(); }}
              className="shrink-0 text-[11px] font-semibold text-[#FFD58A] hover:underline"
            >
              필터 초기화
            </button>
          )}
        </div>
      </div>

      {/* 지도 뷰 */}
      {viewMode === "map" && (
        <div>
          <FoodMap restaurants={filtered} />
        </div>
      )}

      {/* 갤러리 그리드 */}
      {viewMode === "grid" && (
      pageItems.length === 0 ? (
        <div className="flex flex-col items-center py-20 text-center">
          <p className="text-4xl text-[#2A3350]">🍽️</p>
          <p className="mt-3 text-sm font-bold text-[#F6F8FF]">해당 조건의 맛집이 없어요</p>
          <p className="mt-1 text-xs text-[#93A0C4]">다른 필터로 검색해보세요</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {pageItems.map((r) => (
            <Link
              key={r.id}
              href={`/food/${r.id}`}
              className="group overflow-hidden rounded-2xl border border-[#1A2238] bg-[#0A0F1E] transition-all duration-300 hover:border-[#A9C0FF]/50 hover:shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
            >
              <div className="relative aspect-square overflow-hidden bg-[#0B1020]">
                {r.thumbnail ? (
                  <Image
                    src={r.thumbnail}
                    alt={r.title}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-5xl opacity-25">🍽️</div>
                )}
                {r.options?.includes("펀제주인증") && (
                  <span className="absolute left-2 top-2 rounded-full bg-[#FFD58A] px-2 py-0.5 text-[9px] font-bold text-[#06140D] shadow">
                    ✓ 펀제주 인증
                  </span>
                )}
                {/* 마이스팟 저장 버튼 */}
                {r.lat && r.lng && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      toggleSpot(`food_${r.id}`, {
                        name: r.title,
                        category: "맛집",
                        lat: r.lat!,
                        lng: r.lng!,
                        address: r.region,
                        source: "food",
                        imageUrl: r.thumbnail || undefined,
                        detailUrl: `/food/${r.id}`,
                      });
                    }}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[rgba(3,5,10,0.65)] text-sm text-[#FFD58A] backdrop-blur transition-transform hover:bg-[rgba(3,5,10,0.85)] active:scale-90"
                    title={isSpot(`food_${r.id}`) ? "마이스팟에서 제거" : "마이스팟에 저장"}
                  >
                    {isSpot(`food_${r.id}`) ? "★" : "☆"}
                  </button>
                )}
                {/* 공유 버튼 — 글자 영역을 넓게 쓰도록 사진 위에 겹친다 */}
                <div className="absolute bottom-2 right-2" onClick={(e) => e.preventDefault()}>
                  <ShareButton
                    title={`${r.title} — 제주 도민맛집 | FunJeju`}
                    url={`${BASE_URL}/food/${r.id}`}
                    description={r.shortDescription}
                    imageUrl={r.thumbnail ?? undefined}
                    compact
                    sky
                  />
                </div>
              </div>
              <div className="p-3">
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <span className="text-[10px] font-bold text-[#8FB4FF]">{r.menu}</span>
                  <span className="text-[10px] text-[#6F7BA0]">· {r.region}</span>
                </div>
                <p className="mt-1 line-clamp-1 text-[13px] font-bold text-[#F6F8FF] transition-colors group-hover:text-[#8FB4FF]">
                  {r.title}
                </p>
                <p className="mt-1 line-clamp-2 text-[11px] leading-[1.55] text-[#93A0C4]">
                  {r.shortDescription}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ))}

      {/* 페이지네이션 (목록 뷰에서만) */}
      {viewMode === "grid" && totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-full border border-[#2A3350] bg-[#0A0F1E] px-4 py-1.5 text-xs font-semibold text-[#E8EEFF] transition-colors hover:border-[#4A5578] disabled:opacity-30"
          >
            ‹ 이전
          </button>
          <span className="px-3 text-xs font-bold text-[#93A0C4]">
            {page} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="rounded-full border border-[#2A3350] bg-[#0A0F1E] px-4 py-1.5 text-xs font-semibold text-[#E8EEFF] transition-colors hover:border-[#4A5578] disabled:opacity-30"
          >
            다음 ›
          </button>
        </div>
      )}
    </div>
  );
}
