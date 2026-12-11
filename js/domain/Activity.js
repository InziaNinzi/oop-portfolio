import { ValidationError } from "./ValidationError.js";

// 활동 이력 한 건. 기간 규칙(종료 ≥ 시작)을 스스로 지키고, 기간 표기를 책임진다.
// endYear가 null이면 진행 중인 활동이다.
export class Activity {
  #title;
  #description;
  #startYear;
  #endYear;

  constructor({ title, description = "", startYear, endYear = null }) {
    const cleanTitle = String(title ?? "").trim();
    if (cleanTitle === "") {
      throw new ValidationError("활동 이름이 비어 있습니다");
    }
    if (!Number.isInteger(startYear) || startYear < 2000) {
      throw new ValidationError(`[${cleanTitle}] 시작 연도가 올바르지 않습니다: ${startYear}`);
    }
    if (endYear !== null) {
      if (!Number.isInteger(endYear)) {
        throw new ValidationError(`[${cleanTitle}] 종료 연도가 올바르지 않습니다: ${endYear}`);
      }
      if (endYear < startYear) {
        throw new ValidationError(
          `[${cleanTitle}] 종료 연도(${endYear})가 시작 연도(${startYear})보다 빠릅니다`,
        );
      }
    }

    this.#title = cleanTitle;
    this.#description = String(description).trim();
    this.#startYear = startYear;
    this.#endYear = endYear;
    Object.freeze(this);
  }

  get title() { return this.#title; }
  get description() { return this.#description; }
  get startYear() { return this.#startYear; }
  get endYear() { return this.#endYear; }

  isOngoing() {
    return this.#endYear === null;
  }

  get periodLabel() {
    if (this.isOngoing()) return `${this.#startYear} ~ 현재`;
    if (this.#startYear === this.#endYear) return String(this.#startYear);
    return `${this.#startYear} ~ ${this.#endYear}`;
  }

  // 최신순: 진행 중인 활동이 먼저, 그다음 종료 연도 → 시작 연도가 늦은 순.
  static compareNewestFirst(a, b) {
    const endA = a.isOngoing() ? Infinity : a.endYear;
    const endB = b.isOngoing() ? Infinity : b.endYear;
    if (endA !== endB) return endB - endA;
    return b.startYear - a.startYear;
  }
}
