import type { SkyCamera, SkyOperator } from "./cameras";

/**
 * 공식 원본 링크 허브 — 운영 기관별 공식 CCTV 페이지.
 *
 * 2027-01-01 전환: 제주도·제주시·서귀포시 공식 안내에 따라 펀제주는 영상을 직접 재생·프록시하지 않는다.
 * 모든 카메라 클릭은 해당 기관의 공식 페이지(새 창)로 이동한다. 스트림 주소(.m3u8·raw IP·hallacctv.kr 등)는 쓰지 않는다.
 *
 * - 아래 URL 은 2027-01-01 curl 로 HTTP 200 응답을 확인한 공식 주소다.
 *   (해외·데이터센터 IP 는 기관 방화벽(WAF) 차단 페이지가 200 으로 올 수 있어 본문 확인은 국내 회선에서 필요)
 * - 개별 카메라 딥링크는 공식 페이지에 확인되지 않아 모두 목록 페이지로 보내고, 목록에서 고를 지점명을 안내한다.
 */
export type SkyOperatorInfo = {
  id: SkyOperator;
  /** 기관 정식 명칭 */
  name: string;
  /** 짧은 이름(카드·칩용) */
  short: string;
  /** 기관 공식 CCTV 목록·안내 페이지 */
  url: string;
  /** 공식 페이지 이름 */
  pageLabel: string;
  /** 공식 페이지에 지점별 딥링크가 있는지(현재 모두 false — 목록 페이지) */
  deepLink: boolean;
  /** 공식 페이지에서 지점을 찾도록 붙이는 안내 */
  selectHint: (camName: string) => string;
  /** 공식 페이지에 대한 한 줄 설명(필요한 곳만) */
  note?: string;
};

export const SKY_OPERATORS: Record<SkyOperator, SkyOperatorInfo> = {
  province: {
    id: "province",
    name: "제주특별자치도 재난안전대책본부",
    short: "제주도 재난안전대책본부",
    url: "https://bangjae.jeju.go.kr/realtimeinfor/cctv/danger.htm",
    pageLabel: "제주특별자치도 재난안전대책본부 재해위험지구 CCTV",
    deepLink: false,
    selectHint: (n) => `공식 목록 페이지에서 '${n}' 선택`,
  },
  jejusi: {
    id: "jejusi",
    name: "제주시 재난안전대책본부",
    short: "제주시 재난안전대책본부",
    url: "https://www.jejusi.go.kr/bangjae/realcctvHls/waveHlsCctv.do",
    pageLabel: "제주시 재난안전대책본부 실시간 CCTV",
    deepLink: false,
    selectHint: (n) => `공식 목록 페이지에서 '${n}' 선택`,
  },
  seogwipo: {
    id: "seogwipo",
    name: "서귀포시 재난안전대책본부",
    short: "서귀포시 재난안전대책본부",
    url: "https://www.seogwipo.go.kr/field/safety/live/hls.htm",
    pageLabel: "서귀포시 재난안전대책본부 실시간 CCTV",
    deepLink: false,
    selectHint: (n) => `공식 목록 페이지에서 '${n}' 선택`,
  },
  halla: {
    id: "halla",
    name: "제주특별자치도 한라산국립공원",
    short: "한라산국립공원",
    url: "https://www.jeju.go.kr/tool/halla/cctv.html",
    pageLabel: "제주특별자치도 한라산 CCTV",
    deepLink: false,
    selectHint: (n) => `공식 한라산 CCTV 페이지에서 '${n}' 선택`,
  },
  airport: {
    id: "airport",
    name: "한국공항공사 제주국제공항",
    short: "제주국제공항",
    url: "https://www.airport.co.kr/jeju/index.do",
    pageLabel: "한국공항공사 제주국제공항 공식 홈페이지",
    deepLink: false,
    selectHint: () => "공식 홈페이지에서 운항 정보 확인",
    note: "한국공항공사 제주국제공항 공식 홈페이지에는 실시간 CCTV 메뉴가 확인되지 않아, 운항 정보를 안내하는 공식 홈페이지로 연결합니다.",
  },
};

/** 기관 표시 순서(허브 목록·안내용) */
export const SKY_OPERATOR_ORDER: SkyOperator[] = ["province", "jejusi", "seogwipo", "halla", "airport"];

export function skyOperator(cam: SkyCamera): SkyOperatorInfo {
  return SKY_OPERATORS[cam.operator];
}

/** 카메라 클릭 시 새 창으로 열 공식 원본 페이지 주소 */
export function officialUrlFor(cam: SkyCamera): string {
  return skyOperator(cam).url;
}

/** 공식 페이지에서 이 지점을 찾는 안내 문구 */
export function officialHintFor(cam: SkyCamera): string {
  return skyOperator(cam).selectHint(cam.name);
}

/** 공통 면책 문구 */
export const SKY_LINK_DISCLAIMER =
  "펀제주는 해당 기관과 제휴·보증 관계가 없는 비공식 링크 안내 서비스입니다.";
