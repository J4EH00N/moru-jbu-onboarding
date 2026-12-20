# moru | 서비스 소개 페이지

[소개 페이지 열기](https://moru-onboarding.vercel.app/) · [챗봇 열기](https://moru-jbu.azurewebsites.net/)

중부대학교 고양창의캠퍼스 학생에게 공지 챗봇 모루를 소개하는 페이지입니다. 기숙사 신청을 예로 들어 신청 기간, 공지 원문, 담당 부서 연락처를 찾는 과정을 보여 줍니다.

## 로컬에서 실행하기

Node.js 24에서 확인했습니다.

```sh
npm ci
npm run dev
```

화면을 수정할 때는 `index.html`, `src/intro.css`, `src/intro.js`를 사용합니다. 채팅 기능은 [모루 챗봇 저장소](https://github.com/J4EH00N/moru-jbu)에서 관리합니다.

## 챗봇 연결과 배포

‘챗봇 열기’ 버튼의 로컬 개발 주소는 `http://127.0.0.1:4192/`입니다. 배포 주소가 없으면 빌드한 페이지에서는 ‘예시 보기’로 연결됩니다. 빌드 환경의 `VITE_CHAT_URL`에 학생들이 접속할 수 있는 챗봇 주소를 지정하세요. 로컬에서 주소를 바꾸려면 `.env.local`에 같은 변수를 설정하고 개발 서버를 다시 시작하세요.

`npm run build`를 실행한 뒤 `dist/`를 정적 사이트로 배포합니다. 기존 링크를 위해 `/intro.html`에서도 첫 화면을 열 수 있습니다.

## 화면 테스트

처음 한 번은 `npx playwright install chromium`으로 테스트용 브라우저를 설치합니다.

```sh
npm run build
npm test
```

데스크톱과 모바일에서 로고 전환, 메뉴, 스크롤 애니메이션, 질문 예시, 푸터 링크를 확인합니다. 글꼴은 [Pretendard](public/pretendard-license.txt)를 사용합니다.
