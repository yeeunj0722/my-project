---
name: 토르공부법
version: 1
last_updated: 2026-12-30
lang: ko
theme: dark
colors:
  background: "#0F1629"
  card: "#18213A"
  muted: "#243050"
  border: "#33405F"
  input: "#7F88A3"
  foreground: "#F5F5F6"
  muted-foreground: "#B4B8C8"
  highlight: "#FFE83D"
  highlight-pressed: "#E6CF1F"
  highlight-foreground: "#17171A"
  destructive: "#FF8080"
  backdrop: "rgb(0 0 0 / 0.7)"
typography:
  display: { fontSize: 30px, lineHeight: 36px, fontWeight: 700 }
  heading: { fontSize: 24px, lineHeight: 32px, fontWeight: 700 }
  task-top: { fontSize: 20px, lineHeight: 28px, fontWeight: 700 }
  title: { fontSize: 18px, lineHeight: 28px, fontWeight: 700 }
  body-strong: { fontSize: 16px, lineHeight: 24px, fontWeight: 600 }
  body: { fontSize: 16px, lineHeight: 24px, fontWeight: 400 }
  caption: { fontSize: 14px, lineHeight: 20px, fontWeight: 400 }
  caption-strong: { fontSize: 14px, lineHeight: 20px, fontWeight: 600 }
spacing: { xs: 4px, sm: 8px, md: 12px, lg: 16px, xl: 24px, 2xl: 32px }
rounded: { sm: 4px, md: 6px, lg: 8px }
---

# 토르공부법 디자인

2026-12-30 · 기준 문서: [PRD](prd.md) · 화면: [화면기획서](screen-spec.md) · 순서: [개발 계획](development-plan.md)

색, 글자, 모양의 기준을 정하는 문서다. 화면의 배치와 동작은 화면기획서를, 기능은 PRD를 따른다. 세 문서가 부딪치면 PRD가 먼저다.

## 1. 방향

**새벽 밤하늘에 번개 하나.** 시험이 코앞인 사람이 화면을 열었을 때 무엇부터 볼지 바로 보여야 한다. 화면은 새벽 남색으로 가라앉히고, 먼저 봐야 할 것에만 번개 노랑을 쓴다.

| 원칙 | 뜻 |
| --- | --- |
| 노랑은 신호다 | 1순위 할 일과 주요 버튼에만 쓴다. 꾸미는 데 쓰지 않는다 |
| 조용한 바탕 | 나머지는 푸른 기가 도는 남색과 회색이다. 그림자 대신 면의 밝기와 1px 선으로 구분한다 |
| 바로 읽힌다 | 본문은 16px이고, 안내 문구도 14px보다 작게 쓰지 않는다 |
| 겁주지 않는다 | 밀린 일이나 남은 일수에 빨강을 쓰지 않는다. 빨강은 고칠 값이 있을 때만 쓴다 |

### 정한 것 (2026-12-30)

- 다크 테마 하나만 쓴다. 기기 설정이 라이트여도 같다.
- 바탕은 검정에 가까운 먹색 대신 새벽 밤하늘 같은 남색을 쓴다. 단색으로 두고 그라데이션이나 별은 넣지 않는다.
- 강조색은 번개 노랑을 유지한다.
- 색, 모서리, 카드, 버튼, 탭의 모양만 바꾼다. 화면 배치와 동작은 그대로 둔다.
- 안내 문구는 바꾸지 않는다.

### 참고한 디자인

라프텔의 디자인을 분석한 `참고디자인.md`에서 “어두운 바탕, 강조색 하나, 면의 밝기 차이로 구분, 작은 모서리”라는 방식만 가져왔다. 보라색, 푸밍 캐릭터, 포스터 카드 같은 라프텔 고유의 요소는 쓰지 않는다. 라프텔에는 키보드 포커스 표시가 없지만 우리는 반드시 둔다.

## 2. 색

이름은 `app/globals.css`의 변수와 같다. 부품에는 색 값을 직접 적지 않고 이 이름만 쓴다.

