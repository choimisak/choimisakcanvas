# 쬐mi석 canvas

브라우저에서 바로 사용하는 한국어 캔버스 에디터입니다. 빌드 도구나 서버 없이 GitHub Pages에서 정적 사이트로 배포할 수 있습니다.

## 실행

`index.html`을 브라우저에서 열거나 GitHub Pages에서 저장소의 `main` 브랜치와 root 폴더를 배포 대상으로 설정하세요.

## 기능

- 도형과 텍스트 추가, 선택, 이동, 색상·투명도·테두리·그림자 조정
- 배경 색상과 그라데이션, 템플릿, 페이지 추가·복제·순서 변경·삭제
- 프로젝트 JSON 저장 및 열기, PNG 내보내기
- 이미지 업로드와 페이지 발표 대본 음성 읽기
- Supabase Google 로그인, 사용자별 클라우드 프로젝트 저장 및 열기

## Supabase 설정

`supabase/schema.sql`을 Supabase SQL Editor에서 실행하고, Authentication → Providers에서 Google을 활성화하세요. Google Cloud OAuth 클라이언트의 승인된 리디렉션 URI에 `https://xruvoyxfagsqimadqxlv.supabase.co/auth/v1/callback`을 등록하고 클라이언트 ID/시크릿을 Supabase의 Google Provider 설정에 입력하세요. Supabase Authentication의 URL Configuration에 GitHub Pages 배포 주소를 Site URL 및 Redirect URL로 등록해야 합니다.

브라우저에는 publishable/anon 키만 포함하세요. `service_role` 키는 절대로 클라이언트에 넣지 마세요. 프로젝트 URL과 publishable 키는 `app.js`에 설정되어 있습니다.
