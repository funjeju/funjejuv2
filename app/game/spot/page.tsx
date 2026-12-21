import type { Metadata } from "next";
import Link from "next/link";
import { listGames } from "@/lib/spot";
import { ShopRequestCta } from "@/components/spot/ShopRequestCta";
import { SkyHeader } from "@/components/sky/SkyHeader";
import { SkyFooter } from "@/components/sky/SkyFooter";
import { SkyFonts } from "@/components/sky/SkyFonts";

// 새 문제·플레이 횟수가 바로 반영되도록 매 요청 렌더 (Firestore 단순 조회라 가벼움)
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "제주 틀린그림찾기 — 제주 사진으로 즐기는 게임 | 펀제주",
  description: "제주 풍경·맛집 사진으로 만든 틀린그림찾기. 가장 빠른 시간에 도전하고 랭킹에 이름을 올려보세요.",
  keywords: ["제주 틀린그림찾기", "제주 게임", "제주 사진", "틀린그림찾기"],
  alternates: { canonical: "https://funjeju.com/game/spot" },
};

export default async function SpotGalleryPage() {
  const games = await listGames({ publishedOnly: true, limit: 60 });

  return (
    <>
      <SkyFonts />
      <div
        className="sky-root flex min-h-screen flex-col text-[#E8EEFF]"
        style={{
          backgroundColor: "#03050A",
          backgroundImage:
            "radial-gradient(ellipse 60% 40% at 78% 0%, rgba(64,86,190,0.18), transparent 70%), radial-gradient(ellipse 50% 36% at 8% 30%, rgba(30,110,150,0.10), transparent 70%)",
        }}
      >
        <SkyHeader active="spot" />

        <main className="relative mx-auto w-full max-w-[1328px] flex-1 px-5 pb-24 pt-6 md:px-14 md:pt-10">
          <div className="flex flex-col gap-2 md:gap-3">
            <p className="sky-mono text-xs tracking-[0.3em] text-[#8FB4FF]">SPOT THE DIFFERENCE · JEJU</p>
            <h1 className="sky-serif text-[32px] font-extrabold leading-[1.15] tracking-[-0.01em] text-[#F6F8FF] md:text-[48px]">
              제주 틀린그림찾기
            </h1>
            <p className="text-sm leading-[1.7] text-[#B7C2E2] md:text-base">
              제주 사진 속 다른 곳을 찾아보세요. 가장 빠른 기록에 도전해 보세요.
            </p>
          </div>

          {/* 사장님 유입 CTA — 접수 모달 (어드민 게시판으로 접수) */}
          <div className="mt-6 md:mt-8">
            <ShopRequestCta />
          </div>

          {games.length === 0 ? (
            <p className="py-20 text-center text-sm text-[#93A0C4]">곧 첫 문제가 올라옵니다.</p>
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:mt-6 md:gap-4 lg:grid-cols-4">
              {games.map((g) => (
                <Link
                  key={g.id}
                  href={`/game/spot/${g.id}`}
                  className="group overflow-hidden rounded-2xl border border-[#1A2238] bg-[#0A0F1E] transition-all duration-300 hover:border-[#A9C0FF]/50 hover:shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
                >
                  <div className="relative aspect-square overflow-hidden bg-[#0B1020]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={g.variantImage} alt={g.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]" loading="lazy" />
                    <span className="absolute right-2 top-2 rounded-full border border-white/15 bg-[rgba(3,5,10,0.7)] px-2.5 py-0.5 text-[10px] font-bold text-[#FFD58A] backdrop-blur">
                      틀린곳 {g.diffCount}
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="line-clamp-1 text-[13px] font-bold text-[#F6F8FF] transition-colors group-hover:text-[#8FB4FF]">{g.title}</p>
                    <p className="mt-0.5 text-[11px] text-[#6F7BA0]">플레이 {g.playCount ?? 0}회</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>

        <SkyFooter />
      </div>
    </>
  );
}
