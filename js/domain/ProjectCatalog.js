import { Project } from "./Project.js";
import { ValidationError } from "./ValidationError.js";

// 원본 프로젝트 목록을 보관한다. 등록 순서 = 사이트의 기본(추천) 순서.
// 같은 id는 두 번 등록할 수 없고, 밖으로는 항상 복사본만 내준다.
export class ProjectCatalog {
  #projects = [];

  add(project) {
    if (!(project instanceof Project)) {
      throw new ValidationError("Project 객체만 등록할 수 있습니다");
    }
    if (this.has(project.id)) {
      throw new ValidationError(`이미 등록된 id입니다: "${project.id}"`);
    }
    this.#projects.push(project);
    return this;
  }

  has(id) {
    return this.#projects.some((p) => p.id === id);
  }

  get size() {
    return this.#projects.length;
  }

  all() {
    return [...this.#projects];
  }

  // 실제로 쓰인 카테고리만, Project.CATEGORIES에 정의된 순서대로.
  categories() {
    return Object.keys(Project.CATEGORIES).filter((c) => this.#projects.some((p) => p.category === c));
  }

  tags() {
    const set = new Set(this.#projects.flatMap((p) => p.tags));
    return [...set].sort((a, b) => a.localeCompare(b, "ko"));
  }

  hasTag(tag) {
    return this.#projects.some((p) => p.hasTag(tag));
  }

  // 데이터 파일 → 카탈로그. 잘못된 항목 하나 때문에 페이지 전체가 멈추지 않도록
  // 규칙을 어긴 항목은 건너뛰고 이유와 함께 rejected로 돌려준다.
  static fromData(rawList) {
    const catalog = new ProjectCatalog();
    const rejected = [];
    for (const raw of rawList) {
      try {
        catalog.add(new Project(raw));
      } catch (error) {
        if (!(error instanceof ValidationError)) throw error;
        rejected.push({ raw, reason: error.message });
      }
    }
    return { catalog, rejected };
  }
}
