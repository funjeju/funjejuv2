"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { SpotGame, SpotScore, SpotComment } from "@/types/spot";

const RING_R = 5.5;      // 발견 표시 원 반지름 (%)
const HIT_RADIUS = 6.0;  // 클릭 허용 반경 (%) — 정답 범위 타이트하게

export function SpotGamePlay({ game, cta }: { game: SpotGame; cta?: React.ReactNode }) {
  const { user } = useAuth();
  const [found, setFound] = useState<boolean[]>(() => game.markers.map(() => false));
  const [misses, setMisses] = useState<{ side: "L" | "R"; x: number; y: number; key: number }[]>([]);
  const [startAt] = useState(() => Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [cleared, setCleared] = useState(false);
  const [name, setName] = useState("");
  const [rankings, setRankings] = useState<SpotScore[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [comments, setComments] = useState<SpotComment[]>([]);
  const [origAspect, setOrigAspect] = useState<number | null>(null); // 원본 비율 — 변형도 같은 박스에 맞춰 정렬
  const [commentText, setCommentText] = useState("");
  const [commentSending, setCommentSending] = useState(false);
  const [fullscreen, setFullscreen] = useState(false); // 크게 보기(전체화면 모달)
  const fsAreaRef = useRef<HTMLDivElement>(null);       // 크게보기 가용영역
  const [fsGrid, setFsGrid] = useState<{ w: number; h: number } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const foundCount = found.filter(Boolean).length;

  // 타이머
  useEffect(() => {
    if (cleared) return;
    const iv = setInterval(() => setElapsed(Date.now() - startAt), 100);
    return () => clearInterval(iv);
  }, [cleared, startAt]);

  // 플레이 횟수 카운트 — 마운트 시 1회 (StrictMode 중복 방지)
  const playCounted = useRef(false);
  useEffect(() => {
    if (playCounted.current) return;
    playCounted.current = true;
    fetch(`/api/spot/${game.id}/play`, { method: "POST" }).catch(() => {});
  }, [game.id]);

  // 클리어하면 댓글 열람 (스포일러 방지)
  useEffect(() => {
    if (cleared) {
      fetch(`/api/spot/${game.id}/comments`).then((r) => r.json()).then((d) => setComments(d.comments ?? [])).catch(() => {});
    }
  }, [cleared, game.id]);

  // 로그인 사용자는 계정 닉네임을 자동 사용 (입력값 없으면 계정 닉네임 → 없으면 익명)
  const playerName = (user?.displayName ?? name).trim();

  async function submitComment() {
    const text = commentText.trim();
    if (!text || commentSending) return;
    setCommentSending(true);
    try {
      const r = await fetch(`/api/spot/${game.id}/comments`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: playerName || "익명", text, cleared: true }),
      });
      const d = await r.json();
      if (d.comments) { setComments(d.comments); setCommentText(""); }
    } catch { /* ignore */ }
    setCommentSending(false);
  }

  const handleClick = useCallback((e: React.MouseEvent<HTMLDivElement>, side: "L" | "R") => {
    if (cleared) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const ar = imgRef.current ? imgRef.current.naturalWidth / imgRef.current.naturalHeight : 1;

    let hitIdx = -1;
    game.markers.forEach((m, i) => {
      if (found[i]) return;
      const dx = x - m.x;
      const dy = (y - m.y) * ar; // 비율 보정
      if (Math.sqrt(dx * dx + dy * dy) < HIT_RADIUS) hitIdx = i;
    });

    if (hitIdx >= 0) {
      const next = found.map((v, i) => (i === hitIdx ? true : v));
      setFound(next);
      if (next.every(Boolean)) {
        setCleared(true);
        setElapsed(Date.now() - startAt);
      }
    } else {
      const key = Date.now();
      setMisses((m) => [...m, { side, x, y, key }]);
      setTimeout(() => setMisses((m) => m.filter((mm) => mm.key !== key)), 600);
    }
  }, [cleared, found, game.markers, startAt]);

  async function submit() {
    setSubmitted(true);
    try {
      const r = await fetch(`/api/spot/${game.id}/score`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: playerName || "익명", timeMs: elapsed }),
      });
      const d = await r.json();
      setRankings(d.rankings ?? []);
    } catch { /* ignore */ }
  }

  // 랭킹 미리 로드
  useEffect(() => {
    fetch(`/api/spot/${game.id}/score`).then((r) => r.json()).then((d) => setRankings(d.rankings ?? [])).catch(() => {});
  }, [game.id]);

  // 크게보기: 가용영역에 합산 종횡비(좌우=한패널×2, 상하=÷2)를 꽉 채우는 크기를 직접 계산
  useEffect(() => {
    if (!fullscreen) return;
    const compute = () => {
      const el = fsAreaRef.current;
      if (!el) return;
      const { width: Aw, height: Ah } = el.getBoundingClientRect();
      if (!Aw || !Ah) return;
      const a = origAspect ?? (game.layout === "stack" ? 1.6 : 0.7);
      const R = game.layout === "stack" ? a / 2 : a * 2; // 두 패널 합친 종횡비
      const grid = Aw / Ah > R ? { w: Ah * R, h: Ah } : { w: Aw, h: Aw / R };
      setFsGrid({ w: Math.floor(grid.w), h: Math.floor(grid.h) });
    };
    compute();
    window.addEventListener("resize", compute);
    const t = setTimeout(compute, 60); // 오버레이 레이아웃 후 1회 재계산
    return () => { window.removeEventListener("resize", compute); clearTimeout(t); };
  }, [fullscreen, origAspect, game.layout]);

  const fmtTime = (ms: number) => `${(ms / 1000).toFixed(1)}초`;

  const renderImg = (src: string, side: "L" | "R", label: string, fit = false) => {
    const box = (
      <div className={`relative cursor-crosshair overflow-hidden bg-white leading-none ${fit ? "h-full w-full" : ""}`} onClick={(e) => handleClick(e, side)}
        style={!fit && origAspect ? { aspectRatio: String(origAspect) } : undefined}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={side === "L" ? imgRef : undefined}
          src={src}
          alt={label}
          onLoad={side === "L" ? (e) => { const t = e.currentTarget; if (t.naturalHeight) setOrigAspect(t.naturalWidth / t.naturalHeight); } : undefined}
          className="block h-full w-full select-none"
          style={{ objectFit: "fill", pointerEvents: "none" }}
        />
        {fit && <span className="absolute left-1.5 top-1.5 z-10 rounded bg-[rgba(3,5,10,0.78)] px-1.5 py-0.5 text-[10px] font-bold text-[#F6F8FF]">{label}</span>}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
        <defs>
          <style>{`
            @keyframes draw-circle {
              from { stroke-dashoffset: 40; }
              to   { stroke-dashoffset: 0; }
            }
            .marker-ring {
              stroke-dasharray: 40;
              stroke-dashoffset: 0;
              animation: draw-circle 0.35s ease-out forwards;
            }
          `}</style>
        </defs>
        {game.markers.map((m, i) => found[i] && (
          <g key={i}>
            {/* 손으로 그린 듯한 타원 — rx/ry 살짝 다르게, 약간 기울여서 마커 느낌 */}
            <ellipse
              className="marker-ring"
              cx={m.x} cy={m.y}
              rx={RING_R + 0.6} ry={RING_R - 0.3}
              transform={`rotate(-8, ${m.x}, ${m.y})`}
              fill="none"
              stroke="#e8191a"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}
        {misses.filter((mm) => mm.side === side).map((mm) => (
          <g key={mm.key}>
            <line x1={mm.x - 2} y1={mm.y - 2} x2={mm.x + 2} y2={mm.y + 2} stroke="#aaa" strokeWidth={1.2} strokeLinecap="round" opacity={0.6} />
            <line x1={mm.x + 2} y1={mm.y - 2} x2={mm.x - 2} y2={mm.y + 2} stroke="#aaa" strokeWidth={1.2} strokeLinecap="round" opacity={0.6} />
          </g>
        ))}
      </svg>
      </div>
    );
    if (fit) return box;
    return (
      <div className="leading-none">
        <p className="bg-[#0B1020] pb-1.5 text-center text-[11px] font-bold tracking-wide text-[#C3CEEE] md:text-xs">{label}</p>
        {box}
      </div>
    );
  };

  return (
    <>
    <div className="overflow-hidden rounded-2xl border border-[#1A2238] bg-[#0A0F1E] shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
      <div className="relative border-b border-[#1A2238] bg-[#0B1020] px-5 py-3 text-[#F6F8FF]">
        <div className="flex items-center justify-between gap-3 md:justify-center">
          <div className="min-w-0 flex-1 md:max-w-[calc(100%-200px)] md:flex-none md:text-center">
            <h1 className="truncate text-lg font-black tracking-wide md:whitespace-normal">{game.title}</h1>
            <p className="text-[12px] text-[#93A0C4]">다른 <span className="font-bold text-[#FFD58A]">{game.markers.length}</span>곳을 찾아보세요!</p>
          </div>
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-[#E8EEFF] transition-colors hover:bg-white/10 md:absolute md:right-3 md:top-1/2 md:-translate-y-1/2"
            title="크게 보기"
          >
            🔍 크게 보기
          </button>
        </div>
      </div>

      <div className={`grid gap-[3px] bg-[#1A2238] p-[3px] ${game.layout === "stack" ? "grid-cols-1" : "grid-cols-2"}`}>
        {renderImg(game.origImage, "L", "원본")}
        {renderImg(game.variantImage, "R", "틀린그림")}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#1A2238] bg-[#0B1020] px-5 py-3">
        <span className="text-sm font-bold text-[#E8EEFF]">발견 <span className="text-[#7CF0C8]">{foundCount}</span> / {game.markers.length}</span>
        <span className="text-sm font-bold text-[#93A0C4]">⏱ {fmtTime(elapsed)}</span>
      </div>

      {/* 연결 업체 홈페이지 CTA — 이미지 바로 아래 (댓글·랭킹 위) */}
      {cta && <div className="border-t border-[#1A2238] px-4 pb-4">{cta}</div>}

      {/* 클리어 → 기록 입력 */}
      {cleared && (
        <div className="border-t border-[#1A2238] p-5 text-center">
          <p className="text-2xl">🎉</p>
          <p className="mt-1 text-sm font-bold text-[#F6F8FF]">{fmtTime(elapsed)} 만에 모두 찾았어요!</p>
          {!submitted ? (
            <div className="mx-auto mt-3 flex max-w-sm items-center gap-2">
              {user ? (
                <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-[#FFD58A]/30 bg-[#FFD58A]/5 px-4 py-2 text-sm font-bold text-[#FFD58A]">
                  👤 <span className="truncate">{user.displayName ?? "회원"}</span>
                </span>
              ) : (
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={12} placeholder="닉네임" className="min-w-0 flex-1 rounded-full border border-[#2A3350] bg-[#0B1020] px-4 py-2 text-sm text-[#E8EEFF] placeholder:text-[#5D6A8E] outline-none focus:border-[#8FB4FF]" />
              )}
              <button onClick={submit} className="shrink-0 whitespace-nowrap rounded-full bg-[#F6F8FF] px-4 py-2 text-sm font-bold text-[#03050A] hover:bg-white">랭킹 등록</button>
            </div>
          ) : <p className="mt-2 text-xs text-[#7CF0C8]">✅ 기록 등록 완료!</p>}
        </div>
      )}

      {/* 랭킹 */}
      {rankings.length > 0 && (
        <div className="border-t border-[#1A2238] p-5">
          <h2 className="mb-2 text-sm font-bold text-[#F6F8FF]">🏆 최단시간 랭킹</h2>
          <div className="space-y-1">
            {rankings.slice(0, 10).map((s, i) => (
              <div key={i} className="flex items-center gap-3 text-[13px]">
                <span className={`w-5 font-bold ${i < 3 ? "text-[#FFD58A]" : "text-[#6F7BA0]"}`}>{i + 1}</span>
                <span className="flex-1 truncate text-[#E8EEFF]">{s.name}</span>
                <span className="font-bold text-[#93A0C4]">{fmtTime(s.timeMs)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 댓글 — 클리어해야 작성·열람 가능 (스포일러 방지) */}
      <div className="border-t border-[#1A2238] p-5">
        <h2 className="mb-2 text-sm font-bold text-[#F6F8FF]">💬 댓글</h2>
        {!cleared ? (
          <div className="rounded-2xl border border-[#1A2238] bg-[#0B1020] px-4 py-6 text-center text-sm text-[#93A0C4]">
            🔒 다 찾으면 댓글을 쓰고 다른 사람 댓글도 볼 수 있어요!
          </div>
        ) : (
          <>
            {user && (
              <p className="mb-1.5 text-[11px] font-semibold text-[#FFD58A]">👤 {user.displayName ?? "회원"} 님으로 작성됩니다</p>
            )}
            <div className="mb-3 flex gap-2">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") submitComment(); }}
                maxLength={300}
                placeholder="후기를 남겨보세요"
                className="min-w-0 flex-1 rounded-full border border-[#2A3350] bg-[#0B1020] px-4 py-2 text-sm text-[#E8EEFF] placeholder:text-[#5D6A8E] outline-none focus:border-[#8FB4FF]"
              />
              <button
                onClick={submitComment}
                disabled={commentSending || !commentText.trim()}
                className="shrink-0 rounded-full bg-[#F6F8FF] px-4 py-2 text-sm font-bold text-[#03050A] hover:bg-white disabled:opacity-40"
              >등록</button>
            </div>
            {comments.length === 0 ? (
              <p className="py-4 text-center text-[13px] text-[#93A0C4]">첫 댓글의 주인공이 되어보세요!</p>
            ) : (
              <div className="space-y-2.5">
                {comments.map((c, i) => (
                  <div key={i} className="rounded-xl border border-[#1A2238] bg-[#0B1020] px-3.5 py-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-bold text-[#F6F8FF]">{c.name}</span>
                      <span className="text-[10px] text-[#6F7BA0]">
                        {new Date(c.createdAt).toLocaleDateString("ko-KR", { month: "short", day: "numeric" })}
                      </span>
                    </div>
                    <p className="mt-0.5 whitespace-pre-wrap break-words text-[13px] text-[#C3CEEE]">{c.text}</p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>

    {/* 크게 보기 — 화면에 두 패널 꽉 맞춤(스크롤 없이). 좌우=가로2배, 상하=세로2배 종횡비 */}
    {fullscreen && (
      <div className="fixed inset-0 z-[80] flex flex-col bg-black/95">
        <div className="flex shrink-0 items-center justify-between gap-2 px-4 py-2 text-white">
          <span className="min-w-0 truncate text-sm font-bold">{game.title} · 발견 {foundCount}/{game.markers.length} · ⏱ {fmtTime(elapsed)}</span>
          <button type="button" onClick={() => setFullscreen(false)} className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-[#E8EEFF] transition-colors hover:bg-white/10">✕ 닫기</button>
        </div>
        <div ref={fsAreaRef} className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-1">
          <div
            style={fsGrid ? { width: fsGrid.w, height: fsGrid.h } : undefined}
            className={`grid gap-[2px] bg-[#1A2238] ${game.layout === "stack" ? "grid-rows-2" : "grid-cols-2"}`}
          >
            {renderImg(game.origImage, "L", "원본", true)}
            {renderImg(game.variantImage, "R", "틀린그림", true)}
          </div>
        </div>
      </div>
    )}
    </>
  );
}
