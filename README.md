# gudwls의 프론트엔드 포트폴리오

자기소개와 학습 중인 기술을 소개하고 [gudwls3805-dev](https://github.com/gudwls3805-dev)의 공개 저장소를 보여 주는 반응형 웹사이트입니다. HTML5, CSS3, JavaScript(ES6+), 직접 그린 SVG를 사용했습니다. 외부 라이브러리와 빌드 과정은 없습니다.

## 실행하기

1. ZIP을 풀고 index.html을 Chrome으로 엽니다. 프로젝트 목록은 인터넷 연결이 필요합니다.
2. 수정할 때는 VS Code에서 index.html이 있는 portfolio 폴더를 엽니다. 확장 탭에서 Live Server(Ritwick Dey)를 설치하고 index.html을 우클릭해 Open with Live Server를 선택합니다. 기본 포트는 5500입니다.
3. 이름과 소개 글은 index.html의 home, about 부분에서 수정합니다. 계정을 바꾸려면 js/main.js의 account와 index.html의 GitHub 링크를 함께 수정합니다.

## 구조와 동작

- index.html에서 header와 nav는 탐색, main 안의 section은 주제별 구획, article은 독립적으로 읽을 수 있는 카드, footer는 저작권과 GitHub 링크를 담당합니다.
- css/style.css에서 한 줄로 정렬할 메뉴는 Flexbox로, 행과 열에 따라 배치할 프로젝트는 Grid의 auto-fit과 minmax로 구현했습니다. 모바일을 기본으로 768px과 1024px에서 레이아웃을 조정합니다.
- js/main.js에서 querySelector로 요소를 찾고 addEventListener로 이벤트를 연결합니다. querySelectorAll로 가져온 여러 입력란에는 forEach로 각각 이벤트를 등록합니다.
- images에는 프로필과 배경 그림이, screenshots에는 실행 화면이 있습니다.

| 사용자 동작 | 상태 변화 | 화면에 반영되는 결과 |
| --- | --- | --- |
| 달 또는 해 버튼 클릭 | state.theme 변경과 localStorage 저장 | data-theme에 따라 CSS 색상이 바뀌고 새로고침해도 유지됩니다. 첫 방문에는 시스템 설정을 따릅니다. |
| 페이지 열기 또는 재시도 | state.status가 loading에서 success, empty, error 중 하나로 변경 | renderProjects가 카드, 빈 목록 안내 또는 재시도 버튼을 표시합니다. |
| 언어 버튼 클릭 | state.language 변경 | filter로 해당 언어만 고르고 map으로 카드를 만듭니다. 추가 API 호출은 없습니다. |
| 폼 입력과 제출 | state.errors에 필드별 오류 저장 | 필드 아래에 오류를 표시합니다. 제출 시 preventDefault로 페이지 이동을 막고 검사에 통과하면 성공 메시지를 표시합니다. 실제 메일은 보내지 않습니다. |

loadProjects에서 fetch와 await로 GitHub API 응답을 기다립니다. 최근 업데이트순으로 최대 100개를 요청합니다. 403 등 실패 응답은 response.ok로 확인하고 통신 오류와 함께 catch에서 처리합니다. repoCard는 구조분해 할당으로 필요한 속성을 꺼내고 템플릿 리터럴로 카드 HTML을 만듭니다.

스크롤이 60px 이상이면 헤더 배경을 바꾸고 300px 이상이면 맨 위로 버튼을 표시합니다. Intersection Observer의 threshold는 0.2로 설정해 요소가 20% 이상 보일 때 한 번 나타나는 효과를 줍니다. 동작 줄이기 설정에서는 애니메이션과 부드러운 스크롤을 끕니다.

## 링크

- [GitHub 저장소](https://github.com/gudwls3805-dev/portfolio)
- [GitHub Pages 포트폴리오](https://gudwls3805-dev.github.io/portfolio/)

## 실행 화면

### 데스크톱
![데스크톱 첫 화면](screenshots/desktop.png)

### 모바일
![모바일 첫 화면](screenshots/mobile.png)

### 다크 모드
![다크 모드 첫 화면](screenshots/dark.png)

