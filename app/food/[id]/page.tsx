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
  const relatedWebzines = await findWebzinesByRestaurant(r.id);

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
    <article className="mx-auto max-w-3xl px-0 md:px-4 md:py-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      {/* Back */}
      <div className="px-4 pb-3 md:px-0">
        <Link href="/food" className="inline-flex items-center gap-1 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
          ← 도민맛집 목록
        </Link>
      </div>

      {/* 메인 이미지 */}
      {r.images?.[0] && (
        <div className="relative aspect-[16/10] overflow-hidden bg-bg-secondary md:rounded-2xl">
          <Image
            src={restaurantImageUrl(r.images[0])!}
            alt={r.title}
            fill
            sizes="(max-width: 768px) 100vw, 800px"
            className="object-cover"
            priority
          />
          {isFunjejuCertified && (
            <span className="absolute left-4 top-4 rounded-full bg-brand-orange px-3 py-1.5 text-xs font-bold text-white shadow-soft">
              ✓ 펀제주 인증 맛집
            </span>
          )}
        </div>
      )}

      {/* 헤더 */}
      <header className="px-4 pt-4 md:px-0">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-brand-orange/10 px-2.5 py-0.5 text-[10px] font-bold text-brand-orange">
            {r.menu}
          </span>
          <span className="rounded-full bg-brand-navy/10 px-2.5 py-0.5 text-[10px] font-bold text-brand-navy">
            📍 {r.region}
          </span>
        </div>
        <div className="mt-2 flex items-start justify-between gap-3">
          <h1 className="text-2xl font-black text-text-primary md:text-3xl">
            {r.title}
          </h1>
          <ShareButton
            title={`${r.title} — 제주 도민맛집 | FunJeju`}
            description={`제주 ${r.region} ${r.menu} 맛집 ${r.title}`}
            imageUrl={r.images?.[0] ?? undefined}
          />
        </div>
        {hours && (
          <p className="mt-2 text-sm text-text-secondary">⏰ {hours}</p>
        )}
        {r.prices && (
          <p className="mt-1 text-sm text-text-secondary">💰 {r.prices}</p>
        )}
        {r.phone && (
          <p className="mt-1 text-sm text-text-secondary">☎ {r.phone}</p>
        )}
        {r.website && (
          <p className="mt-1 text-sm text-text-secondary">
            🔗{" "}
            <a
              href={r.website}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-text-primary"
            >
              {r.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
            </a>
          </p>
        )}
      </header>

      {/* 옵션 */}
      {options.length > 0 && (
        <section className="mx-4 mt-4 rounded-2xl border border-border-soft bg-bg-card p-4 shadow-card md:mx-0">
          <p className="mb-2 text-xs font-bold text-text-secondary">편의시설 · 옵션</p>
          <div className="flex flex-wrap gap-1.5">
            {options.map((opt) => (
              <span
                key={opt}
                className={[
                  "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  opt === "펀제주인증"
                    ? "bg-brand-orange/10 text-brand-orange"
                    : "bg-bg-secondary text-text-secondary",
                ].join(" ")}
              >
                {opt}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* SEO 소개 (제주·지역·메뉴 키워드 본문 — 3문단, h2로 크롤러 시그널) */}
      <section className="mx-4 mt-4 md:mx-0">
        <h2 className="mb-3 text-base font-bold text-text-primary">
          제주 {r.region} {r.menu} 맛집 {r.title} 소개
        </h2>
        <div className="space-y-3">
          {seo.intro.split("\n\n").map((para, i) => (
            <p key={i} className="text-sm leading-7 text-text-primary">{para}</p>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {seo.highlights.map((h) => (
            <span key={h} className="rounded-full bg-jeju-green/10 px-2.5 py-0.5 text-[11px] font-medium text-jeju-green">
              {h}
            </span>
          ))}
        </div>
      </section>

      {/* 본문 */}
      <section className="prose prose-sm mx-4 mt-5 max-w-none rounded-2xl border border-border-soft bg-bg-card p-5 shadow-card md:mx-0">
        <div
          className="text-sm leading-7 text-text-primary [&_p]:mb-3 [&_img]:my-3 [&_img]:rounded-xl"
          dangerouslySetInnerHTML={{
            __html: r.content
              .replace(/rnrn/g, "<br/><br/>")
              .replace(/style="[^"]*"/g, ""),
          }}
        />
      </section>

      {/* 이미지 갤러리 */}
      {r.images.length > 1 && (
        <section className="mt-5 px-4 md:px-0">
          <p className="mb-3 text-sm font-bold text-text-primary">📷 사진</p>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
            {r.images.slice(1).map((img, i) => (
              <div key={img} className="relative aspect-square overflow-hidden rounded-xl bg-bg-secondary">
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

      {/* 이 맛집이 소개된 웹진 (맛집→웹진 역링크) */}
      {relatedWebzines.length > 0 && (
        <section className="mt-8 px-4 md:px-0">
          <h2 className="mb-3 text-sm font-bold text-text-primary">📖 이 맛집이 소개된 여행 웹진</h2>
          <div className="space-y-2">
            {relatedWebzines.map((w) => (
              <Link
                key={w.id}
                href={`/webzine/${w.slug}`}
                className="block rounded-2xl border border-border-soft bg-bg-card p-3.5 shadow-card transition-colors hover:border-brand-navy"
              >
                <span className="text-[10px] font-bold text-brand-navy">📍 {w.region} {w.menu}</span>
                <p className="mt-0.5 text-[13px] font-bold text-text-primary">{w.title}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 자주 묻는 질문 (FAQPage JSON-LD 대응) */}
      {seo.faqs.length > 0 && (
        <section className="mt-8 px-4 md:px-0">
          <h2 className="mb-3 text-sm font-bold text-text-primary">자주 묻는 질문</h2>
          <div className="space-y-2.5">
            {seo.faqs.map((f) => (
              <details key={f.q} className="rounded-2xl border border-border-soft bg-bg-card p-4">
                <summary className="cursor-pointer list-none text-[13px] font-bold text-text-primary">
                  Q. {f.q}
                </summary>
                <p className="mt-2 text-[12px] leading-6 text-text-secondary">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* 관련 맛집 */}
      {related.length > 0 && (
        <section className="mt-8 px-4 md:px-0">
          <p className="mb-3 text-sm font-bold text-text-primary">
            📍 {r.region} 다른 맛집
          </p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {related.map((x) => (
              <Link
                key={x.id}
                href={`/food/${x.id}`}
                className="group overflow-hidden rounded-xl border border-border-soft bg-bg-card shadow-card transition-transform hover:scale-[1.02]"
              >
                <div className="relative aspect-square bg-bg-secondary">
                  {x.thumbnail && (
                    <Image
                      src={x.thumbnail}
                      alt={x.title}
                      fill
                      sizes="(max-width: 768px) 50vw, 33vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  )}
                </div>
                <div className="p-2">
                  <span className="text-[9px] font-bold text-brand-orange">{x.menu}</span>
                  <p className="line-clamp-1 text-xs font-bold text-text-primary">{x.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 하단 CTA */}
      <div className="mt-8 px-4 pb-8 md:px-0">
        <Link
          href="/food"
          className="block w-full rounded-2xl border border-border-soft bg-bg-card py-3 text-center text-sm font-semibold text-text-primary hover:bg-bg-secondary transition-colors"
        >
          ← 도민맛집 목록으로 돌아가기
        </Link>
      </div>
    </article>
  );
}
