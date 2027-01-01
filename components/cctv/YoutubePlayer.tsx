type Props = {
  youtubeId: string;
  title: string;
};

/**
 * 2027-01-01 전환: 페이지 안에서 유튜브 라이브를 재생(임베드)하지 않고 유튜브 원본으로만 보낸다.
 */
export function YoutubePlayer({ youtubeId, title }: Props) {
  return (
    <a
      href={`https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border-soft bg-[#0B1220] px-5 text-center"
    >
      <span className="text-sm font-bold text-[#F6F8FF]">{title}</span>
      <span className="text-xs text-[#93A0C4]">펀제주는 영상을 직접 재생하지 않습니다. 유튜브에서 보세요.</span>
      <span className="inline-flex h-10 items-center rounded-full bg-[#F6F8FF] px-4 text-xs font-bold text-[#03050A]">유튜브에서 보기 ↗</span>
    </a>
  );
}
