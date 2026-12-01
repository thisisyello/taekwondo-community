# Taekwondo Community

태권도 수련생, 보호자, 지도진이 소통하는 커뮤니티 서비스입니다.
실제 서비스 운영과 도장 기반 기능 확장을 목표로 개발하고 있으며, 현재 회원 인증과 공개 게시판을 Supabase에 연결했습니다.

## Tech Stack

React · TypeScript · Vite · Tailwind CSS · React Router · Supabase Auth / PostgreSQL

## 주요 기능

- 이메일/비밀번호 회원가입, 이메일 인증, 로그인/로그아웃, 비밀번호 재설정
- 내정보 조회와 이름·공용 닉네임·휴대전화 수정
- 공개 게시판 조회, 회원의 게시글·댓글 작성과 본인 작성물 수정·삭제
- 다단계 답글과 댓글 삭제 시 하위 답글 연쇄 삭제
- 게시판 필터, 제목·내용·작성자 검색, 최신순·오래된순·댓글 많은순 정렬
- 최초 5개 조회와 스크롤 추가 조회, 로딩 스켈레톤·오류·재시도 안내
- 게시글 조회수, 계정별 공감과 취소, 입력값 검증

## 로컬 실행

Node.js 24 이상을 권장합니다.

1. 의존성을 설치합니다.

   ```bash
   npm install
   ```

2. 루트의 `.env.local`에 [환경변수 예시](.env.example)를 참고하여 값을 설정합니다.

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```

   `.env.local`은 Git에서 제외됩니다. 관리자용 secret/service_role 키나 SMTP 비밀번호는 프론트엔드에 넣지 않습니다.

3. 새 Supabase 프로젝트라면 [설정 안내](docs/setup.md)에 따라 DB와 인증을 구성합니다.
4. 개발 서버를 실행하고 터미널에 표시된 주소로 접속합니다.

   ```bash
   npm run dev
   ```

## 개발 명령어

| 명령어 | 용도 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 타입 검사와 프로덕션 빌드 |
| `npm run lint` | 정적 검사 |
| `npm test` | 입력 검증·데이터 처리·로컬 DB 권한 테스트 |
| `npm run preview` | 빌드 결과 미리보기 |

## 상세 문서

- [환경과 Supabase 설정](docs/setup.md): SQL 적용 순서, 인증 URL, 메일, 샘플 데이터
- [코드 구조](docs/architecture.md): 폴더별 책임, 데이터 흐름, 화면 경로
- [동작 정책과 제약](docs/behavior.md): 인증, 검색·페이지네이션, 댓글·공감, 개인정보

## 미구현·미확정 영역

- 도장 인증과 도장 내부 기능
- 탐색·MY 태권도·채팅의 실제 서비스 기능
- 공지·상단 고정 정책
- 공감 변경의 실시간 반영