| 이름 | 값 | 쓰는 곳 |
| --- | --- | --- |
| `background` | `#0F1629` | 화면 바탕, 아래 탭, 입력칸 안쪽 |
| `card` | `#18213A` | 카드, 확인 창, 보조 버튼 |
| `muted` | `#243050` | 카드 안에서 한 단계 띄울 면. 1순위 할 일, 시험 띠, 눌렀을 때 |
| `border` | `#33405F` | 카드 테두리, 나누는 선, 점선 |
| `input` | `#7F88A3` | 입력칸, 고르지 않은 버튼, 빈 체크박스, 보조 버튼의 테두리 |
| `foreground` | `#F5F5F6` | 본문, 고른 값의 면, 포커스 표시 |
| `muted-foreground` | `#B4B8C8` | 보조 글자, 플랜 밖의 내용, 끝낸 일 |
| `highlight` | `#FFE83D` | 주요 버튼, 1순위 할 일의 띠 |
| `highlight-pressed` | `#E6CF1F` | 주요 버튼을 눌렀을 때 |
| `highlight-foreground` | `#17171A` | 노란 면 위의 글자와 아이콘 |
| `destructive` | `#FF8080` | 오류 문구, 오류가 있는 칸의 테두리 |
| `backdrop` | 검정 70% | 확인 창 뒤의 가림막 |

`highlight-pressed`와 `backdrop`은 새로 만드는 변수다. `input`은 지금 `border`와 같은 값이지만 따로 나눈다.

### 노랑을 쓰는 곳

PRD의 NF-3을 그대로 따른다. 아래 두 곳이 전부다.

1. **주요 버튼:** 플랜 짜기, 다시 짜기, AI로 할 일 나누기, 과목 넣으러 가기, 새 시험 기간 시작, 확인 창의 실행 버튼, 문구 수정의 “완료”, 방명록의 “남기기”
2. **1순위 할 일:** 화면 2에서 날짜마다 맨 위 할 일의 왼쪽 띠

지금 보고 있는 탭, 고른 중요도, 체크 표시, 진행 시간에는 노랑 대신 `foreground`를 쓴다. 앱 아이콘의 번개는 예외다.

### 대비

WCAG 2의 계산식으로 구한 값이다. 글자는 4.5:1, 조작하는 부품의 테두리는 3:1 이상이어야 한다.

| 조합 | `background` 위 | `card` 위 | `muted` 위 |
| --- | --- | --- | --- |
| `foreground` | 16.5 | 14.6 | 11.9 |
| `muted-foreground` | 9.1 | 8.1 | 6.6 |
| `destructive` | 7.4 | 6.6 | 5.4 |
| `highlight` | 14.4 | 12.8 | 10.4 |
| `input` (테두리) | 5.1 | 4.5 | 3.7 |

- 노란 버튼의 글자는 14.4:1, 눌렀을 때는 11.3:1이다.
- `border`는 1.5:1 안팎이라 꾸미는 선에만 쓴다. 누르거나 입력하는 것의 테두리에는 `input`을 쓴다.
- 글자를 흐리게 할 때 투명도를 쓰지 않는다. `muted-foreground`를 쓴다. 잠긴 버튼만 예외다.

## 3. 글자

글꼴은 지금처럼 Pretendard를 쓰고, 불러오지 못하면 Noto Sans KR을 쓴다. 굵기는 400, 500, 600, 700만 쓴다.

| 이름 | 크기 / 줄 높이 / 굵기 | 쓰는 곳 |
| --- | --- | --- |
| `display` | 30 / 36 / 700 | 화면 3의 진행 시간 |
| `heading` | 24 / 32 / 700 | 화면 제목 |
| `task-top` | 20 / 28 / 700 | 1순위 할 일의 과목 이름 |
| `title` | 18 / 28 / 700 | 과목 이름 입력, 빈 화면 문구, 확인 창 제목 |
| `body-strong` | 16 / 24 / 600~700 | 날짜, 입력칸 이름, 할 일, 버튼 |
| `body` | 16 / 24 / 400 | 본문, 입력한 값 |
| `caption-strong` | 14 / 20 / 600~700 | 칸 제목, 시험 띠, 하루 합계 |
| `caption` | 14 / 20 / 400~500 | 안내 문구, 순서의 이유, 탭 이름 |

