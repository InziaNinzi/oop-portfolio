# 김현수 포트폴리오: 객체지향 개선 (객체지향프로그래밍 2차 과제)

1차 과제로 만든 HTML/CSS/JS 포트폴리오의 **프로젝트 목록**과 **활동 타임라인**을 JavaScript 객체로 다시 설계했습니다.
프로젝트는 데이터 파일에서 객체로 만들어지고, 검색·태그 필터·카테고리·정렬은 객체끼리 협력해서 처리합니다.

- 배포 사이트: https://inzianinzi.github.io/oop-portfolio/ (Projects 섹션)
- 개선 전 코드: 태그 [`v1-before`](https://github.com/InziaNinzi/oop-portfolio/tree/v1-before) (1차 과제 커밋 `da33a80`)
- 바뀐 내용 비교: [`v1-before...main`](https://github.com/InziaNinzi/oop-portfolio/compare/v1-before...main)

## 실행 방법

ES 모듈을 쓰기 때문에 `index.html`을 파일로 바로 열면 안 되고, 로컬 서버로 열어야 합니다.

```bash
python -m http.server 8000      # 브라우저에서 http://localhost:8000
node --test                     # 확인 사례 19개 자동 실행 (Node 18 이상, 설치할 패키지 없음)
```

GitHub Pages에는 빌드 없이 그대로 올리면 됩니다(Settings → Pages → `main` / root).

## 1. 무엇을 왜 개선했나

| | 이전 (`v1-before`) | 변경 후 |
|---|---|---|
| 프로젝트 내용 | `index.html`에 `<article>` 7개를 직접 작성 | `js/data/projects.js`에 객체 7개, 화면은 자동 생성 |
| 새 프로젝트 추가 | HTML 마크업을 복사해 고침 (클래스·속성을 하나라도 빠뜨리면 필터에서 누락) | 데이터 객체 하나 추가. 규칙을 어기면 등록이 거부되고 이유가 콘솔에 표시됨 |
| 필터 상태 | 버튼의 `on`, 카드의 `hide` 클래스에만 존재 (DOM이 곧 상태) | `ProjectBrowser`가 현재 조건을 객체로 보관 |
| 탐색 기능 | 카테고리 하나만 | 카테고리 + 태그(카드의 기술 태그 클릭) + 검색 + 정렬 4종, 결과 수 표시, 결과 없음 안내, 조건 초기화 |
| 연도 | 카드마다 들쭉날쭉("Backend · 2026", "Backend · UMC") | 모든 프로젝트가 `YYYY-MM` 필수, 카드에 연도 표시 |
| 확인 방법 | 브라우저에서 눈으로만 확인 | 화면과 분리된 객체를 Node 테스트 19개로 확인 |

개선한 이유: 이전 구조는 콘텐츠·상태·화면이 HTML 한 곳에 섞여 있었습니다. 그래서 프로젝트를 추가하거나 조건을 늘릴 때마다 여러 곳을 같이 고쳐야 했고, 잘못 입력해도 알 방법이 없었습니다.

## 2. 주요 객체와 협력

| 객체 | 책임 (아는 것 / 하는 것) |
|---|---|
| `Project` | 프로젝트 한 건의 정보. 생성할 때 스스로 검증하고, 이후에는 바뀌지 않음. "이 검색어·태그·카테고리에 해당하는가?"를 스스로 판단 |
| `ProjectCatalog` | 원본 목록과 기본 순서를 보관. 중복 id 거부. 밖으로는 복사본만 제공. 데이터를 객체로 바꾸며 불량 항목 분리(`fromData`) |
| `ProjectQuery` | 카테고리·태그·검색어·정렬 조건 한 묶음(불변). 조건 규칙 검증, 목록에 조건을 적용한 **새 배열** 반환 |
| `ProjectBrowser` | 사용자 요청을 받는 창구. 현재 조건을 보관하고, 유효한 요청이면 조건을 교체한 뒤 구독자에게 알림. 무효하면 거부 |
| `FilterBarView`, `ProjectListView` | 화면 그리기 + 클릭·입력을 `ProjectBrowser` 요청으로 전달. 상태를 직접 갖지 않음 |
| `Activity`, `TimelineView` | 활동 기간 규칙(종료 ≥ 시작)과 기간 표기 / 최신순 타임라인 표시 |

```mermaid
flowchart LR
  data[projects.js 데이터] -->|fromData| Catalog[ProjectCatalog]
  Catalog -->|Project 목록 복사본| Browser[ProjectBrowser]
  Browser -->|현재 조건| Query[ProjectQuery]
  Query -->|matchesKeyword / hasTag / belongsTo| Project
  FilterBar[FilterBarView] -->|selectCategory / search / sortBy| Browser
  List[ProjectListView] -->|toggleTag / reset| Browser
  Browser -.->|subscribe: 바뀐 결과 알림| FilterBar
  Browser -.-> List
```

**협력 예시: 카드의 `Python` 태그를 클릭했을 때**

1. `ProjectListView`가 클릭을 받아 `browser.toggleTag("Python")`을 요청합니다.
2. `ProjectBrowser`가 `catalog.hasTag("Python")`으로 존재하는 태그인지 묻고, `query.with({ tag: "Python" })`으로 새 조건을 만듭니다.
3. `ProjectQuery.apply()`가 각 `Project`에 `belongsTo`·`hasTag`·`matchesKeyword`를 물어 결과를 새 배열로 만듭니다.
4. `ProjectBrowser`가 구독자에게 `{ query, results, total }`을 알립니다. `FilterBarView`는 "7개 중 4개 · #Python ✕"를 표시하고, `ProjectListView`는 카드 4장을 다시 그립니다.

## 3. 객체가 지키는 규칙

| 규칙 | 담당 | 확인 |
|---|---|---|
| 제목이 비거나 공백뿐이면 등록 거부 | `Project` | A2, D1 |
| 카테고리는 `backend`·`data`·`etc`만, 시기는 `YYYY-MM`, 링크는 `https://`만 | `Project` | A3 |
| 같은 id는 두 번 등록 불가 (먼저 등록된 것 유지) | `ProjectCatalog` | D1 |
| 활동 종료 연도는 시작 연도보다 빠를 수 없음 | `Activity` | B1 |
| 없는 정렬·카테고리·태그, 40자 넘는 검색어는 거부하고 **기존 조건·결과 유지** | `ProjectQuery`, `ProjectBrowser` | C8 |
| 필터·정렬은 원본을 바꾸지 않으며, 초기화하면 원래 목록·순서로 복귀 | `ProjectQuery`, `ProjectCatalog` | C5, C6, C7 |
| 객체 밖에서 프로젝트 정보를 바꿀 수 없음 | `Project` (private 필드, freeze, 복사본 반환) | A4 |

## 4. 핵심 설계 결정과 적용한 객체지향 개념

중요한 설계 결정은 ①과 ② 두 가지이고, 나머지는 이를 받치는 개념입니다.

- **[핵심 결정 ①] 조건을 불변 객체로 두고 통째로 교체**: `Project`와 `ProjectQuery`는 생성 후 바뀌지 않습니다. 조건 변경은 "새 `ProjectQuery`를 만든 뒤 교체"입니다. 새 조건이 규칙을 어기면 생성 단계에서 예외가 나므로, 교체가 일어나지 않고 이전 조건이 자동으로 유지됩니다. 상태를 고치다가 중간에 실패해 반쯤 바뀐 상태가 생기지 않습니다.
- **[핵심 결정 ②] 화면과 규칙 분리 (구독/알림)**: 도메인 객체(`js/domain`)는 DOM을 전혀 참조하지 않습니다. 화면은 `subscribe`로 변경을 받습니다. 덕분에 규칙을 브라우저 없이 Node에서 테스트할 수 있고, 화면을 바꿔도 규칙 코드는 그대로입니다.
- **캡슐화**: `#` private 필드와 getter만 공개합니다. `tags`는 복사본을 돌려주므로 화면 코드가 `push`해도 원본은 그대로입니다(A4).
- **정보를 가진 객체가 판단**: 검색 일치 여부는 제목·설명·태그를 가진 `Project`가, 기간 표기와 정렬 기준은 연도를 가진 `Activity`가 판단합니다. 그래서 `ProjectQuery`는 필드 이름을 몰라도 됩니다.
- **예외 종류 구분**: 규칙 위반은 `ValidationError`, 프로그램 버그는 일반 예외로 나눴습니다. `fromData`와 `ProjectBrowser`는 규칙 위반만 "거부"로 처리하고, 버그는 숨기지 않고 그대로 던집니다.
- **상속을 쓰지 않은 이유**: `Project`와 `Activity`는 검증 대상과 동작(검색 판단 / 기간 표기)이 달라서 공통 부모로 묶을 코드가 거의 없습니다. 억지로 `ContentItem` 부모를 만들면 의미 없는 계층만 생깁니다. 대신 각자 규칙을 갖고, 공통인 "규칙 위반 알림"만 `ValidationError`(Error 상속) 하나로 통일했습니다.

## 5. 확인 사례

**자동 테스트** (`node --test`, 19개 모두 통과): [`tests/project.test.js`](tests/project.test.js), [`tests/browser.test.js`](tests/browser.test.js)

| ID | 구분 | 입력·요청 | 예상 결과 | 실제 |
|---|---|---|---|---|
| C2 | 정상 | 카테고리 `data` 선택 | energy-infra-leadlag 1개 | 통과 |
| C3 | 정상 | 태그 Python → 카테고리 Etc → Python 다시 클릭 | 4개 → 교집합 3개 → 태그 해제, Etc 3개 | 통과 |
| C5 | 경계 | 검색어 `kubernetes` | 빈 결과, 카탈로그는 7개 유지 | 통과 |
| C6 | 상태 유지 | 카테고리·검색·정렬·태그 변경 후 `reset()` | 원래 7개, 원래 순서 | 통과 |
| C7 | 상태 유지 | 이름순·최신순·오래된순 정렬 | 결과 순서만 바뀌고 `catalog.all()` 순서는 그대로 | 통과 |
| C8 | 잘못된 요청 | 정렬 `random`, 카테고리 `design`, 태그 `Rust`, 41자 검색어 | 4건 모두 `{ ok: false }`, 조건 객체와 결과 그대로 | 통과 |
| C9 | 협력 | 유효 변경 → 무효 변경 → 초기화 | 알림 2번(무효 요청은 알림 없음) | 통과 |
| A2·B1·D1 | 예외 | 빈 제목, 종료 2025 < 시작 2026, 중복 id | 등록 거부, 나머지 항목은 정상 등록 | 통과 |
| D2 | 확장 | 데이터에 새 프로젝트 1개 추가 | 태그 목록·최신순 1위·태그 필터·검색에 바로 포함 | 통과 |

**브라우저 수동 확인** (`python -m http.server` → Projects 섹션)

| 절차 | 예상 결과 | 실제 |
|---|---|---|
| 카드의 `Python` 태그 클릭 | "7개 중 4개", `#Python ✕` 표시, 해당 카드 4장 | 일치 |
| 이어서 `Etc` 클릭 | 3개 (talk-flow-parser, hufs-worldcup-2026, data-structure-with-python) | 일치 |
| 검색창에 `kubernetes` | "7개 중 0개", "조건에 맞는 프로젝트가 없습니다" + 초기화 버튼 | 일치 |
| 검색어를 41자 이상 입력 | 빨간 안내 "검색어는 40자 이하로…", 목록은 직전 결과 유지 | 일치 |
| "조건 초기화" 클릭 | 전체 7개, 원래 순서, 검색창 비움 | 일치 |
| 정렬 "최신순" | energy-infra-leadlag(2026-09)가 첫 번째, 콘솔 `portfolio.catalog.all()` 순서는 원래대로 | 일치 |

**리팩터링 전후 유지된 동작**: 프로젝트 7개의 제목·설명·기술 태그·링크, 카테고리 필터 4개(전체/Backend/Data·Quant/Etc)의 결과, 활동 3개와 순서, 테마 전환과 저장, 스크롤 등장 효과(섹션 단위). 바뀐 점: 카드 위에 연도 표시, 기술 태그가 클릭 가능한 버튼이 됨, 진행 중인 활동은 "2026 ~ 현재"로 표기.

## 6. 이점·비용·한계

- **이점**: 프로젝트 추가가 데이터 한 곳 수정으로 끝나고, 잘못된 데이터가 화면에 조용히 섞이지 않습니다. 조건이 하나의 불변 객체라서 "거부 시 상태 유지"와 "초기화 시 원상복구"가 구조적으로 보장됩니다. 규칙을 화면 없이 테스트할 수 있습니다.
- **비용**: 스크립트가 1개(`main.js` 36줄)에서 모듈 14개로 늘었습니다. ES 모듈이라 `file://`로는 열리지 않고 로컬 서버가 필요합니다. 조건이 바뀔 때마다 목록 전체를 다시 그립니다(7개라 문제없지만 수백 개면 비교 후 갱신이 필요).
- **한계**: JavaScript가 꺼져 있으면 프로젝트 목록이 보이지 않습니다(이전에는 HTML에 있었으므로 보였음). 화면(View) 객체는 자동 테스트가 없어 수동 절차로만 확인했습니다. 검색은 단순 포함 검사라 오타는 찾지 못합니다.
- **다른 방법과 비교**: Python으로 HTML을 미리 생성하는 방식이면 JavaScript 없이도 보이지만, 검색·필터 같은 상호작용은 어차피 브라우저 코드가 필요합니다. 한 언어로 데이터·규칙·상호작용을 모두 처리하기 위해 JavaScript 방식을 선택했습니다.

## 출처

- 페이지 디자인과 테마·스크롤 코드: 1차 과제 본인 작성분(`v1-before`)
- 폰트: [Pretendard](https://github.com/orioncactus/pretendard) (SIL OFL), jsDelivr CDN
- 테스트: Node.js 내장 `node:test`, `node:assert` (외부 패키지 없음)
