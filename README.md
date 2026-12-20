<p align="center">
  <img src="docs/moru.svg" width="100%" alt="moru · 중부대학교 공지 챗봇">
</p>

<h1 align="center">모루에 물어보면 무엇이 나올까?</h1>

<p align="center">
  중부대학교 공지 챗봇 <strong>모루</strong>를 소개하는 페이지입니다.<br>
  기숙사 신청을 예로 들어 답변과 근거를 확인하는 과정을 보여 줍니다.
</p>

<p align="center">
  <a href="https://moru-onboarding.vercel.app/"><strong>소개 페이지 열기</strong></a> ·
  <a href="https://moru-jbu.azurewebsites.net/">챗봇 열기</a> ·
  <a href="https://github.com/J4EH00N/moru-jbu">챗봇 코드</a> ·
  <a href="#로컬에서-실행하기">실행 방법</a>
</p>

---

## 기숙사 신청 예시

1. **신청 기간**을 열면 신입생, 재학생, 복학생의 신청 시작일을 비교할 수 있어요.
2. **관련 공지**에서 제목을 누르면 학교 홈페이지에 올라온 원문이 열려요.
3. **담당 부서**에서 학생생활관 번호를 복사하거나 휴대폰으로 전화할 수 있어요.

## 만든 팀

<p align="center">
  중부대학교 교내 해커톤 · <strong>이 마을에서는 모두가 해커톤을 함</strong><br><br>
  <a href="https://github.com/J4EH00N"><img src="https://github.com/J4EH00N.png?size=160" width="72" height="72" alt="J4EH00N"><br>심재훈</a>
</p>

---

## 로컬에서 실행하기

Node.js 24에서 확인했습니다.

```sh
npm ci
npm run dev
```

화면을 수정할 때는 `index.html`, `src/intro.css`, `src/intro.js`를 사용합니다. 채팅 기능은 [모루 챗봇 저장소](https://github.com/J4EH00N/moru-jbu)에서 관리합니다.

## 챗봇 연결과 배포

‘챗봇 열기’는 개발 서버에서 `http://127.0.0.1:4192/`, 운영 빌드에서 [모루 챗봇](https://moru-jbu.azurewebsites.net/)으로 연결됩니다. 다른 주소를 쓰려면 빌드 전에 `VITE_CHAT_URL`을 설정하세요. 운영 빌드는 로컬 주소나 HTTPS가 아닌 주소를 무시합니다.

`npm run build`를 실행한 뒤 `dist/`를 정적 사이트로 배포합니다. 기존 링크를 위해 `/intro.html`에서도 첫 화면을 열 수 있습니다.

## 화면 테스트

처음 한 번은 `npx playwright install chromium`으로 테스트용 브라우저를 설치합니다.

```sh
npm run build
npm test
```

데스크톱과 모바일에서 로고 전환, 메뉴, 스크롤 애니메이션, 질문 예시, 푸터 링크를 확인합니다. 글꼴은 [Pretendard](public/pretendard-license.txt)를 사용합니다.
