# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

회원가입·이메일 인증 연결 설정은 [인증 설정 안내](docs/auth-setup.md)를 참고하세요.

## 메인 화면 이전 상태

`/`는 비로그인 사용자도 볼 수 있는 소통 게시판입니다. 기존 Supabase의 `posts`·작성자·댓글 수와 `get_post_like_states` 공감 수 조회를 사용합니다. 필터·정렬을 서버에 적용하고 처음 5개와 이후 5개씩 조회하며, 로딩 스켈레톤·오류 재시도·빈 목록을 표시합니다. 조회는 인증 초기화를 기다리지 않습니다.
`src/data/sample-posts.ts`는 테스트용으로만 남아 있으며 실제 목록에서는 사용하지 않습니다. 새 SQL은 필요하지 않지만 기존 웹의 테이블·공감 RPC·`comment_count(posts)` 정렬 함수가 같은 프로젝트에 적용되어 있어야 합니다.
목록에서 `/posts/[id]` 상세 화면으로 이동해 전체 제목·본문·작성자·날짜·조회수·공감 수를 조회할 수 있습니다. 상세는 별도 스택 화면이며 뒤로가면 기존 목록으로 복귀합니다. 직접 진입 시 목록 복귀 경로와 로딩·오류 재시도·없는 글 안내를 제공합니다.
상세 조회 성공 후 `increment_post_view_count`를 한 번 호출하고 반환된 조회수를 상세와 기존 목록에 반영합니다. 같은 상세 화면의 재렌더·조회 재시도는 중복 집계하지 않으며, 목록으로 돌아온 뒤 다시 진입하면 새 방문으로 집계합니다. 증가 실패 시 글과 기존 조회수를 유지하고 자동 재전송하지 않습니다. 이는 클라이언트의 중복 호출 방지이며 서버 측 사용자별 중복 방지나 네트워크 상황까지 포함한 정확히 한 번 집계를 보장하지는 않습니다.
회원의 공감 여부는 인증 세션으로 `get_post_like_states`를 조회합니다. 상세의 공감 버튼은 `set_post_like`에 원하는 상태를 보내며 서버가 반환한 수와 공감 여부를 목록·상세에 함께 반영합니다. 연속 클릭을 막고 조회·저장 실패 시 재확인을 제공합니다. 로그아웃·계정 전환 시 개인별 상태와 이전 요청을 무효화하며, 늦은 조회 결과가 저장 결과를 덮어쓰지 않도록 합니다. 계정당 중복 방지는 기존 `post_likes` 기본 키와 RPC가 담당합니다.
비회원은 공감을 누르면 상세 안의 로그인 안내를 볼 수 있고, 로그인 후 해당 게시글로 복귀합니다. 로그인만으로 자동 공감하지 않습니다.
댓글은 공개 조회·회원 작성·중첩 답글·본인 수정·삭제를 지원합니다. 100개 단위로 현재 글의 댓글을 모두 읽고 `FlatList`로 화면 근처 항목만 렌더링합니다. 깊은 답글은 평탄화해 들여쓰기를 제한하고, 가상화로 행이 사라져도 입력 중인 답글·수정 초안은 유지합니다. 수정·삭제 권한은 UI와 기존 RLS에서 확인하며, 상위 댓글 삭제는 `comments_parent_same_post_fkey`의 `ON DELETE CASCADE`로 하위 답글도 제거합니다. 기존 `202611180001_comment_threads.sql` 적용 상태라면 새 SQL은 필요 없습니다.
댓글 쓰기 요청은 자동 재전송하지 않고 실패 시 입력을 유지합니다. 성공 응답을 받은 뒤 새로고침만 실패하면 성공한 쓰기를 반복하지 않으며, 기존 댓글과 별도의 재조회 안내를 유지합니다. 작성·삭제 후 목록 댓글 수도 동기화하고, 댓글 변경으로 조회수를 다시 올리지 않습니다. 로그인 후 원래 글로 돌아오며 다른 계정으로 바뀌면 입력 폼을 새로 만듭니다.
게시글은 회원 작성과 본인 수정·삭제를 지원합니다. 제목 200자·본문 20,000자 검증, 작성 중 이탈 확인, 실패 시 입력 유지와 중복 제출 방지를 제공합니다. 수정·삭제는 작성자 조건과 기존 RLS로 제한하며, 게시글 삭제 시 댓글·공감은 기존 외래 키의 CASCADE로 함께 삭제됩니다. 저장·삭제 후 필터·정렬을 유지한 채 목록 첫 페이지를 다시 조회하고, 수정 후 상세 재조회로 조회수를 다시 올리지 않습니다. 기존 게시판 SQL이 적용되어 있다면 추가 SQL은 필요 없습니다.
상단 검색 아이콘에서 `/search`로 이동합니다. 비로그인 검색, 전체·제목·내용·작성자 조건, 서버 정렬과 5개씩 추가 조회를 지원합니다. 검색 전에는 요청하지 않고, 입력 중인 검색어와 제출한 검색어를 구분합니다. 최근 검색어는 기존 웹과 같이 현재 검색 화면에서만 최대 5개를 유지하며 앱 재시작 후에는 보관하지 않습니다. 기존 `202611200001_board_search.sql`이 적용된 DB를 사용하므로 추가 SQL은 필요 없습니다.
탐색·MY 태권도·채팅 연결은 다음 단계입니다. 내정보는 기존 로그인·로그아웃을 이용하는 임시 메뉴입니다.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **example** directory and create a blank **src/app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
