# 코드 구조

[README](../README.md)로 돌아가기

## 폴더별 책임

| 위치 | 책임 |
| --- | --- |
| `src/App.tsx` | 라우팅, 인증 상태 연결, 목록 필터·정렬 선택 상태 유지 |
| `src/pages/` | 화면 구성과 화면별 사용자 흐름 |
| `src/containers/board/` | 게시판 조회 상태와 화면 연결, 변경 API 호출 후 데이터 갱신 |
| `src/components/auth/` | 접근 제어, 인증 대기·오류 화면, 회원가입 입력 UI |
| `src/components/board/` | 목록·폼·댓글·로딩·오류 표시 |
| `src/components/layout/` | 상단바·하단바와 공통 레이아웃 |
| `src/components/common/` | 전역 토스트와 공통 안내 |
| `src/hooks/` | 인증·조회·폼·사용자 액션의 상태와 비동기 처리 |
| `src/services/` | Supabase API 요청과 응답·오류 처리 |
| `src/lib/` | Supabase 클라이언트 구성 |
| `src/types/` | 회원·게시판·도장 데이터 타입 |
| `src/utils/` | 검증, 날짜·전화번호 표시, 페이지·댓글 트리 데이터 처리 |
| `supabase/migrations/` | DB 구조, 접근 권한, 트리거·함수 |
| `supabase/seeds/` | 선택 실행하는 샘플 데이터 |
| `tests/` | Node 테스트와 로컬 PostgreSQL 검증 |

모든 화면이 순수 UI로 분리된 상태는 아닙니다.
로그인·비밀번호·회원정보 수정 등의 페이지에는 폼 상태나 제출 처리가 함께 남아 있습니다.
파일 수를 늘리기보다 변경 이유와 복잡도를 기준으로 필요한 부분을 분리합니다.

## 주요 흐름

### 인증과 회원정보

- `useAuth`가 인증 이벤트를 구독하고 현재 회원을 복원합니다.
- `services/auth`는 로그인·가입·로그아웃·비밀번호 요청을 담당합니다.
- `services/profile`은 공개 프로필·본인 개인정보 조회와 수정 API를 담당합니다.
- `AuthRouteBoundary`는 인증 대기·오류 상태, `RequireAuth`는 로그인 필수 화면, `GuestOnlyRoute`는 비회원용 화면 접근을 제어합니다.
- 회원가입은 `SignupPage`가 화면을 조합하고 `useSignupForm`이 입력·검증·제출·결과 상태를 관리합니다.
- 비밀번호 재설정은 `ResetPasswordPage`가 입력·완료·링크 오류 화면을 선택하고, `ResetPasswordForm`이 입력 UI와 표시 토글, `useResetPasswordForm`이 검증·변경 요청·로그아웃 재시도를 담당합니다.

### 게시판

- 목록은 `BoardListContainer → useBoardPosts → services/board`로 조회하고 `BoardPage`와 `PostList`로 표시합니다.
- 검색은 `SearchPage`가 조건을 관리하고 같은 목록 조회 훅을 사용합니다.
- 상세는 `PostDetailContainer → usePostDetail → services/board`로 조회합니다. 댓글·공감 변경 응답은 컨테이너에서 상세 상태에 반영합니다.
- `PostDetailPage`는 본문과 하위 영역을 조합하고, `usePostDetailActions`는 공감·삭제 요청의 진행·오류와 로그인/삭제 후 이동을 처리합니다. 관리 메뉴는 `PostActionsMenu`, 인증 상태별 댓글 작성과 목록은 `PostComments`로 구분합니다.
- 작성·수정 컨테이너가 API와 `PostEditorPage`를 연결하고, 입력 UI는 `PostForm`을 사용합니다.
- `usePostLikes`는 로그인한 사용자의 공감 상태 조회와 재시도를 담당합니다.
- `CommentItem`은 댓글을 표시하고, 관리 메뉴와 수정 폼을 조합합니다. `useCommentItem`은 수정·삭제 요청과 메뉴·답글 전환을 담당합니다.
- 댓글·답글 등록은 `CommentForm`을 공유하며, 트리 정렬과 하위 답글 제거는 `utils/commentThreads`에서 처리합니다.

공개 조회와 로그인 세션을 사용하는 클라이언트를 구분하여 공개 게시판이 세션 복원을 기다리지 않도록 합니다.
구체적인 접근·오류 정책은 [동작 정책](behavior.md)을 참고합니다.

## 화면 경로

| 경로 | 화면 |
| --- | --- |
| `/` | 공개 게시판 목록 |
| `/search` | 게시글 검색 |
| `/posts/:postId` | 게시글 상세와 댓글 |
| `/posts/new` | 게시글 작성 |
| `/posts/:postId/edit` | 본인 게시글 수정 |
| `/login` | 로그인 |
| `/signup` | 회원가입과 이메일 인증 안내 |
| `/auth/callback` | 이메일 인증 복귀 |
| `/forgot-password` | 비밀번호 재설정 메일 요청 |
| `/reset-password` | 메일 링크 인증 후 새 비밀번호 설정 |
| `/me` | 내정보 |
| `/me/edit` | 회원정보 수정 |
| `/dojang` | 탐색 자리 화면 |
| `/home` | MY 태권도 안내 화면 |
| `/chats` | 채팅 자리 화면 |

도장 인증과 탐색·MY 태권도·채팅의 실제 서비스 기능은 아직 연결되지 않았습니다.
