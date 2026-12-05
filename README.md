# 🎲 내 보드게임 책장

보유한 보드게임을 **책장에 꽂힌 모습 그대로** 한눈에 보고, 구입 가격·키워드·플레이 기록·수업 기록을 함께 관리하는 개인용 웹앱입니다.
지금은 **1단계**로, 서버나 구글 로그인 없이 브라우저 저장소(`localStorage`)에서 바로 동작합니다.

## 바로 실행하기

```bash
cd projects/boardgame-shelf
npm install
npm run dev
# http://localhost:3000
```

배포용 빌드 확인:

```bash
npm run build
npm start
```

- Node.js 20.9 이상 (개발·검증은 Node 22.14에서 했습니다)
- Next.js 15.5 (App Router) · React 19 · TypeScript · Tailwind CSS 3.4
- 처음 열면 예시 게임 6종이 자동으로 채워집니다. `샘플 데이터 초기화`로 언제든 처음 상태로 돌릴 수 있어요.

## 1단계에서 만든 것

### ① 책장 화면 `/`
- 나무 책장에 게임 상자가 **책등을 보이며 꽂힌 뷰** — 게임마다 책등 색, 제목, 보유 개수(`×2`) 배지
- **카드 보기**로 전환하면 상자 표지 느낌의 카드 그리드
- 상단: 앱 이름, 검색(제목·키워드·나만의 항목·수업 기관), 동적 키워드 필터 칩, Google 로그인 상태(2단계 예정), `+ 게임 추가`
- 컬렉션 요약: 게임 종류 / 상자 개수 / 플레이 횟수 / 수업 횟수
- 정렬: 최근 추가순 · 이름순 · 플레이 많은 순 · 수업 많은 순
- 게임이 적을 때는 아래 선반에 소품을 두어 빈 책장이 허전하지 않게 했습니다.

### ② 게임 상세 (모달 · 모바일에서는 바텀시트)
- **게임 정보**: 보유 개수, 구입 가격, 책등 색, 등록일, 키워드, 나만의 항목(키-값)
- **보드라이프·BGG 자리**: 인원 / 시간 / 권장 연령 (2단계 자동 연동 예정)
- **플레이 기록**: 날짜·함께한 사람·메모 추가/삭제
- **수업 기록**: 날짜·기관·대상(학년)·회기·메모 추가/삭제
- 게임 정보 수정(제목·개수·가격·색·키워드·나만의 항목), 게임 삭제(기록 함께 삭제 확인)

### ③ 게임 추가 `/add`
- 상자 사진 촬영/선택(`accept="image/*" capture="environment"`)과 미리보기
  - 긴 변 720px · JPEG 0.72로 압축해 브라우저에 저장합니다.
- **“사진에서 게임 정보 읽기”** 버튼: 2단계 예정 안내(토스트)만 띄우고 저장을 막지 않습니다.
- 필수 입력은 게임 이름 하나. 보유 개수(기본 1), 구입 가격(원), 책등 색(12색 + 직접 선택), 키워드 태그, 나만의 항목
- 첫 플레이 기록·첫 수업 기록은 접어 두었다가 원할 때만 입력
- 저장 후 책장으로 돌아가 새 게임을 잠깐 강조 표시

### ④ 그 외
- 모바일(390px)~데스크톱(1440px) 반응형, 다크 모드 지원
- 키보드 `/`로 검색, `Esc`로 모달 닫기
- 상자 사진·기록은 이 브라우저에만 저장(외부 전송 없음)

## 폴더 구조

```text
projects/boardgame-shelf/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx          # 메타데이터·폰트·뷰포트
│  │  ├─ globals.css         # 색 토큰, 책장/책등 스타일, 공통 컴포넌트 클래스
│  │  ├─ page.tsx            # 책장 화면
│  │  ├─ add/page.tsx        # 게임 추가 화면
│  │  └─ icon.svg            # 앱 아이콘
│  ├─ components/
│  │  ├─ ShelfScreen.tsx     # 책장 화면 상태·필터·정렬·모달 연결
│  │  ├─ ShelfGrid.tsx       # 나무 책장 + 책등 배치 + 소품
│  │  ├─ GameSpine.tsx       # 책등 한 권
│  │  ├─ GameCard.tsx        # 카드 보기 한 장
│  │  ├─ GameDetail.tsx      # 상세 모달(정보/플레이/수업)
│  │  ├─ AddGameScreen.tsx   # 게임 추가 폼
│  │  ├─ form-fields.tsx     # 수량 스테퍼, 키워드 태그 입력
│  │  ├─ ColorPicker.tsx     # 책등 색 선택
│  │  ├─ CustomFieldsEditor.tsx
│  │  ├─ ShelfControls.tsx   # 검색·보기 전환·정렬
│  │  ├─ Toast.tsx
│  │  └─ icons.tsx
│  ├─ hooks/
│  │  └─ useGames.ts         # 목록 로드·추가·수정·삭제
│  ├─ lib/
│  │  ├─ storage.ts          # 저장소 인터페이스 + localStorage 어댑터
│  │  ├─ sample-games.ts     # 예시 게임 6종
│  │  ├─ colors.ts           # 책등 색·그라데이션
│  │  ├─ utils.ts            # 날짜·가격·id·태그 유틸
│  │  └─ image.ts            # 사진 압축
│  └─ types/
│     └─ boardgame.ts        # Boardgame / PlayLog / ClassLog / CustomField …
├─ public/fonts/             # Pretendard, 나눔명조 (앱에 포함)
├─ previews/                 # 화면 미리보기 PNG (작업 공간에만 두고 저장소에는 올리지 않음)
├─ .env.example              # 2단계 Firebase 설정 예시
└─ README.md
```

