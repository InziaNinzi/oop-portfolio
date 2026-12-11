import { Project } from "./Project.js";
import { ValidationError } from "./ValidationError.js";

const SORTS = Object.freeze({
  featured: "추천순",
  newest: "최신순",
  oldest: "오래된순",
  title: "이름순",
});

const MAX_KEYWORD = 40;

// 검색·필터·정렬 조건 묶음. 불변 객체라서 조건을 바꾸면 "새 조건"이 만들어진다.
// 새 조건이 규칙을 어기면 생성 단계에서 예외가 나므로, 이전 조건은 손대지 않은 채 남는다.
export class ProjectQuery {
  static SORTS = SORTS;
  static MAX_KEYWORD = MAX_KEYWORD;

  constructor({ category = "all", tag = null, keyword = "", sort = "featured" } = {}) {
    if (category !== "all" && !Object.hasOwn(Project.CATEGORIES, category)) {
      throw new ValidationError(`알 수 없는 카테고리입니다: "${category}"`);
    }
    if (tag !== null && (typeof tag !== "string" || tag.trim() === "")) {
      throw new ValidationError("태그는 비어 있지 않은 문자열이어야 합니다");
    }
    const cleanKeyword = String(keyword).trim();
    if (cleanKeyword.length > MAX_KEYWORD) {
      throw new ValidationError(`검색어는 ${MAX_KEYWORD}자 이하로 입력해 주세요`);
    }
    if (!Object.hasOwn(SORTS, sort)) {
      throw new ValidationError(`알 수 없는 정렬 방식입니다: "${sort}"`);
    }

    this.category = category;
    this.tag = tag === null ? null : tag.trim();
    this.keyword = cleanKeyword;
    this.sort = sort;
    Object.freeze(this);
  }

  with(changes) {
    return new ProjectQuery({
      category: this.category, tag: this.tag, keyword: this.keyword, sort: this.sort,
      ...changes,
    });
  }

  isDefault() {
    return this.category === "all" && this.tag === null && this.keyword === "" && this.sort === "featured";
  }

  // 조건에 맞는 프로젝트를 "새 배열"로 돌려준다. 입력 배열은 절대 바꾸지 않는다.
  apply(projects) {
    const result = projects.filter((p) =>
      p.belongsTo(this.category)
      && (this.tag === null || p.hasTag(this.tag))
      && p.matchesKeyword(this.keyword));

    // Array.prototype.sort는 안정 정렬이라, 같은 시기의 프로젝트는 추천순을 유지한다.
    switch (this.sort) {
      case "newest": return result.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
      case "oldest": return result.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
      case "title": return result.sort((a, b) => a.title.localeCompare(b.title, "ko"));
      default: return result; // featured: 카탈로그 등록 순서 그대로
    }
  }
}
