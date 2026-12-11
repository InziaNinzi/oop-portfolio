// 조립 지점: 데이터 → 도메인 객체 → 화면 객체를 연결만 한다. 규칙이나 화면 로직은 두지 않는다.
import { projectData } from "./data/projects.js";
import { activityData } from "./data/activities.js";
import { ProjectCatalog } from "./domain/ProjectCatalog.js";
import { ProjectBrowser } from "./domain/ProjectBrowser.js";
import { Activity } from "./domain/Activity.js";
import { ValidationError } from "./domain/ValidationError.js";
import { FilterBarView } from "./view/FilterBarView.js";
import { ProjectListView } from "./view/ProjectListView.js";
import { TimelineView } from "./view/TimelineView.js";
import { initTheme, initReveal } from "./theme.js";

// 1) 프로젝트: 카탈로그 → 탐색기 → 화면 두 개가 같은 탐색기를 구독
const { catalog, rejected } = ProjectCatalog.fromData(projectData);
rejected.forEach(({ reason, raw }) => console.warn(`[portfolio] 프로젝트 등록 거부: ${reason}`, raw));

const browser = new ProjectBrowser(catalog);
const filterBar = new FilterBarView(document.querySelector("#project-controls"), browser);
const projectList = new ProjectListView(document.querySelector("#project-list"), browser);
browser.subscribe((snap) => {
  filterBar.render(snap);
  projectList.render(snap);
});
const first = browser.snapshot();
filterBar.render(first);
projectList.render(first);

// 2) 활동: 규칙을 어긴 항목만 빼고 나머지는 표시
const activities = [];
for (const raw of activityData) {
  try {
    activities.push(new Activity(raw));
  } catch (error) {
    if (!(error instanceof ValidationError)) throw error;
    console.warn(`[portfolio] 활동 등록 거부: ${error.message}`, raw);
  }
}
new TimelineView(document.querySelector("#activity-list")).render(activities);

// 3) 테마·등장 애니메이션 (1차 과제 코드 유지)
initTheme(document.getElementById("theme"));
initReveal(document.querySelectorAll("section"));

// 콘솔에서 직접 확인해 볼 수 있도록 노출 (수동 확인 절차용)
window.portfolio = { catalog, browser };