## 데이터 저장 방식

- 키: `boardgame-shelf.games.v1` (게임 배열), `boardgame-shelf.view.v1` (책장/카드 보기 기억)
- 모든 화면은 `src/lib/storage.ts`의 **`BoardgameStorage` 인터페이스**만 사용합니다.
  - `list` · `get` · `create` · `update` · `remove` · `resetToSamples`
- localStorage 어댑터는 쓰기 작업을 큐로 직렬화해, 빠르게 여러 번 저장해도 데이터가 엇갈리지 않습니다.
- 저장값이 손상되면 원문을 `.broken.<timestamp>` 키로 남겨 두고 예시 데이터로 복구합니다.

## 2단계 로드맵 (구글 로그인 · 자동 인식)

1. **Firebase 프로젝트 생성** → Authentication에서 Google 로그인 사용 설정
2. `.env.example`을 `.env.local`로 복사해 Firebase 웹 앱 설정값 입력
3. **Firestore 어댑터 추가**: `users/{uid}/games/{gameId}` 문서에 `Boardgame` 그대로 저장
   - `src/lib/storage.ts`의 `getBoardgameStorage()`가 로그인 상태에 따라 `FirestoreBoardgameStorage`를 돌려주게 교체
   - 화면 코드는 수정할 필요 없음
4. **사진 자동 인식**: 사진 업로드 → 서버 Route Handler에서 OCR로 게임명 추출
5. **보드라이프 / BGG 조회**: 추출한 이름으로 검색해 인원·시간·연령·표지 이미지를 `meta`에 채움
6. **사진 저장**: localStorage 대신 Firebase Storage URL을 `coverImage`에 저장
7. **배포**: Vercel에 GitHub 저장소 연결(환경 변수 등록) → 휴대폰 홈 화면에 추가

### 2단계에서 그대로 쓸 수 있게 해 둔 것
- `GameMeta.source` 필드(`boardlife` | `bgg` | `manual`)
- 상세 화면의 “게임 정보” 자리(인원·시간·연령)와 “2단계 자동 연동” 배지
- 추가 화면의 사진 업로드·미리보기·압축 파이프라인
- 로그인 상태 버튼과 안내 문구

## 미리보기

화면 미리보기 PNG는 저장소를 가볍게 두려고 올리지 않았습니다. 아래 명령으로 앱을 실행하면 같은 화면을 바로 볼 수 있습니다.

| 화면 | 경로 |
| --- | --- |
| 책장 | `/` |
| 카드 보기 | `/` → 상단 `카드 보기` 전환 |
| 상세 | 책장에서 게임 선택 |
| 추가 | `/add` |

## 검증한 것
- `npm run build` 통과 (TypeScript 오류 0)
- 데스크톱·모바일에서 책장/카드/상세/추가 화면 렌더링
- 게임 추가 → 목록 반영 → 상세에서 삭제까지 실제 브라우저에서 확인
- 검색·키워드 필터·정렬·보기 전환·샘플 초기화 동작 확인

## 참고
- 1단계는 **이 브라우저에만** 저장됩니다. 브라우저 데이터를 지우면 기록도 사라지니, 2단계 로그인 연동 전에는 중요한 기록을 따로 백업해 두세요.
- 외부 계정 연결·배포는 하지 않았습니다. `Google 로그인`과 사진 자동 인식은 2단계에서 연결됩니다.

## 글꼴
화면이 기기마다 같게 보이도록 Pretendard와 나눔명조를 `public/fonts/`에 포함했습니다. 두 글꼴 모두 SIL Open Font License 1.1이며 자세한 출처는 `public/fonts/LICENSE.md`에 적어 두었습니다.
