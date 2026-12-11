import { ProjectCatalog } from "./ProjectCatalog.js";
import { ProjectQuery } from "./ProjectQuery.js";
import { ValidationError } from "./ValidationError.js";

// 사용자의 탐색 요청을 받는 창구. 현재 조건(ProjectQuery)을 들고 있고,
// 요청이 유효하면 조건을 바꾼 뒤 구독자(화면)에게 알리고, 무효하면 상태를 그대로 둔 채 거부한다.
// DOM을 전혀 모르기 때문에 브라우저 없이 Node에서 테스트할 수 있다.
export class ProjectBrowser {
  #catalog;
  #query = new ProjectQuery();
  #listeners = new Set();

  constructor(catalog) {
    if (!(catalog instanceof ProjectCatalog)) {
      throw new TypeError("ProjectBrowser에는 ProjectCatalog가 필요합니다");
    }
    this.#catalog = catalog;
  }

  get query() {
    return this.#query;
  }

  results() {
    return this.#query.apply(this.#catalog.all());
  }

  snapshot() {
    return {
      query: this.#query,
      results: this.results(),
      total: this.#catalog.size,
      categories: this.#catalog.categories(),
    };
  }

  selectCategory(category) {
    return this.#change({ category });
  }

  // 같은 태그를 다시 누르면 해제된다.
  toggleTag(tag) {
    if (tag !== null && this.#query.tag === tag) return this.#change({ tag: null });
    if (tag !== null && !this.#catalog.hasTag(tag)) {
      return { ok: false, error: `존재하지 않는 태그입니다: "${tag}"` };
    }
    return this.#change({ tag });
  }

  search(keyword) {
    return this.#change({ keyword });
  }

  sortBy(sort) {
    return this.#change({ sort });
  }

  reset() {
    this.#query = new ProjectQuery();
    this.#notify();
    return { ok: true };
  }

  subscribe(listener) {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  #change(changes) {
    let next;
    try {
      next = this.#query.with(changes);
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      return { ok: false, error: error.message }; // this.#query는 그대로
    }
    this.#query = next;
    this.#notify();
    return { ok: true };
  }

  #notify() {
    const snap = this.snapshot();
    this.#listeners.forEach((listener) => listener(snap));
  }
}
