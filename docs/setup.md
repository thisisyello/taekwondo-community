# 환경과 Supabase 설정

[README](../README.md)로 돌아가기

## 환경변수

루트의 `.env.local`에 [.env.example](../.env.example)의 두 변수를 설정합니다.
Vite 환경변수는 브라우저에 노출되므로 공개용 publishable 키만 사용합니다.
관리자용 secret/service_role 키와 SMTP 비밀번호는 넣지 않습니다.

개발 서버 실행 방법은 [README](../README.md#로컬-실행)를 참고합니다.
Supabase 프로젝트가 활성 상태여야 인증과 DB 요청을 처리할 수 있습니다.

## DB 적용 순서

새 프로젝트에서는 SQL Editor에서 아래 파일 전체를 순서대로 실행합니다.
이미 적용한 SQL은 다시 실행하지 말고 미적용 파일만 순서대로 적용합니다.
회원 테이블 생성 SQL은 기존 Auth 회원의 데이터를 자동으로 이전하지 않습니다.

| 순서 | SQL | 역할 |
| --- | --- | --- |
| 1 | [202610070001_member_profiles.sql](../supabase/migrations/202610070001_member_profiles.sql) | 공개 프로필·개인정보 테이블, 접근 권한, 가입 트리거 |
| 2 | [202610130001_board_posts_comments.sql](../supabase/migrations/202610130001_board_posts_comments.sql) | 게시글·댓글 테이블과 접근 권한 |
| 3 | [202610140001_post_view_count.sql](../supabase/migrations/202610140001_post_view_count.sql) | 공개 게시글 조회수 증가 함수 |
| 4 | [202610140002_post_likes.sql](../supabase/migrations/202610140002_post_likes.sql) | 공감 테이블과 조회·저장 함수 |
| 5 | [202611180001_comment_threads.sql](../supabase/migrations/202611180001_comment_threads.sql) | 답글 관계와 하위 답글 연쇄 삭제 |
| 6 | [202611200001_board_search.sql](../supabase/migrations/202611200001_board_search.sql) | 서버 게시판 필터와 검색 |
| 7 | [202611200002_board_sort.sql](../supabase/migrations/202611200002_board_sort.sql) | 댓글 수 기반 정렬 계산 필드 |
| 8 | [202611270001_member_profile_update.sql](../supabase/migrations/202611270001_member_profile_update.sql) | 본인 회원정보의 원자적 수정 함수 |

조회수 SQL은 기존 데이터를 초기화하지 않습니다. 답글 SQL 적용 시 기존 댓글은 최상위 댓글로 유지됩니다.
댓글 수 정렬은 실제 posts 컬럼이나 별도 카운터를 추가하지 않습니다.
5개 단위 페이지네이션은 기존 범위 조회를 사용하므로 추가 SQL이 필요하지 않습니다.

공감 SQL이 없으면 공감 정보를 함께 읽는 게시글 조회가 실패할 수 있습니다.
답글 SQL이 없으면 상세/댓글 조회, 검색 SQL이 없으면 게시판별 필터·검색,
정렬 SQL이 없으면 댓글 많은순, 회원정보 수정 SQL이 없으면 프로필 저장이 실패합니다.

## 인증 설정

1. Authentication에서 이메일/비밀번호 로그인을 활성화하고 이메일 인증을 유지합니다.
2. 최소 비밀번호 길이를 8자로 설정합니다.
3. URL Configuration의 Site URL을 실제 개발 서버 주소로 설정합니다.
4. Redirect URLs에 해당 주소의 `/auth/callback`과 `/reset-password`를 등록합니다.

개발 예시:

```text
Site URL: http://localhost:5173
Redirect URLs:
http://localhost:5173/auth/callback
http://localhost:5173/reset-password
```

포트·호스트가 바뀌거나 배포 주소가 추가되면 설정을 함께 갱신합니다.

## 인증 메일

일반 사용자에게 인증 메일을 보내려면 Custom SMTP를 설정합니다.
기본 메일 서비스의 대상·제한과 SMTP 설정은 [Supabase 공식 안내](https://supabase.com/docs/guides/auth/auth-smtp)를 확인합니다.

Gmail SMTP를 사용하는 경우 일반 계정 비밀번호가 아닌 앱 비밀번호를 사용합니다.
발신 계정에서 2단계 인증을 설정한 후 앱 비밀번호를 발급하고, Supabase SMTP 설정에만 저장합니다.
SMTP Username은 앱 비밀번호를 발급한 Gmail 전체 주소이며, 발신 주소도 같은 계정으로 설정합니다.
자세한 조건은 [Google 앱 비밀번호 안내](https://support.google.com/accounts/answer/185833?hl=ko)를 참고합니다.

메일은 회원가입 폼에 입력한 수신 주소로 발송됩니다.
메일이 오지 않으면 수신함·스팸함과 Supabase Auth 로그의 최신 `/signup` 오류를 확인합니다.
메일 발송 제한은 프로젝트 설정과 SMTP 제공자 제한을 함께 확인해야 합니다.
인증 화면 표시만으로 실제 메일 도착을 보장할 수는 없습니다.

## 샘플 데이터

선택 작업이며 마이그레이션과 별개입니다.

1. [board_sample_posts.sql](../supabase/seeds/board_sample_posts.sql)의 `seed_author_nickname`을 기존 회원 닉네임으로 바꿉니다.
2. SQL Editor에서 파일 전체를 실행합니다.

게시판별 2개씩 총 10개를 추가하며 제목에 `[샘플]`을 표시합니다.
고정 ID로 중복을 방지하므로 재실행해도 기존 샘플을 덮어쓰거나 중복 추가하지 않습니다.
기존 일반 게시글은 변경하지 않습니다.
`src/data/initialBoardData.ts`는 앱 화면이나 DB에 자동 반영되지 않습니다.
