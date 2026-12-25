import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  getRestaurant,
  loadRestaurantSummaries,
  stripHtml,
  parseOptions,
  formatHours,
  restaurantImageUrl,
} from "@/lib/restaurants";
import { getFoodSeo } from "@/lib/food-seo-store";
import { findWebzinesByRestaurant } from "@/lib/contents";
import { ShareButton } from "@/components/common/ShareButton";
import { SkyHeader } from "@/components/sky/SkyHeader";
import { SkyFooter } from "@/components/sky/SkyFooter";
import { SkyFonts } from "@/components/sky/SkyFonts";
import { SKY_ONLY_PUBLIC } from "@/constants/public-mode";
import { isHiddenFoodId } from "@/constants/hidden-food";

type Props = { params: Promise<{ id: string }> };

const SITE_URL = "https://funjeju.com";

// ISR(on-demand) — 빌드 때 589개를 전부 prerender 하지 않고, 첫 요청 시 생성 후 캐시.
// 빌드 CPU 대폭 절감, 검색 색인은 동일(봇 첫 크롤 시 완전한 HTML 생성·sitemap에 전부 등재).
// dynamicParams 기본 true → 모든 id 정상 렌더.
export async function generateStaticParams() {
  return [];
}

// 상세 변경은 관리자 저장·자동 적재 완료 시 on-demand로 무효화한다.
// 새 ID는 dynamicParams로 첫 요청에 생성되고 이후 캐시된다.
export const revalidate = false;

// 동적 SEO 메타데이터
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (isHiddenFoodId(id)) return { title: "맛집 정보 없음 | FunJeju", robots: { index: false, follow: false } };
  const r = await getRestaurant(id);
  if (!r) return { title: "맛집 정보 없음 | FunJeju" };

  const seo = await getFoodSeo(r);
  // 검색 의도 키워드를 앞에, 가게명을 뒤에 (구글/네이버 기준)
  const title = `제주 ${r.region} ${r.menu} 맛집 ${r.title} | 펀제주 도민맛집`;
  // description: 1문단(가장 키워드 밀도 높음) + 원본 보강, 구글 최적 280자
  const firstPara = seo.intro.split("\n\n")[0] ?? seo.intro;
  const desc = `${firstPara} ${stripHtml(r.content, 80)}`.slice(0, 280);
  // 적재 맛집은 이미지가 외부 전체 URL → restaurantImageUrl이 http면 그대로, 아니면 로컬 경로
  const img0 = restaurantImageUrl(r.images?.[0]);
  const ogImage = img0
    ? (img0.startsWith("http") ? img0 : `${SITE_URL}${img0}`)
    : `${SITE_URL}/og-image.png`;
  const url = `${SITE_URL}/food/${id}`;

  return {
    title,
    description: desc,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: desc,
      url,
      siteName: "FunJeju",
      images: [{ url: ogImage, width: 1200, height: 630, alt: r.title }],
      locale: "ko_KR",
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: desc,
      images: [ogImage],
    },
    keywords: [...seo.keywords, ...seo.longTailKeywords],
  };
}