- 숫자가 바뀌거나 세로로 나란히 놓이는 곳에는 `tabular-nums`를 쓴다.
- 한글은 단어 중간에서 줄을 바꾸지 않는다(`keep-all`). 긴 과목 이름만 칸을 넘칠 때 끊는다.
- 입력칸의 글자는 16px 이상으로 둔다. 더 작으면 아이폰에서 칸을 누를 때 화면이 확대된다.

## 4. 간격과 모양

| 구분 | 값 | 쓰는 곳 |
| --- | --- | --- |
| 화면 좌우 여백 | 16px | 모든 화면 |
| 큰 묶음 사이 | 24px | 제목, 카드 묶음, 버튼 묶음 사이 |
| 카드 사이 | 16px | 날짜 카드, 과목 카드 |
| 카드 안쪽 | 16px | 모든 카드 |
| 모서리 `lg` | 8px | 카드, 확인 창 |
| 모서리 `md` | 6px | 버튼, 입력칸, 1순위 할 일 |
| 모서리 `sm` | 4px | 체크박스 |

- 번개의 각진 느낌에 맞춰 지금의 12px보다 모서리를 줄인다. 알약 모양은 쓰지 않는다.
- 그림자는 쓰지 않는다. 확인 창은 `backdrop`으로 구분한다.
- 누르는 것의 높이는 44px 이상이다. 주요 버튼은 52px, 입력칸은 48px, 탭은 64px을 유지한다.
- 최대 너비 480px도 그대로다. (NF-1)

## 5. 부품

| 부품 | 모양 |
| --- | --- |
| 주요 버튼 | `highlight` 면, `highlight-foreground` 글자. 누르면 `highlight-pressed` |
| 보조 버튼 | `card` 면, `input` 테두리, `foreground` 글자. 누르면 `muted` |
| 글자 버튼 (삭제, 지우기, 되돌리기) | 면 없이 `muted-foreground` 글자. 누르면 `muted` 면에 `foreground` 글자 |
| 입력칸 | `background` 면, `input` 테두리. 오류면 `destructive` 테두리 |
| 1~5 고르기 | 고르지 않은 값은 입력칸과 같다. 고른 값은 `foreground` 면에 `background` 글자 |
| 카드 | `card` 면, `border` 1px 테두리 |
| 하루 최대 시간 칸 | 카드와 같다 |
| 시험 띠 (화면 2 카드 위, 화면 3 “오늘 시험” 제목) | `muted` 면, `foreground` 굵은 글자. 흰 면을 쓰지 않는다. 어두운 화면에서는 1순위보다 먼저 눈에 띈다 |
| “오늘 시험” 카드 | 카드와 같고 테두리만 `input` |
| 1순위 할 일 | `muted` 면, 왼쪽에 6px `highlight` 띠, `task-top` 글자 |
| 2순위부터 | 면과 띠 없이 `body-strong` 글자 |
| 플랜 밖의 칸 (시간이 남으면 보기, 오늘 끝낸 일, 끝난 시험) | 면 없이 `border` 2px 점선, `muted-foreground` 글자 |
| 체크박스 | 24px. 빈 칸은 `input` 테두리, 체크하면 `foreground` 면에 `background` 체크 표시 |
| 끝낸 할 일 | `muted-foreground` 글자에 취소선 |
| 아래 탭 | `background` 면, 위에 `border` 선. 고른 탭은 `foreground` 굵은 글자와 위쪽 2px 선, 나머지는 `muted-foreground` |
| 확인 창 | `card` 면, `border` 테두리, `backdrop`. 왼쪽이 보조 버튼, 오른쪽이 주요 버튼 |
| 오류 문구 | `destructive` 글자. 색만으로 알리지 않고 고칠 내용을 글로 쓴다 |
| 잠긴 버튼 | 불투명도 50%. 이유를 아래에 글로 쓴다 |

