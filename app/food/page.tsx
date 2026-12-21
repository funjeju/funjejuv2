import type { Metadata } from "next";
import { RestaurantGallery } from "@/components/restaurant/RestaurantGallery";
import { SkyHeader } from "@/components/sky/SkyHeader";
import { SkyFooter } from "@/components/sky/SkyFooter";
import { SkyFonts } from "@/components/sky/SkyFonts";
import { loadMergedRestaurants, getMergedFilters } from "@/lib/restaurants-merged";

export const metadata: Metadata = {
  title: "도민맛집 | FunJeju",
  description:
    "제주 도민이 추천하는 진짜 맛집! 지역별·메뉴별로 검색하고 펀제주 인증 맛집을 만나보세요.",
  openGraph: {
    title: "도민맛집 - FunJeju",
    description: "제주 도민이 추천하는 진짜 맛집",
    type: "website",
    url: "https://funjeju.com/food",
  },
};

// 목록 변경은 관리자 저장·자동 적재 완료 시 revalidatePath("/food")로 반영한다.
// 1분 타이머는 Firestore 500건 응답을 매번 ISR에 다시 저장해 비용을 키웠다.
export const revalidate = false;

export default async function FoodPage() {
  const [restaurants, filters] = await Promise.all([
    loadMergedRestaurants(),
    getMergedFilters(),
  ]);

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
        <SkyHeader active="food" />

        <main className="relative mx-auto w-full max-w-[1328px] flex-1 px-5 pb-24 pt-6 md:px-14 md:pt-10">
          {/* 제목 */}
          <div className="flex flex-col gap-2 md:gap-3">
            <p className="sky-mono text-xs tracking-[0.3em] text-[#8FB4FF]">DOMIN MATJIP · JEJU</p>
            <h1 className="sky-serif text-[32px] font-extrabold leading-[1.15] tracking-[-0.01em] text-[#F6F8FF] md:text-[48px]">
              도민맛집
            </h1>
            <p className="text-sm leading-[1.7] text-[#B7C2E2] md:text-base">
              제주 도민이 추천하는 <span className="font-bold text-[#F6F8FF]">{restaurants.length}곳</span>의 진짜 맛집
            </p>
          </div>

          <div className="mt-6 md:mt-9">
            <RestaurantGallery
              restaurants={restaurants}
              regions={filters.regions}
              menus={filters.menus}
            />
          </div>
        </main>

        <SkyFooter />
      </div>
    </>
  );
}
