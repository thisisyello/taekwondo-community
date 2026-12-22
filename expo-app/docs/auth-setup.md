# Expo 인증 설정

기존 Supabase 프로젝트와 회원 테이블을 사용합니다. 추가 SQL은 필요하지 않습니다.
가입 요청에는 이름·생년월일·휴대전화·닉네임을 메타데이터로 보내며,
기존 가입 트리거가 `profiles`와 `account_details`를 생성합니다.

## 이메일 인증 복귀 주소

Supabase Authentication의 URL Configuration에서 기존 Redirect URLs를 유지하고
Expo 실행 환경에 맞는 주소를 추가합니다.

| 환경 | 가입 인증 | 비밀번호 재설정 |
| --- | --- | --- |
| 로컬 웹 | `http://localhost:8081/auth/callback` | `http://localhost:8081/reset-password` |
| 개발/배포 앱 | `expoapp://auth/callback` | `expoapp://reset-password` |
| Expo Go 로컬 개발 | `exp://개발서버주소:8081/--/auth/callback` | `exp://개발서버주소:8081/--/reset-password` |

앱의 현재 scheme은 `app.json`의 `expoapp`입니다. 바꾸면 허용 URL도 함께 갱신합니다.
웹의 호스트·포트가 달라지거나 웹을 배포하면 실제 주소를 추가합니다.
Expo Go의 주소는 실행 환경에 따라 달라지므로 발송 요청의 `redirect_to`와 일치하는 주소를 등록합니다.
안정적인 앱 복귀 검증은 자체 개발 빌드에서 진행하는 것을 권장합니다.

실제 요청에서는 `expo-linking`의 `createURL('auth/callback')`로 환경별 주소를 생성합니다.
현재는 Supabase의 implicit 이메일 인증 흐름을 사용합니다.
SDK의 자동 URL 처리는 끄고, 콜백 화면이 토큰을 받아 `setSession`으로 세션을 설정한 뒤 홈으로 이동합니다.
잘못된 링크·만료된 세션·다른 인증 유형은 오류 화면으로 안내합니다.
토큰이나 전체 인증 URL을 로그에 남기거나 문서에 저장하지 않습니다.

## 가입 결과

- 이메일 인증이 필요하면 이메일 안내 화면을 표시하고 입력한 비밀번호 두 개를 비웁니다.
- 서버가 세션을 반환하면 인증 상태를 통해 홈으로 이동합니다.
- 오류가 나면 입력을 유지하고 다시 시도할 수 있습니다. 빠른 연속 제출은 한 번만 처리합니다.
- 인증 안내 화면만으로 실제 메일 도착이 보장되는 것은 아닙니다. 발송 실패 시 Auth 로그와 SMTP 설정·발송 제한을 확인합니다.

## 비밀번호 재설정

1. `/forgot-password`에서 이메일을 입력하면 `resetPasswordForEmail`을 호출합니다. 복귀 주소는 `createURL('reset-password')`로 생성합니다.
2. 요청 성공 시 로그인 화면으로 돌아가 메일 발송 안내를 표시합니다. 가입되지 않은 주소에도 같은 안내를 사용하며, 발송 제한이나 서버 오류는 별도로 표시합니다. 실제 도착 여부는 수신함과 Auth 로그에서 확인합니다.
3. 메일 링크의 `type=recovery`와 토큰을 확인하고 `setSession`으로 복구 세션을 설정한 뒤 URL의 인증 정보를 제거합니다. 잘못되거나 만료된 링크는 메일 재요청을 안내합니다.
4. 비밀번호와 확인 입력이 유효하고 복구 사용자와 현재 인증 사용자가 일치할 때 `updateUser`로 변경합니다. 일반 로그인만 한 상태에서 재설정 주소를 직접 열면 입력 폼을 표시하지 않습니다.
5. 변경 성공 시 입력한 비밀번호를 지우고 현재 기기 세션을 로그아웃한 뒤 로그인 화면으로 이동합니다. 로그아웃만 실패하면 비밀번호를 재변경하지 않고 로그아웃을 다시 시도합니다.

새로고침 시 복구 화면을 유지하기 위해 웹은 현재 탭의 `sessionStorage`, 앱은 `AsyncStorage`에 복구 사용자 ID만 기록합니다.
이 표시는 화면 흐름을 위한 것이며 서버 권한을 대신하지 않습니다. 실제 변경은 Supabase 인증으로 검증합니다.
로그아웃하거나 다른 로그인 세션으로 바뀌면 복구 표시를 제거합니다.

위 표의 재설정 URL을 Supabase 허용 목록에 추가한 뒤 실제 메일과 기기 딥링크를 확인해야 합니다.
기본 재설정 메일의 인증 링크(`ConfirmationURL`)를 유지하고, 메일 템플릿을 바꿀 때도 검증 링크를 생략하지 않습니다.

공식 문서: [Supabase 가입](https://supabase.com/docs/reference/javascript/auth-signup),
[비밀번호 재설정 메일](https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail),
[사용자 비밀번호 변경](https://supabase.com/docs/reference/javascript/auth-updateuser),
[모바일 딥링크](https://supabase.com/docs/guides/auth/native-mobile-deep-linking),
[Expo Linking](https://docs.expo.dev/versions/v58.0.0/sdk/linking/).
