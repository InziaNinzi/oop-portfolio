import { el } from "./dom.js";

// 검색 결과를 카드로 그린다. 무엇을 보여줄지는 결정하지 않고(ProjectBrowser가 결정),
// 받은 결과를 그리는 일과 카드의 태그 클릭을 ProjectBrowser에 전달하는 일만 한다.
export class ProjectListView {
  #root;
  #browser;

  constructor(root, browser) {
    this.#root = root;
    this.#browser = browser;
  }

  render({ results, query }) {
    if (results.length === 0) {
      this.#root.replaceChildren(this.#emptyState());
      return;
    }
    this.#root.replaceChildren(...results.map((p) => this.#card(p, query.tag)));
  }

  #card(project, activeTag) {
    const title = project.link
      ? el("a", { href: project.link, target: "_blank", rel: "noopener", text: `${project.title} ↗` })
      : project.title;

    const tags = project.tags.map((tag) => {
      const active = activeTag !== null && tag.toLowerCase() === activeTag.toLowerCase();
      return el("li", {},
        el("button", {
          type: "button",
          class: active ? "on" : null,
          "aria-pressed": String(active),
          title: active ? "태그 필터 해제" : `'${tag}' 태그로 모아 보기`,
          text: tag,
          onclick: () => this.#browser.toggleTag(tag),
        }));
    });

    return el("article", { class: "card", "data-cat": project.category },
      el("div", { class: "tag", text: `${project.label} · ${project.year}` }),
      el("h3", {}, title),
      el("p", { text: project.summary }),
      el("ul", { class: "stack" }, ...tags),
    );
  }

  #emptyState() {
    return el("div", { class: "empty" },
      el("p", { text: "조건에 맞는 프로젝트가 없습니다." }),
      el("button", { type: "button", class: "btn", text: "조건 초기화", onclick: () => this.#browser.reset() }),
    );
  }
}
