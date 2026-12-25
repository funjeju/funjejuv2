/**
 * 공개 화면에서 숨기는 도민맛집 ID 목록.
 *
 * 원본 데이터(data/domin_food.json)는 그대로 보존하고, 목록·상세·사이트맵·검색·챗봇 등
 * 공개 노출 경로에서만 제외한다.
 * 숨김 해제: 아래 목록에서 해당 ID 한 줄만 지우면 즉시 다시 노출된다.
 */
export const HIDDEN_FOOD_IDS: ReadonlySet<string> = new Set<string>(["95"]);

/** 도민맛집 ID가 공개 비노출 대상인지 */
export function isHiddenFoodId(id: string | number | null | undefined): boolean {
  return id !== null && id !== undefined && HIDDEN_FOOD_IDS.has(String(id));
}
