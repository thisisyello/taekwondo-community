# Expo 인증 설정

기존 Supabase 프로젝트와 회원 테이블을 사용합니다. 추가 SQL은 필요하지 않습니다.
가입 요청에는 이름·생년월일·휴대전화·닉네임을 메타데이터로 보내며,
기존 가입 트리거가 `profiles`와 `account_details`를 생성합니다.

## 이메일 인증 복귀 주소

Supabase Authentication의 URL Configuration에서 기존 Redirect URLs를 유지하고
Expo 실행 환경에 맞는 주소를 추가합니다.

| 환경 | Redirect URL |
| --- | --- |
| 로컬 웹 | `http://localhost:8081/auth/callback` |
| 개발/배포 앱 | `expoapp://auth/callback` |
| Expo Go 로컬 개발 | `exp://개발서버주소:8081/--/auth/callback` |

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
- 비밀번호 재설정은 `/forgot-password`의 이메일 입력 화면과 `/reset-password`의 새 비밀번호 입력 화면만 준비되어 있습니다. 메일 발송·복구 인증·변경 API는 아직 연결하지 않았으며 두 실행 버튼은 비활성 상태입니다.

공식 문서: [Supabase 가입](https://supabase.com/docs/reference/javascript/auth-signup),
[모바일 딥링크](https://supabase.com/docs/guides/auth/native-mobile-deep-linking),
[Expo Linking](https://docs.expo.dev/versions/v58.0.0/sdk/linking/).
