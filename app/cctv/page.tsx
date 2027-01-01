import type { Metadata } from "next";
import Link from "next/link";
import { SkyHeader } from "@/components/sky/SkyHeader";
import { SkyFonts } from "@/components/sky/SkyFonts";
import { SKY_CAMERAS, skyCameraSub, type SkyCamera } from "@/lib/sky/cameras";
import {
  SKY_LINK_DISCLAIMER,
  SKY_OPERATORS,
  SKY_OPERATOR_ORDER,
  officialHintFor,
  officialUrlFor,
} from "@/lib/sky/official";

export const metadata: Metadata = {
  title: { absolute: "제주 CCTV 공식 원본 링크 모음 | 펀제주" },
  description:
    `제주 해안과 한라산 CCTV ${SKY_CAMERAS.length}곳을 운영 기관별 공식 원본 페이지로 연결하는 링크 모음입니다. 제주특별자치도·제주시·서귀포시 재난안전대책본부, 한라산국립공원, 한국공항공사 제주국제공항 공식 페이지로 바로 이동합니다. 펀제주는 영상을 직접 재생·중계하지 않습니다.`,
  alternates: { canonical: "https://funjeju.com/cctv" },
  openGraph: {
    title: "제주 CCTV 공식 원본 링크 모음 | 펀제주",
    description: `제주 CCTV ${SKY_CAMERAS.length}곳을 운영 기관의 공식 원본 페이지로 연결합니다.`,
    url: "https://funjeju.com/cctv",
    siteName: "FunJeju",
    locale: "ko_KR",
    type: "website",
  },
};

export const revalidate = false;

function camsByOperator(op: (typeof SKY_OPERATOR_ORDER)[number]): SkyCamera[] {
  return SKY_CAMERAS.filter((c) => c.operator === op);
}

export default function CctvHubPage() {
  return (
    <>
      <SkyFonts />
      <div
        className="sky-root flex min-h-screen flex-col text-[#E8EEFF]"
        style={{
          backgroundColor: "#03050A",
          backgroundImage: "radial-gradient(ellipse 60% 40% at 80% 0%, rgba(64,86,190,0.18), transparent 70%)",
        }}
      >
        <SkyHeader />

        <main className="flex flex-col gap-10 px-5 pb-20 pt-6 md:px-14 md:pt-10">
          <section className="flex max-w-[900px] flex-col gap-4">
            <p className="sky-mono text-xs tracking-[0.3em] text-[#8FB4FF]">OFFICIAL CCTV LINK HUB</p>
            <h1 className="sky-serif text-[34px] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#F6F8FF] md:text-[52px]">
              제주 CCTV 공식 원본 링크 모음.
            </h1>
            <p className="text-[15px] leading-[1.8] text-[#B7C2E2] md:text-[16px]">
              제주도·제주시·서귀포시 공식 안내에 따라 펀제주는 직접 영상 재생을 중단하고, {SKY_CAMERAS.length}곳 카메라 지점을
              운영 기관의 공식 원본 페이지로 연결합니다. 아래 목록에서 지점 이름을 누르면 공식 페이지가 새 창에서 열립니다.
            </p>
            <p className="w-fit rounded-2xl border border-[rgba(143,180,255,0.28)] bg-[rgba(143,180,255,0.08)] px-4 py-3 text-[13px] leading-[1.65] text-[#D6E2FF]">
              직접 스트림 연결은 중단되었습니다. 공식 페이지의 목록에서 해당 지점을 선택해 확인하세요.
            </p>
            <Link href="/#sky" className="w-fit text-sm text-[#A9C0FF] hover:text-white">
              ← 별자리 지도로 보기
            </Link>
          </section>

          {/* 운영 기관 바로가기 */}
          <section className="flex flex-col gap-4">
            <h2 className="sky-serif text-2xl font-extrabold text-[#F6F8FF] md:text-[30px]">운영 기관 공식 페이지</h2>
            <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))" }}>
              {SKY_OPERATOR_ORDER.map((id) => {
                const op = SKY_OPERATORS[id];
                const count = camsByOperator(id).length;
                return (
                  <a
                    key={id}
                    href={op.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col gap-3 rounded-2xl border border-[#1A2238] bg-[#0A0F1E] p-5 transition-colors hover:border-[#3A4A72]"
                  >
                    <span className="sky-mono text-[10.5px] tracking-[0.16em] text-[#8FB4FF]">공식 원본 페이지 · {count}곳</span>
                    <span className="sky-serif text-xl font-extrabold leading-snug text-[#F6F8FF]">{op.name}</span>
                    <span className="text-[13px] leading-[1.6] text-[#93A0C4]">{op.pageLabel}</span>
                    <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-bold text-[#A9C0FF] group-hover:text-white">
                      공식 페이지 열기 <span aria-hidden="true">↗</span>
                    </span>
                  </a>
                );
              })}
            </div>
          </section>

          {/* 기관별 지점 목록 */}
          {SKY_OPERATOR_ORDER.map((id) => {
            const op = SKY_OPERATORS[id];
            const cams = camsByOperator(id);
            if (cams.length === 0) return null;
            return (
              <section key={id} className="flex flex-col gap-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="flex flex-col gap-1.5">
                    <h2 className="sky-serif text-2xl font-extrabold text-[#F6F8FF] md:text-[30px]">{op.name}</h2>
                    <p className="text-[13px] text-[#93A0C4]">{op.pageLabel} · {cams.length}곳</p>
                  </div>
                  <a
                    href={op.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 items-center rounded-full border border-white/20 px-5 text-sm text-[#E8EEFF] hover:border-white/40"
                  >
                    공식 페이지 열기 ↗
                  </a>
                </div>
                {op.note ? <p className="text-[12.5px] leading-[1.65] text-[#7C89AC]">{op.note}</p> : null}
                <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}>
                  {cams.map((c) => (
                    <a
                      key={c.id}
                      href={officialUrlFor(c)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${c.name} 공식 페이지에서 열기 (새 창)`}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-[#1A2238] bg-[#0A0F1E] px-4 py-3.5 transition-colors hover:border-[#3A4A72]"
                    >
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-[15px] font-bold text-[#F6F8FF]">{c.name}</span>
                        <span className="truncate text-[12px] text-[#93A0C4]">{skyCameraSub(c)}</span>
                      </span>
                      <span aria-hidden="true" className="shrink-0 text-sm text-[#A9C0FF] group-hover:text-white">↗</span>
                    </a>
                  ))}
                </div>
                <p className="text-[12px] text-[#7C89AC]">↳ {op.selectHint(cams[0].name)}</p>
              </section>
            );
          })}
        </main>

        <footer className="mt-auto flex flex-wrap justify-between gap-4 border-t border-[#141B2E] px-5 pb-11 pt-9 text-xs leading-[1.8] text-[#6F7BA0] md:px-14">
          <span>공식 링크 안내 · {SKY_LINK_DISCLAIMER}</span>
          <Link href="/" className="hover:text-white">← 펀제주 제주 CCTV 별자리 지도</Link>
        </footer>
      </div>
    </>
  );
}