### 포커스

키보드로 옮겨 다닐 때 `foreground` 2px 테두리를 보여준다. 노란 버튼에서도 보이도록 버튼과 2px 띄운다. 어떤 부품에서도 지우지 않는다.

### 움직임

색이 바뀌는 짧은 전환만 쓴다. 체크할 때 번개가 치는 효과는 넣지 않는다. (기획서 4.5)

### 나중에 만들 것

AI 화면은 페이즈 8과 9에서 만든다. 그때 이 모양을 따른다.

| 부품 | 모양 |
| --- | --- |
| AI로 할 일 나누기 | 주요 버튼. 번개 아이콘은 붙이지 않는다 |
| 기다리는 버튼 | 면 없이 `border` 점선, `muted-foreground` 글자 |
| 할 일 문구 | `body` 크기의 `foreground` 글자. 체크하면 끝낸 할 일과 같다 |
| 문구 고치기 | 입력칸, 글자 수는 `caption`, 보조 버튼 “취소”와 주요 버튼 “완료” |

## 6. 아이콘과 이름

- 앱 아이콘은 지금 것을 그대로 쓴다. 먹색 바탕에 노란 번개라 남색 화면과도 어울린다.
- 번개 아이콘은 “플랜 짜기”와 “다시 짜기”에만 붙인다. (CM-4)
- 나머지 아이콘은 `lucide-react`를 쓴다. 이모지는 쓰지 않는다.
- 영화나 만화 속 토르의 그림, 망치, 캐릭터는 쓰지 않는다.

## 7. 코드에 옮길 때

화면 코드 대부분은 색 이름을 쓰고 있어 `app/globals.css`의 값을 바꾸면 함께 바뀐다. 아래는 값만 바꾸면 잘못 보이므로 따로 고친다.

| 파일 | 고칠 것 |
| --- | --- |
| `app/globals.css` | 색과 모서리 값, `color-scheme: dark`. 날짜와 시각 고르는 창도 어둡게 나온다. `--card`와 `--input`이 다른 색을 가리키지 않게 나눈다 |
| `app/layout.tsx` | `colorScheme`을 `dark`로, `themeColor`를 `#0F1629`로 |
| `confirm-dialog.tsx` | 가림막이 `foreground` 40%라 값을 바꾸면 하얗게 뜬다. `backdrop`으로 바꾼다 |
| `plan-screen.tsx`, `today-exams.tsx` | 시험 띠가 `foreground` 면이라 하얗게 뜬다. `muted`로 바꾼다 |
| `daily-hours-editor.tsx` | `muted` 면을 `card`로 |
| `today-screen.tsx` | 끝낸 할 일의 투명도를 빼고, 빈 체크박스 테두리를 `input`으로 |
| 카드, 확인 창, 보조 버튼 | `background` 면이거나 면이 없는 곳을 `card`로 |
| 입력칸, 1~5 고르기, 보조 버튼 | 테두리를 `border`에서 `input`으로 |
| 버튼, 입력칸, 체크박스 | 모서리를 4장의 값에 맞춘다 |

`lib/`의 계산, 저장 형식, 안내 문구는 바꾸지 않는다.

## 8. 확인할 것

- [x] 노랑이 2장에 적은 두 곳에만 쓰였다. (NF-3)
- [x] 화면 2에서 1순위 할 일이 시험 띠보다 먼저 눈에 띈다.
- [x] 하얗게 뜨는 면이 고른 값과 체크 표시 말고는 없다.
- [x] 날짜와 시각 고르는 창이 어둡게 나온다.
- [x] 키보드로 옮겨 다닐 때 포커스가 늘 보인다.
- [x] 360px과 노트북에서 잘리지 않고, 누르는 것의 높이가 44px 이상이다. (NF-1, NF-2)
- [x] 빈 화면, 오류, 시험 당일, 모두 끝난 상태, 확인 창까지 새 디자인으로 보인다.
