// 프로젝트 콘텐츠. 새 프로젝트는 이 배열에 객체 하나를 추가하면 끝난다.
// 필수: id(영문 소문자·숫자·-), title, category(backend | data | etc), startedAt(YYYY-MM)
// 선택: label(카드 위 작은 글씨), summary, tags, link(https://)
// 규칙을 어긴 항목은 화면에 나오지 않고 콘솔에 거부 이유가 찍힌다.
//
// 배열 순서 = "추천순" 기본 정렬.
// startedAt: 공개 저장소는 GitHub 저장소 생성 월 기준.
export const projectData = [
  {
    id: "rental-api",
    title: "Rental API",
    category: "backend",
    label: "Backend",
    startedAt: "2026-01", // TODO: 실제 시작 월 확인
    summary:
      "대학 스노보드 연합의 시즌 장비 렌탈 관리 백엔드. 학교·품목·회원 단위의 대여/반납 흐름과 역할별 PIN 인증, 로그인 잠금 정책을 구현했습니다. 키 없이 로컬에서 돌아가는 메모리 저장소 모드를 만들어 프론트 개발자의 진입 장벽을 낮췄습니다.",
    tags: ["Cloudflare Workers", "Hono", "Zod", "Supabase", "Vitest", "OpenAPI 3.1"],
  },
  {
    id: "learninglm",
    title: "LearningLM",
    category: "backend",
    label: "Backend · UMC",
    startedAt: "2026-03", // TODO: 실제 시작 월 확인
    summary:
      "UMC 프로젝트 LearningLM의 백엔드. 도메인 기반 패키지 구조(auth, flow, storage, library 등)와 공통 응답 포맷·전역 예외 처리·Security/CORS/Swagger 설정을 잡았습니다.",
    tags: ["Java 17", "Spring Boot", "Gradle", "Swagger"],
  },
  {
    id: "energy-infra-leadlag",
    title: "energy-infra-leadlag",
    category: "data",
    label: "Quant Research · GVIF",
    startedAt: "2026-09",
    summary:
      "원자재(구리·천연가스) → 유틸리티 발주(XLU) → 전력기기 제조(HD현대일렉트릭, 효성중공업 등)로 이어지는 밸류체인의 시차 구조를 통계적으로 검정하고, 선행 지표 신호로 타겟 자산을 거래하는 리서치입니다.",
    tags: ["Python", "pandas", "yfinance", "Lead-lag 검정"],
  },
  {
    id: "airo-pass",
    title: "AiRo-Pass",
    category: "backend",
    label: "Service",
    startedAt: "2026-08",
    summary:
      "보드 동아리의 비품을 한곳에서 대여·관리하는 통합 대여관리 시스템. 수기 장부로 관리되던 대여 현황을 서비스로 옮기는 것이 목표입니다.",
    tags: ["대여관리", "동아리 운영"],
    link: "https://github.com/InziaNinzi/AiRo-Pass",
  },
  {
    id: "talk-flow-parser",
    title: "talk-flow-parser",
    category: "etc",
    label: "Automation",
    startedAt: "2026-05",
    summary:
      "카카오톡 대화 내보내기 데이터를 파싱해 인수인계 문서용 구조화된 Markdown으로 변환하는 자동화 도구입니다.",
    tags: ["Python", "Parsing", "Markdown"],
    link: "https://github.com/InziaNinzi/talk-flow-parser",
  },
  {
    id: "hufs-worldcup-2026",
    title: "hufs-worldcup-2026",
    category: "etc",
    label: "Game",
    startedAt: "2026-05",
    summary:
      "2026 북중미 월드컵 테마의 1:1 헤드사커 게임. 경기장 배경·국가 선택, 점프/이동 물리와 득점 판정을 구현했습니다.",
    tags: ["Python", "Pygame"],
    link: "https://github.com/InziaNinzi/hufs-worldcup-2026",
  },
  {
    id: "data-structure-with-python",
    title: "data-structure-with-python",
    category: "etc",
    label: "Study",
    startedAt: "2026-04",
    summary: "\"자료구조 - Data Structures with Python\" 강의 내용을 정리한 학습 저장소입니다.",
    tags: ["Python", "Data Structures"],
    link: "https://github.com/InziaNinzi/data-structure-with-python",
  },
];
