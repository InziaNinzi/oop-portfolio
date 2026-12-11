import { test } from "node:test";
import assert from "node:assert/strict";
import { Project } from "../js/domain/Project.js";
import { Activity } from "../js/domain/Activity.js";
import { ValidationError } from "../js/domain/ValidationError.js";

const valid = {
  id: "sample",
  title: "  Sample  ",
  category: "backend",
  startedAt: "2026-05",
  tags: ["Java", " Java ", "", "Spring Boot"],
};

test("A1 정상: 올바른 데이터로 Project 생성, 제목 공백·중복 태그 정리", () => {
  const p = new Project(valid);
  assert.equal(p.title, "Sample");
  assert.deepEqual(p.tags, ["Java", "Spring Boot"]);
  assert.equal(p.year, 2026);
  assert.equal(p.label, "Backend"); // label 생략 시 카테고리 이름
});

test("A2 예외: 제목이 비었거나 공백뿐이면 생성 거부", () => {
  assert.throws(() => new Project({ ...valid, title: "   " }), ValidationError);
  assert.throws(() => new Project({ ...valid, title: undefined }), ValidationError);
});

test("A3 예외: 잘못된 카테고리·날짜·링크·id 거부", () => {
  assert.throws(() => new Project({ ...valid, category: "Backend" }), /카테고리/);
  assert.throws(() => new Project({ ...valid, startedAt: "2026-13" }), /YYYY-MM/);
  assert.throws(() => new Project({ ...valid, startedAt: "2026" }), /YYYY-MM/);
  assert.throws(() => new Project({ ...valid, link: "javascript:alert(1)" }), /https/);
  assert.throws(() => new Project({ ...valid, id: "My Project" }), /id/);
});

test("A4 상태 유지: tags를 밖에서 바꿔도 객체 내부는 그대로, 속성 대입 불가", () => {
  const p = new Project(valid);
  p.tags.push("Hacked");
  assert.deepEqual(p.tags, ["Java", "Spring Boot"]);
  assert.throws(() => { p.title = "x"; }, TypeError); // getter만 있음
  assert.throws(() => { p.extra = 1; }, TypeError); // freeze
});

test("A5 정상: 검색어·태그 판단은 대소문자 무시, 빈 검색어는 통과", () => {
  const p = new Project({ ...valid, summary: "렌탈 관리 백엔드" });
  assert.ok(p.matchesKeyword("spring"));
  assert.ok(p.matchesKeyword("렌탈"));
  assert.ok(p.matchesKeyword("   "));
  assert.ok(!p.matchesKeyword("python"));
  assert.ok(p.hasTag("java"));
  assert.ok(p.belongsTo("all") && p.belongsTo("backend") && !p.belongsTo("data"));
});

test("B1 예외: 활동 종료 연도가 시작 연도보다 빠르면 거부", () => {
  assert.throws(
    () => new Activity({ title: "UMC", startYear: 2026, endYear: 2025 }),
    /종료 연도\(2025\)가 시작 연도\(2026\)보다 빠릅니다/,
  );
  assert.throws(() => new Activity({ title: "", startYear: 2026 }), ValidationError);
  assert.throws(() => new Activity({ title: "x", startYear: "2026" }), ValidationError);
});

test("B2 정상: 기간 표기와 최신순 정렬(진행 중 → 종료 늦은 순)", () => {
  const ongoing = new Activity({ title: "GVIF", startYear: 2026 });
  const y2026 = new Activity({ title: "UMC 10", startYear: 2026, endYear: 2026 });
  const y2025 = new Activity({ title: "UMC 9", startYear: 2025, endYear: 2025 });
  const span = new Activity({ title: "Club", startYear: 2024, endYear: 2025 });
  assert.equal(ongoing.periodLabel, "2026 ~ 현재");
  assert.equal(y2026.periodLabel, "2026");
  assert.equal(span.periodLabel, "2024 ~ 2025");
  const sorted = [y2025, span, ongoing, y2026].sort(Activity.compareNewestFirst);
  assert.deepEqual(sorted.map((a) => a.title), ["GVIF", "UMC 10", "UMC 9", "Club"]);
});