export default async function FoodDetailPage({ params }: Props) {
  const { id } = await params;
  if (isHiddenFoodId(id)) notFound();
  const r = await getRestaurant(id);
  if (!r) notFound();

  // 같은 지역 다른 맛집 (관련 추천)
  const all = await loadRestaurantSummaries();
  const related = all
    .filter((x) => x.region === r.region && x.id !== r.id)
    .slice(0, 6);

  const options = parseOptions(r.options);
  const hours = formatHours(r.hours);
  const isFunjejuCertified = options.includes("펀제주인증");
  const seo = await getFoodSeo(r);
  // 별자리 공개 모드에서는 /webzine/* 이 307로 막혀 있어(죽은 링크) 웹진 섹션을 그리지 않는다.
  const relatedWebzines = SKY_ONLY_PUBLIC ? [] : await findWebzinesByRestaurant(r.id).catch(() => []);

  // JSON-LD 구조화 데이터 (Restaurant schema) — 전화·영업시간·대표 메뉴·공식 홈페이지(sameAs) 포함
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: r.title,
    description: seo.intro,
    image: r.images.map((img) => { const u = restaurantImageUrl(img)!; return u.startsWith("http") ? u : `${SITE_URL}${u}`; }),
    address: {
      "@type": "PostalAddress",
      ...(r.address && { streetAddress: r.address }),
      addressLocality: r.region,
      addressRegion: "제주특별자치도",
      addressCountry: "KR",
    },
    servesCuisine: r.menu,
    url: `${SITE_URL}/food/${id}`,
    keywords: [...seo.keywords, ...seo.longTailKeywords].join(", "),
    ...(hours && { openingHours: hours.replace(/\s*-\s*/, "-") }),
    ...(r.prices && { hasMenu: r.prices }),
    ...(r.phone && { telephone: r.phone }),
    ...(r.website && { sameAs: [r.website] }),
  };

  // FAQPage JSON-LD (구글 리치결과) — 룰 생성 Q/A
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: seo.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <SkyFonts />
      <div
        className="sky-root flex min-h-screen flex-col text-[#E8EEFF]"
        style={{
          backgroundColor: "#03050A",
          backgroundImage:
            "radial-gradient(ellipse 60% 40% at 85% 0%, rgba(64,86,190,0.18), transparent 70%), radial-gradient(ellipse 50% 36% at 5% 28%, rgba(30,110,150,0.10), transparent 70%)",
        }}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />

        <SkyHeader active="food" />

        <main className="relative mx-auto w-full max-w-3xl flex-1 px-5 pb-20 pt-4 md:px-6 md:pt-6">
          {/* Back */}
          <div className="pb-4">
            <Link href="/food" className="inline-flex items-center gap-1 text-sm font-medium text-[#8FB4FF] transition-colors hover:text-white">
              ← 도민맛집 목록
            </Link>
          </div>

          <article className="flex flex-col gap-7">
            {/* 메인 이미지 */}
            {r.images?.[0] && (
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#1A2238] bg-[#0B1020]">
                <Image
                  src={restaurantImageUrl(r.images[0])!}
                  alt={r.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 800px"
                  className="object-cover"
                  priority
                />
                {isFunjejuCertified && (
                  <span className="absolute left-4 top-4 rounded-full bg-[#FFD58A] px-3 py-1.5 text-xs font-bold text-[#06140D] shadow-lg">
                    ✓ 펀제주 인증 맛집
                  </span>
                )}
              </div>
            )}

            {/* 헤더 */}
            <header className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#8FB4FF]/35 bg-[#8FB4FF]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#8FB4FF]">
                  {r.menu}
                </span>
                <span className="rounded-full border border-[#2A3350] px-2.5 py-0.5 text-[11px] font-semibold text-[#C3CEEE]">
                  {r.region}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <h1 className="sky-serif text-[30px] font-extrabold leading-[1.18] tracking-[-0.01em] text-[#F6F8FF] md:text-[42px]">
                  {r.title}
                </h1>
                <div className="shrink-0 pt-1">
                  <ShareButton
                    title={`${r.title} — 제주 도민맛집 | FunJeju`}
                    description={`제주 ${r.region} ${r.menu} 맛집 ${r.title}`}
                    imageUrl={r.images?.[0] ?? undefined}
                    sky
                  />
                </div>
              </div>

              {(hours || r.prices || r.phone || r.website) && (
                <dl className="flex flex-col gap-2.5 rounded-2xl border border-[#1A2238] bg-[rgba(8,12,24,0.6)] p-4 text-sm">
                  {hours && (
                    <div className="flex gap-3">
                      <dt className="w-[68px] shrink-0 text-xs font-semibold text-[#8FB4FF]">영업시간</dt>
                      <dd className="text-[#D8DEF0]">{hours}</dd>
                    </div>
                  )}
                  {r.prices && (
                    <div className="flex gap-3">
                      <dt className="w-[68px] shrink-0 text-xs font-semibold text-[#8FB4FF]">대표 메뉴</dt>
                      <dd className="min-w-0 text-[#D8DEF0] [word-break:keep-all]">{r.prices}</dd>
                    </div>
                  )}
                  {r.phone && (
                    <div className="flex gap-3">
                      <dt className="w-[68px] shrink-0 text-xs font-semibold text-[#8FB4FF]">전화</dt>
                      <dd className="text-[#D8DEF0]">{r.phone}</dd>
                    </div>
                  )}
                  {r.website && (
                    <div className="flex gap-3">
                      <dt className="w-[68px] shrink-0 text-xs font-semibold text-[#8FB4FF]">홈페이지</dt>
                      <dd className="min-w-0">
                        <a
                          href={r.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="break-all text-[#8FB4FF] underline underline-offset-2 hover:text-white"
                        >
                          {r.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </header>

            {/* 옵션 */}
            {options.length > 0 && (
              <section className="rounded-2xl border border-[#1A2238] bg-[#0A0F1E] p-4">
                <p className="mb-2.5 text-xs font-semibold tracking-[0.14em] text-[#8FB4FF]">편의시설 · 옵션</p>
                <div className="flex flex-wrap gap-1.5">
                  {options.map((opt) => (
                    <span
                      key={opt}
                      className={[
                        "rounded-full border px-2.5 py-1 text-[11px] font-medium",
                        opt === "펀제주인증"
                          ? "border-[#FFD58A]/40 bg-[#FFD58A]/10 text-[#FFD58A]"
                          : "border-[#2A3350] text-[#C3CEEE]",
                      ].join(" ")}
                    >
                      {opt}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {/* SEO 소개 (제주·지역·메뉴 키워드 본문 — 3문단, h2로 크롤러 시그널) */}
            <section className="flex flex-col gap-4">
              <h2 className="sky-serif text-xl font-extrabold leading-snug text-[#F6F8FF] md:text-2xl">
                제주 {r.region} {r.menu} 맛집 {r.title} 소개
              </h2>
              <div className="space-y-3">
                {seo.intro.split("\n\n").map((para, i) => (
                  <p key={i} className="text-[15px] leading-[1.9] text-[#C3CEEE]">{para}</p>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {seo.highlights.map((h) => (
                  <span key={h} className="rounded-full border border-[rgba(159,227,190,0.3)] bg-[rgba(159,227,190,0.08)] px-2.5 py-1 text-[11px] font-medium text-[#9FE3BE]">
                    {h}
                  </span>
                ))}
              </div>
            </section>

            {/* 본문 */}
            <section className="rounded-2xl border border-[#1A2238] bg-[#0A0F1E] p-5 md:p-6">
              <div
                className="sky-prose"
                dangerouslySetInnerHTML={{
                  __html: r.content
                    .replace(/rnrn/g, "<br/><br/>")
                    .replace(/style="[^"]*"/g, ""),
                }}
              />
            </section>

            {/* 이미지 갤러리 */}
            {r.images.length > 1 && (
              <section>
                <p className="mb-3 text-sm font-semibold tracking-[0.1em] text-[#8FB4FF]">사진</p>
                <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
                  {r.images.slice(1).map((img, i) => (
                    <div key={img} className="relative aspect-square overflow-hidden rounded-xl border border-[#1A2238] bg-[#0B1020]">
                      <Image
                        src={restaurantImageUrl(img)!}
                        alt={`${r.title} 사진 ${i + 2}`}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        className="object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 이 맛집이 소개된 웹진 (맛집→웹진 역링크) — 별자리 공개 모드에서는 숨김 */}
            {relatedWebzines.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm font-semibold tracking-[0.1em] text-[#8FB4FF]">이 맛집이 소개된 여행 웹진</h2>
                <div className="flex flex-col gap-2">
                  {relatedWebzines.map((w) => (
                    <Link
                      key={w.id}
                      href={`/webzine/${w.slug}`}
                      className="block rounded-2xl border border-[#1A2238] bg-[#0A0F1E] p-3.5 transition-colors hover:border-[#4A5578]"
                    >
                      <span className="text-[10px] font-bold text-[#8FB4FF]">{w.region} {w.menu}</span>
                      <p className="mt-0.5 text-[13px] font-bold text-[#F6F8FF]">{w.title}</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* 자주 묻는 질문 (FAQPage JSON-LD 대응) */}
            {seo.faqs.length > 0 && (
              <section>
                <h2 className="sky-serif mb-3 text-xl font-extrabold text-[#F6F8FF]">자주 묻는 질문</h2>
                <div className="flex flex-col gap-2.5">
                  {seo.faqs.map((f) => (
                    <details key={f.q} className="rounded-2xl border border-[#1A2238] bg-[#0A0F1E] p-4">
                      <summary className="cursor-pointer list-none text-[14px] font-bold text-[#F6F8FF]">
                        <span className="mr-2 text-[#8FB4FF]">Q.</span>{f.q}
                      </summary>
                      <p className="mt-2.5 text-[13px] leading-[1.85] text-[#B7C2E2]">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* 관련 맛집 */}
            {related.length > 0 && (
              <section>
                <h2 className="mb-3 text-sm font-semibold tracking-[0.1em] text-[#8FB4FF]">
                  {r.region} 다른 맛집
                </h2>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                  {related.map((x) => (
                    <Link
                      key={x.id}
                      href={`/food/${x.id}`}
                      className="group overflow-hidden rounded-2xl border border-[#1A2238] bg-[#0A0F1E] transition-all duration-300 hover:border-[#A9C0FF]/50"
                    >
                      <div className="relative aspect-square overflow-hidden bg-[#0B1020]">
                        {x.thumbnail && (
                          <Image
                            src={x.thumbnail}
                            alt={x.title}
                            fill
                            sizes="(max-width: 768px) 50vw, 33vw"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="p-2.5">
                        <span className="text-[10px] font-bold text-[#8FB4FF]">{x.menu}</span>
                        <p className="mt-0.5 line-clamp-1 text-[13px] font-bold text-[#F6F8FF]">{x.title}</p>
                        <p className="text-[10px] text-[#6F7BA0]">{x.region}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* 하단 CTA */}
            <div>
              <Link
                href="/food"
                className="block w-full rounded-full border border-[#2A3350] py-3 text-center text-sm font-semibold text-[#E8EEFF] transition-colors hover:border-[#4A5578]"
              >
                ← 도민맛집 목록으로 돌아가기
              </Link>
            </div>
          </article>
        </main>

        <SkyFooter />
      </div>
    </>
  );
}
