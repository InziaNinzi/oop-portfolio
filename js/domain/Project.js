import { ValidationError } from "./ValidationError.js";

const CATEGORIES = Object.freeze({
  backend: "Backend",
  data: "Data / Quant",
  etc: "Etc",
});

const ID_PATTERN = /^[a-z0-9-]+$/;
const YEAR_MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

// 프로젝트 한 건. 자기 정보를 검증해서 갖고, 조건에 맞는지 스스로 판단한다.
// 한 번 만들어지면 바뀌지 않는다(불변): 화면이나 필터가 원본을 실수로 고칠 수 없다.
export class Project {
  static CATEGORIES = CATEGORIES;

  #id;
  #title;
  #category;
  #label;
  #startedAt;
  #summary;
  #tags;
  #link;

  constructor({ id, title, category, label, startedAt, summary = "", tags = [], link = null }) {
    const cleanId = String(id ?? "").trim();
    if (!ID_PATTERN.test(cleanId)) {
      throw new ValidationError(`id는 영문 소문자·숫자·-만 쓸 수 있습니다: "${id}"`);
    }
    const cleanTitle = String(title ?? "").trim();
    if (cleanTitle === "") {
      throw new ValidationError(`[${cleanId}] 제목이 비어 있습니다`);
    }
    if (!Object.hasOwn(CATEGORIES, category)) {
      throw new ValidationError(
        `[${cleanId}] 알 수 없는 카테고리 "${category}" (허용: ${Object.keys(CATEGORIES).join(", ")})`,
      );
    }
    if (!YEAR_MONTH.test(String(startedAt ?? ""))) {
      throw new ValidationError(`[${cleanId}] 시작 시기는 YYYY-MM 형식이어야 합니다: "${startedAt}"`);
    }
    if (!Array.isArray(tags)) {
      throw new ValidationError(`[${cleanId}] tags는 배열이어야 합니다`);
    }
    if (link !== null && !String(link).startsWith("https://")) {
      throw new ValidationError(`[${cleanId}] 링크는 https:// 로 시작해야 합니다: "${link}"`);
    }

    this.#id = cleanId;
    this.#title = cleanTitle;
    this.#category = category;
    this.#label = String(label ?? CATEGORIES[category]).trim();
    this.#startedAt = startedAt;
    this.#summary = String(summary).trim();
    // 공백 제거 + 중복 제거: "Python"이 두 번 들어가도 태그 하나로 취급
    this.#tags = [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))];
    this.#link = link;
    Object.freeze(this);
  }

  get id() { return this.#id; }
  get title() { return this.#title; }
  get category() { return this.#category; }
  get categoryLabel() { return CATEGORIES[this.#category]; }
  get label() { return this.#label; }
  get startedAt() { return this.#startedAt; }
  get year() { return Number(this.#startedAt.slice(0, 4)); }
  get summary() { return this.#summary; }
  get link() { return this.#link; }
  // 내부 배열을 그대로 주면 밖에서 push/splice로 바꿀 수 있으므로 복사본을 준다.
  get tags() { return [...this.#tags]; }

  belongsTo(category) {
    return category === "all" || this.#category === category;
  }

  hasTag(tag) {
    const wanted = tag.toLowerCase();
    return this.#tags.some((t) => t.toLowerCase() === wanted);
  }

  // 제목·설명·라벨·태그 중 하나라도 검색어를 포함하면 true. 빈 검색어는 모두 통과.
  matchesKeyword(keyword) {
    const k = keyword.trim().toLowerCase();
    if (k === "") return true;
    return [this.#title, this.#summary, this.#label, ...this.#tags]
      .some((text) => text.toLowerCase().includes(k));
  }
}
