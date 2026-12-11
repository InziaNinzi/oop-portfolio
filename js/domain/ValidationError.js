// 도메인 규칙을 어긴 요청을 나타내는 예외.
// 프로그램 버그(TypeError 등)와 구분해서, 호출한 쪽이 "거부된 요청"만 골라 처리할 수 있게 한다.
export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}
