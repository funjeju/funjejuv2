import Image from "next/image";
import Link from "next/link";
import type { CctvLocation } from "@/types/cctv-location";
import { VIEW_TYPE_META } from "@/types/cctv-location";
import { SKY_CAMERAS, SKY_GROUP_NAME, skyCameraSub, type SkyCamera } from "@/lib/sky/cameras";
import { SKY_LINK_DISCLAIMER, officialHintFor, officialUrlFor, skyOperator } from "@/lib/sky/official";
import { mungCourseUrl, nearestMungCourse } from "@/lib/sky/mung";

const SITE = "https://funjeju.com";

/**
 * 카메라별 페이지 (/cctv/{id}) — 옛 주소 그대로, 별자리 디자인.
 * 2027-01-01 전환: 영상 플레이어·스트림 연결은 없다. 위치·권역·운영 기관·출처를 보여 주고
 * 운영 기관의 공식 원본 페이지로 보내는 "공식 사이트에서 실시간 보기 ↗" 버튼만 둔다.
 * 아래쪽은 검색용 정보(소개·날씨 특징·FAQ·가는 길·주변).
 */
export function SkyCameraPage({ cam, loc }: { cam: SkyCamera; loc: CctvLocation | null }) {
  const sub = skyCameraSub(cam);
  const region = loc?.region ?? sub;
  const view = loc ? VIEW_TYPE_META[loc.viewType] : null;
  const course = nearestMungCourse(cam);
  const op = skyOperator(cam);
  const officialUrl = officialUrlFor(cam);
  const hint = officialHintFor(cam);
  const nearby = (loc?.nearby ?? [])
    .map((id) => SKY_CAMERAS.find((c) => c.id === id))
    .filter((c): c is SkyCamera => !!c)
    .slice(0, 4);
  const faq = loc?.faq ?? [];
  const url = `${SITE}/cctv/${cam.id}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "펀제주 제주 CCTV 공식 링크", item: SITE },
        { "@type": "ListItem", position: 2, name: `${cam.name} 공식 CCTV 안내`, item: url },
      ],
    },
    loc?.lat && loc?.lng
      ? {
          "@context": "https://schema.org",
          "@type": "Place",
          name: cam.name,
          address: { "@type": "PostalAddress", addressRegion: "제주특별자치도", addressLocality: region },
          geo: { "@type": "GeoCoordinates", latitude: loc.lat, longitude: loc.lng },
          url,
        }
      : null,
    faq.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }
      : null,
  ].filter(Boolean);

  return (
    <div
      className="sky-root flex min-h-screen flex-col text-[#E8EEFF]"
      style={{
        backgroundColor: "#03050A",
        backgroundImage: "radial-gradient(ellipse 60% 40% at 80% 0%, rgba(64,86,190,0.18), transparent 70%)",
      }}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <header className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 md:px-14">
        <Link href="/" className="flex items-center gap-4">
          <span className="sky-serif text-[22px] font-extrabold tracking-[0.24em] text-[#F4F6FF]">FUNJEJU</span>
          <span className="hidden h-[18px] w-px bg-[#2A3350] sm:block" />
          <span className="hidden text-[13px] tracking-[0.08em] text-[#93A0C4] sm:inline">제주 CCTV 공식 링크 안내</span>
        </Link>
        <nav aria-label="경로" className="text-[13px] text-[#93A0C4]">
          <Link href="/" className="hover:text-white">별자리 지도</Link>
          <span className="mx-2 text-[#4A5578]">›</span>
          <span className="text-[#E8EEFF]">{cam.name}</span>
        </nav>
      </header>

      {/* 위쪽 — 공식 원본 링크 안내 */}
      <section className="grid gap-8 px-5 pb-16 pt-6 md:grid-cols-[1.2fr_1fr] md:items-center md:px-14 md:pt-10">
        <div>
          <div className="relative overflow-hidden rounded-[22px] border border-[#1A2238] bg-[#0A0F1E]" style={{ aspectRatio: "16 / 9" }}>
            {cam.thumb ? (
              <Image src={`/sky/cams/${cam.id}.jpg`} alt={`${cam.name} 최근 캡처 사진`} fill priority sizes="(max-width: 768px) 100vw, 55vw" className="object-cover" />
            ) : (
              <div className="sky-mono absolute inset-0 flex items-center justify-center text-xs tracking-[0.2em] text-[#5D6A8E]">최근 캡처 사진 없음</div>
            )}
            <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(3,5,10,0.25), rgba(3,5,10,0) 40%, rgba(3,5,10,0.62))" }} />
            <span className="sky-mono absolute left-4 top-4 z-[2] flex items-center gap-1.5 rounded-full bg-[rgba(3,5,10,0.68)] px-3 py-1 text-[11px] tracking-[0.16em]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8FB4FF]" />공식 링크 안내
            </span>
            <span className="absolute bottom-4 left-4 z-[2] text-[11px] text-[rgba(232,238,255,0.78)]">최근 캡처 사진 · 실시간 영상은 공식 페이지에서</span>
          </div>
          <p className="mt-2.5 text-[11.5px] leading-[1.6] text-[#6F7BA0]">
            펀제주는 이 지점의 영상을 직접 재생·중계하지 않습니다. 아래 버튼으로 운영 기관의 공식 페이지에서 확인하세요.
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <p className="sky-mono text-xs tracking-[0.28em] text-[#8FB4FF]">{region} · {op.name}</p>
          <h1 className="sky-serif text-[38px] font-extrabold leading-[1.12] tracking-[-0.01em] text-[#F6F8FF] md:text-[52px]">
            {cam.name}<br />공식 CCTV 안내
          </h1>
          <p className="text-base leading-[1.8] text-[#B7C2E2]">
            {cam.name}의 실시간 CCTV는 {op.name} 공식 페이지에서 확인할 수 있습니다.
            {view ? ` ${view.label}을(를) 비추는 카메라입니다.` : ""}
          </p>

          <p className="rounded-2xl border border-[rgba(143,180,255,0.28)] bg-[rgba(143,180,255,0.08)] px-4 py-3 text-[13.5px] leading-[1.65] text-[#D6E2FF]">
            직접 스트림 연결이 중단되어 공식 원본 페이지로 이동합니다.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#F6F8FF] px-7 text-base font-bold hover:bg-white"
              style={{ color: "#03050A" }} // globals.css 의 a { color: inherit } 가 Tailwind 글자색을 덮어써서 직접 지정
            >
              공식 사이트에서 실시간 보기 <span aria-hidden="true">↗</span>
            </a>
            <Link href="/#sky" className="inline-flex h-14 items-center rounded-full border border-white/20 px-6 text-[15px] text-[#E8EEFF] hover:border-white/40">
              별자리 지도에서 보기
            </Link>
          </div>
          <p className="text-[12.5px] leading-[1.65] text-[#93A0C4]">
            ↳ 새 창에서 {op.pageLabel} 열기 · <span className="text-[#C3CEEE]">{hint}</span>
          </p>
          {op.note ? <p className="text-[12px] leading-[1.65] text-[#7C89AC]">{op.note}</p> : null}

          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#1A2238] bg-[#1A2238] text-[13px]">
            <div className="bg-[#080C18] px-4 py-3">
              <dt className="text-[11px] tracking-[0.12em] text-[#7F8CB0]">위치</dt>
              <dd className="mt-1 text-[#E8EEFF]">{cam.area}</dd>
            </div>
            <div className="bg-[#080C18] px-4 py-3">
              <dt className="text-[11px] tracking-[0.12em] text-[#7F8CB0]">권역</dt>
              <dd className="mt-1 text-[#E8EEFF]">{SKY_GROUP_NAME[cam.group]}</dd>
            </div>
            <div className="bg-[#080C18] px-4 py-3">
              <dt className="text-[11px] tracking-[0.12em] text-[#7F8CB0]">운영 기관</dt>
              <dd className="mt-1 text-[#E8EEFF]">{op.name}</dd>
            </div>
            <div className="bg-[#080C18] px-4 py-3">
              <dt className="text-[11px] tracking-[0.12em] text-[#7F8CB0]">출처</dt>
              <dd className="mt-1 text-[#E8EEFF]">{op.pageLabel}</dd>
            </div>
          </dl>

          {loc?.checkPoints?.length ? (
            <div className="flex flex-col gap-2.5 rounded-2xl border border-[#1A2238] bg-[rgba(8,12,24,0.6)] p-5">
              <span className="text-xs tracking-[0.14em] text-[#8FB4FF]">이 지점에서 확인할 수 있는 것</span>
              <ul className="flex flex-col gap-1.5 text-sm leading-relaxed text-[#D8DEF0]">
                {loc.checkPoints.map((p) => (
                  <li key={p} className="flex gap-2"><span className="text-[#7CF0C8]">·</span>{p}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {/* 근처 숲길 (제주멍) */}
      <section className="px-5 pb-16 md:px-14">
        <a
          href={mungCourseUrl(course.id, "cctv_page", cam.id)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[rgba(159,227,190,0.35)] bg-[#071410] px-6 py-5 hover:border-[rgba(159,227,190,0.6)]"
        >
          <span className="flex flex-col gap-1">
            <span className="sky-mono text-[11px] tracking-[0.22em] text-[#9FE3BE]">JEJUMUNG · 근처 숲길</span>
            <span className="text-[17px] font-bold text-white">{cam.name} 근처에서 멍때리기 · {course.title} {course.minutes}분</span>
            <span className="text-[13px] text-[#8FB7A2]">{course.place} · 실제 제주 숲길 영상을 천천히 걷고 해먹에서 쉬어 가요</span>
          </span>
          <span className="inline-flex h-11 items-center rounded-full bg-[#9FE3BE] px-5 text-sm font-bold text-[#06140D]">제주멍 산책 ↗</span>
        </a>
      </section>

      {/* 아래쪽 — 정보 (검색용 글) */}
      <div className="border-t border-[#141B2E] bg-[#04060C]">
        <div className="mx-auto grid max-w-[1328px] gap-10 px-5 py-16 md:grid-cols-[1.4fr_1fr] md:px-14">
          <div className="flex flex-col gap-10">
            {loc?.about && (
              <section className="flex flex-col gap-3">
                <h2 className="sky-serif text-2xl font-extrabold text-[#F6F8FF]">{loc.formal} 소개</h2>
                <p className="text-[15px] leading-[1.9] text-[#C3CEEE]">{loc.about}</p>
              </section>
            )}
            {loc?.weatherNote && (
              <section className="flex flex-col gap-3">
                <h2 className="sky-serif text-2xl font-extrabold text-[#F6F8FF]">{loc.formal} 날씨 특징</h2>
                <p className="text-[15px] leading-[1.9] text-[#C3CEEE]">{loc.weatherNote}</p>
              </section>
            )}
            {faq.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="sky-serif text-2xl font-extrabold text-[#F6F8FF]">자주 묻는 질문</h2>
                <div className="flex flex-col border-b border-[#1A2238]">
                  {faq.map((f) => (
                    <details key={f.q} className="group border-t border-[#1A2238] py-4">
                      <summary className="cursor-pointer list-none text-[15px] font-bold text-[#F6F8FF] marker:hidden">
                        <span className="mr-2 text-[#8FB4FF] group-open:rotate-90">›</span>{f.q}
                      </summary>
                      <p className="mt-2.5 pl-5 text-[14px] leading-[1.8] text-[#B7C2E2]">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="flex flex-col gap-8">
            {loc?.access && (
              <section className="flex flex-col gap-2.5">
                <h2 className="text-sm tracking-[0.14em] text-[#8FB4FF]">가는 길</h2>
                <p className="text-[14px] leading-[1.8] text-[#C3CEEE]">{loc.access}</p>
              </section>
            )}
            {loc?.nearbySpots?.length ? (
              <section className="flex flex-col gap-2.5">
                <h2 className="text-sm tracking-[0.14em] text-[#8FB4FF]">{loc.formal} 근처 가볼만한 곳</h2>
                <ul className="flex flex-col gap-2 text-[14px] text-[#D8DEF0]">
                  {loc.nearbySpots.map((s) => (
                    <li key={s.name} className="flex flex-wrap justify-between gap-2 border-b border-[#10162A] pb-2">
                      <span>{s.name} <span className="text-[#6F7BA0]">· {s.type}</span></span>
                      <span className="text-[#93A0C4]">{s.distance}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section className="flex flex-col gap-2.5">
              <h2 className="text-sm tracking-[0.14em] text-[#8FB4FF]">출처 · 운영 기관</h2>
              <p className="text-[13px] leading-[1.8] text-[#93A0C4]">
                {op.name}이(가) 공개한 CCTV입니다. 펀제주는 영상을 직접 재생·저장·가공하지 않으며, 운영 기관의 공식 페이지로 연결되는 링크만 안내합니다. {SKY_LINK_DISCLAIMER}
              </p>
              <a href={officialUrl} target="_blank" rel="noopener noreferrer" className="w-fit text-[13px] text-[#A9C0FF] hover:text-white">
                {op.pageLabel} ↗
              </a>
            </section>
          </aside>
        </div>

        {nearby.length > 0 && (
          <section className="mx-auto flex max-w-[1328px] flex-col gap-5 px-5 pb-20 md:px-14">
            <h2 className="sky-serif text-2xl font-extrabold text-[#F6F8FF]">{cam.name} 근처 CCTV 지점</h2>
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
              {nearby.map((c) => (
                <Link key={c.id} href={`/cctv/${c.id}`} className="group relative block overflow-hidden rounded-2xl border border-[#1A2238] bg-[#0A0F1E]" style={{ aspectRatio: "16 / 10" }}>
                  {c.thumb && (
                    <Image src={`/sky/cams/${c.id}.jpg`} alt={`${c.name} 최근 캡처 사진`} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  )}
                  <div aria-hidden="true" className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(3,5,10,0) 40%, rgba(3,5,10,0.85))" }} />
                  <div className="absolute inset-x-4 bottom-3 flex flex-col gap-0.5">
                    <span className="sky-serif text-xl font-extrabold text-white">{c.name}</span>
                    <span className="text-xs text-[rgba(232,238,255,0.8)]">{skyCameraSub(c)} · 공식 링크 안내</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className="flex flex-wrap justify-between gap-4 border-t border-[#141B2E] px-5 pb-11 pt-9 text-xs leading-[1.8] text-[#6F7BA0] md:px-14">
        <Link href="/" className="hover:text-white">← 펀제주 제주 CCTV 공식 링크 전체 보기</Link>
        <span>{cam.name} 공식 CCTV 안내 · {region}</span>
      </footer>
    </div>
  );
}
