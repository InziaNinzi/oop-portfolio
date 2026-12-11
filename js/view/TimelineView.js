import { el } from "./dom.js";
import { Activity } from "../domain/Activity.js";

// 활동 목록을 최신순 타임라인으로 그린다. 정렬 기준과 기간 표기는 Activity에게 맡긴다.
export class TimelineView {
  #root;

  constructor(root) {
    this.#root = root;
  }

  render(activities) {
    const sorted = [...activities].sort(Activity.compareNewestFirst);
    this.#root.replaceChildren(...sorted.map((a) =>
      el("li", {},
        el("time", { text: a.periodLabel }),
        el("div", {},
          el("h3", { text: a.title }),
          el("p", { text: a.description })))));
  }
}
