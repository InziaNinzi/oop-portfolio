import { test } from "node:test";
import assert from "node:assert/strict";
import { projectData } from "../js/data/projects.js";
import { activityData } from "../js/data/activities.js";
import { Activity } from "../js/domain/Activity.js";
import { ProjectCatalog } from "../js/domain/ProjectCatalog.js";
import { ProjectBrowser } from "../js/domain/ProjectBrowser.js";
import { ProjectQuery } from "../js/domain/ProjectQuery.js";

// 실제 사이트 데이터로 매번 새로 만든다 (테스트끼리 상태 공유 없음)
function setup(data = projectData) {
  const { catalog, rejected } = ProjectCatalog.fromData(data);
  return { catalog, rejected, browser: new ProjectBrowser(catalog) };
}
const ids = (projects) => projects.map((p) => p.id);
const ORIGINAL_ORDER = projectData.map((d) => d.id);

test("C1 정상: 실제 데이터 7개가 모두 규칙을 통과하고, 기본 상태는 원래 순서 그대로", () => {
  const { rejected, browser } = setup();
  assert.equal(rejected.length, 0);
  assert.deepEqual(ids(browser.results()), ORIGINAL_ORDER);
  for (const raw of activityData) assert.doesNotThrow(() => new Activity(raw));
});

test("C2 정상: 카테고리 Data / Quant 선택 → 1개", () => {
  const { browser } = setup();
  assert.deepEqual(browser.selectCategory("data"), { ok: true });
  assert.deepEqual(ids(browser.results()), ["energy-infra-leadlag"]);
});

test("C3 정상: 태그 Python + 카테고리 Etc → 교집합 3개, 같은 태그 다시 누르면 해제", () => {
  const { browser } = setup();
  browser.toggleTag("Python");
  assert.equal(browser.results().length, 4);
  browser.selectCategory("etc");
  assert.deepEqual(ids(browser.results()), ["talk-flow-parser", "hufs-worldcup-2026", "data-structure-with-python"]);
  browser.toggleTag("Python");
  assert.equal(browser.query.tag, null);
  assert.equal(browser.results().length, 3); // etc 전체
});

test("C4 정상: 검색어는 제목·설명·태그 모두에서 찾는다", () => {
  const { browser } = setup();
  browser.search("spring");
  assert.deepEqual(ids(browser.results()), ["learninglm"]);
  browser.search("카카오톡");
  assert.deepEqual(ids(browser.results()), ["talk-flow-parser"]);
});

test("C5 경계: 검색 결과 없음 → 빈 배열, 원본 카탈로그는 7개 그대로", () => {
  const { browser, catalog } = setup();
  browser.search("kubernetes");
  assert.deepEqual(browser.results(), []);
  assert.equal(catalog.size, 7);
});

test("C6 상태 유지: 조건을 여러 번 바꾼 뒤 초기화하면 원래 목록·순서로 복귀", () => {
  const { browser } = setup();
  browser.selectCategory("backend");
  browser.search("api");
  browser.sortBy("title");
  browser.toggleTag("Hono");
  browser.reset();
  assert.ok(browser.query.isDefault());
  assert.deepEqual(ids(browser.results()), ORIGINAL_ORDER);
});

test("C7 상태 유지: 정렬은 결과 복사본에만 적용, 원본 순서는 바뀌지 않는다", () => {
  const { browser, catalog } = setup();
  browser.sortBy("title");
  assert.notDeepEqual(ids(browser.results()), ORIGINAL_ORDER);
  assert.deepEqual(ids(catalog.all()), ORIGINAL_ORDER);
  browser.sortBy("newest");
  assert.equal(browser.results()[0].id, "energy-infra-leadlag"); // 2026-09
  browser.sortBy("oldest");
  assert.equal(browser.results()[0].id, "rental-api"); // 2026-01
});

test("C8 잘못된 요청: 없는 정렬·카테고리·태그, 너무 긴 검색어 → 거부, 이전 상태와 결과 유지", () => {
  const { browser } = setup();
  browser.selectCategory("backend");
  const before = browser.query;
  const beforeIds = ids(browser.results());

  for (const result of [
    browser.sortBy("random"),
    browser.selectCategory("design"),
    browser.toggleTag("Rust"),
    browser.search("a".repeat(ProjectQuery.MAX_KEYWORD + 1)),
  ]) {
    assert.equal(result.ok, false);
    assert.equal(typeof result.error, "string");
  }
  assert.equal(browser.query, before); // 같은 객체 그대로
  assert.deepEqual(ids(browser.results()), beforeIds);
});

test("C9 협력: 유효한 변경만 구독자(화면)에게 알린다", () => {
  const { browser } = setup();
  const calls = [];
  const unsubscribe = browser.subscribe((snap) => calls.push(snap.results.length));
  browser.selectCategory("data");
  browser.sortBy("random"); // 거부 → 알림 없음
  browser.reset();
  assert.deepEqual(calls, [1, 7]);
  unsubscribe();
  browser.selectCategory("etc");
  assert.equal(calls.length, 2);
});

test("D1 예외: 중복 id·빈 제목 항목은 건너뛰고 나머지는 정상 등록", () => {
  const { catalog, rejected } = setup([
    ...projectData,
    { ...projectData[0] }, // 중복 id
    { id: "no-title", title: "", category: "etc", startedAt: "2026-01" },
  ]);
  assert.equal(catalog.size, 7);
  assert.equal(rejected.length, 2);
  assert.match(rejected[0].reason, /이미 등록된 id/);
  assert.match(rejected[1].reason, /제목이 비어/);
  assert.throws(() => catalog.add({ id: "plain-object" }), /Project 객체만/);
});

test("D2 확장: 데이터에 새 프로젝트 하나만 추가하면 필터·태그·검색·정렬에 바로 포함", () => {
  const { browser, catalog } = setup([
    ...projectData,
    {
      id: "oop-portfolio",
      title: "OOP Portfolio",
      category: "etc",
      label: "Course",
      startedAt: "2026-12",
      summary: "객체지향 프로그래밍 과제로 포트폴리오 목록을 객체로 재설계",
      tags: ["JavaScript", "OOP"],
    },
  ]);
  assert.equal(catalog.size, 8);
  assert.ok(catalog.tags().includes("OOP"));
  browser.sortBy("newest");
  assert.equal(browser.results()[0].id, "oop-portfolio");
  browser.toggleTag("OOP");
  assert.deepEqual(ids(browser.results()), ["oop-portfolio"]);
  browser.reset();
  browser.search("객체지향");
  assert.deepEqual(ids(browser.results()), ["oop-portfolio"]);
});

test("D3 확장: 같은 시기 프로젝트는 최신순에서도 추천순을 유지(안정 정렬)", () => {
  const { browser } = setup();
  browser.sortBy("newest");
  const may = ids(browser.results()).filter((id) => ["talk-flow-parser", "hufs-worldcup-2026"].includes(id));
  assert.deepEqual(may, ["talk-flow-parser", "hufs-worldcup-2026"]);
});
