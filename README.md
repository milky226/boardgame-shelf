# 🎲 내 보드게임 책장

보유한 보드게임을 **책장에 꽂힌 모습 그대로** 한눈에 보고, 구입 가격·구입처·구매 날짜·키워드·플레이 기록·수업 기록을 함께 관리하는 개인용 웹앱입니다.
**상자·영수증 사진을 올리면 게임 이름과 구입 정보를 읽어 여러 개를 한 번에 등록**할 수 있고, 보드라이프·BGG에서 게임 정보(인원·시간·연령)를 찾아 채웁니다.
데이터는 아직 브라우저 저장소(`localStorage`)에만 저장됩니다. (Firebase 로그인 연동은 다음 단계)

## 바로 실행하기

```bash
cd projects/boardgame-shelf
npm install
cp .env.example .env.local   # 선택: 사진 인식·게임 정보 조회를 쓰려면 GEMINI_API_KEY 입력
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
- `GEMINI_API_KEY`가 없어도 앱은 그대로 동작합니다. 사진 읽기만 꺼지고 직접 입력·일괄 등록은 됩니다.

## 이번에 더한 것 (2단계 사진 등록)

### ① 사진 올리기 — 카메라와 앨범을 따로
- **카메라로 찍기**: `<input type="file" accept="image/*" capture="environment">` — 휴대폰에서 카메라가 바로 열립니다.
- **앨범에서 고르기**: `<input type="file" accept="image/*" multiple>` — 여러 장을 한 번에 고를 수 있습니다.
- 올린 사진은 썸네일로 보이고, 한 장씩 지울 수 있습니다. (최대 8장)
- 사진은 긴 변 720px(커버용) / 1100px(인식용) JPEG로 압축해 브라우저에 저장합니다.

### ② 사진에서 게임 읽기 — `POST /api/extract`
- 상자 사진: 게임 이름(한 사진에 여러 상자여도 각각), 원제
- 영수증 사진: 게임 이름·가격·수량·**구입처**·**구매 날짜**
- Google Gemini REST API(`gemini-3.8-flash` → 실패 시 `gemini-3.5-flash-lite` → `gemini-2.5-flash-lite` 순서)에 `responseSchema`로 구조화된 JSON을 요청합니다. `GEMINI_MODEL`을 지정하면 그 모델을 가장 먼저 시도합니다. SDK 없이 native `fetch`만 씁니다.
- `GEMINI_API_KEY`가 없으면 **200 + `{ configured: false, message }`** 로 답하고, 화면은 안내 문구와 함께 **직접 입력 / 예시로 채우기** 버튼을 보여 줍니다. 앱이 멈추지 않습니다.
- 응답 스키마가 거부되면(400) 스키마 없이 JSON만 요청해 한 번 더 시도합니다.
- 키가 잘못된 경우도 화면에 "GEMINI_API_KEY를 확인해 주세요"로 안내합니다.

### ③ 게임 정보 조회 — `POST /api/lookup` (또는 `GET ?title=`)
1. **보드라이프** 검색을 3.5초 제한으로 먼저 시도 (Cloudflare가 막으면 바로 다음 단계)
2. **BGG XML API2** `search` → `thing` 으로 인원·시간·연령·표지·키워드 조회 (`BGG_API_TOKEN`이 있으면 Bearer로 전송)
3. **Gemini** 추정 (키가 있을 때만, 신뢰도 0.45 이상일 때만 채택)
4. 모두 실패하면 `source: "manual"` 과 **보드라이프 검색 링크**를 돌려주고 화면은 직접 입력으로 안내

응답의 `source`(`boardlife` | `bgg` | `ai` | `manual`)와 `notes`로 **어디서 가져온 정보인지** 화면에 표시합니다. 결과는 12시간 메모리 캐시합니다.

### ③-2 한국판 상자 이미지 — 보드라이프 표 → NAVER API HUB 이미지 검색 (선택)
**표에 박스 사진이 있으면 그것을 가장 먼저 씁니다.** `src/lib/boardlife-index.ts`의 게임 중 유경님 보드라이프 라이브러리에서 확인한 69종은 `img.boardlife.co.kr` 박스 사진(`coverImage`)을 함께 갖고 있어, 이 게임들은 네이버 검색 없이 바로 한국판 상자가 보입니다(서버 호출도 아낍니다). 표에 이미지가 없을 때만 아래 네이버 이미지 검색을 씁니다.

박스 사진은 `GET /api/cover?url=…`를 거쳐 **우리 주소에서** 내려줍니다(`src/lib/cover.ts`). 교차 출처 이미지를 막는 브라우저에서도 상자가 그대로 보이게 하려는 것이고, 허용 주소는 `img.boardlife.co.kr` 하나뿐입니다(열린 프록시가 되지 않도록). 한 번 받은 이미지는 CDN·브라우저가 오래 보관합니다.

2026년 네이버 검색 API가 **NAVER API HUB**(네이버 클라우드 플랫폼)로 이관되어, 옛 `openapi.naver.com` 주소는 쓰지 않습니다. 쇼핑 검색 API는 2026-07-31 종료되어 아예 쓰지 않고, **이미지 검색으로만** 상자 사진을 찾습니다.
- `GET https://naverapihub.apigw.ntruss.com/search/v1/image?query=...&display=20&sort=sim&filter=all&format=json`
- 헤더 `X-NCP-APIGW-API-KEY-ID`(Client ID) · `X-NCP-APIGW-API-KEY`(Client Secret) ← `.env.local`의 `NAVER_CLIENT_ID` · `NAVER_CLIENT_SECRET`
- 원본 이미지(`link`)를 쓰고, 없으면 섬네일로 대신합니다. 문서 제목에 게임 이름이 들어 있는 것만 남기고 부품·슬리브·가격비교 같은 잡음은 뺍니다.
- 응답에 `coverImage`(가장 잘 맞는 한 장)와 `imageCandidates`(최대 5장)를 함께 담아, 책장 카드·상세 모달·`/add` 목록에서 골라 바꿀 수 있습니다. 내가 올린 상자 사진도 그대로 표지로 쓸 수 있습니다.
- 키가 없거나 호출이 실패하면 오류 대신 `notes`로 안내만 남기고 앱은 그대로 동작합니다.
- 게임 이름으로 못 찾으면 원제(영문)로 한 번 더 시도합니다.

### ④ 일괄 검토·일괄 등록 `/add`
- 읽어 온 게임(또는 직접 추가한 게임)이 **편집 가능한 목록**으로 나옵니다.
- 항목마다 체크박스, 이름, 가격, 수량, **구입처**, **구매 날짜**, 책등 색(12색), 키워드 수정
- 줄별 `게임 정보 조회` / `모두 정보 조회`, 보드라이프 링크
- 체크한 게임을 **한 번에 책장에 꽂기** (`createMany`로 한 번에 저장)
- 한 개만 등록할 때는 나만의 항목·첫 플레이 기록·첫 수업 기록도 함께 저장
- 등록 후 책장으로 돌아가 새 게임들을 잠깐 강조 표시

### ⑤ 구입처·구매 날짜
- `Boardgame` 모델에 `purchasePlace?`, `purchaseDate?` 추가 (`src/types/boardgame.ts`)
- 저장소 정규화·샘플 데이터·상세 모달(표시/수정)·카드 보기에 반영
- 책등은 마우스를 올리면 `게임명 · 구입처 · 구매 날짜`가 툴팁으로 보입니다
- 검색어에 구입처도 포함됩니다

## 화면

### 책장 `/`
- 나무 책장에 게임 상자가 책등을 보이며 꽂힌 뷰, 카드 보기 전환
- 검색(제목·키워드·나만의 항목·수업 기관·구입처), 동적 키워드 필터, 정렬 4종
- 컬렉션 요약: 게임 종류 / 상자 개수 / 플레이 횟수 / 수업 횟수

### 게임 상세 (모달 · 모바일 바텀시트)
- 보유 개수·구입 가격·**구입처**·**구매 날짜**·책등 색·등록일
- 게임 정보 패널: 인원·시간·연령, 출처 배지(보드라이프/BGG/AI/직접 입력), 원제, 표지 이미지, `정보 다시 조회`, `보드라이프에서 보기`
- 키워드·나만의 항목 수정, 플레이 기록·수업 기록 추가/삭제, 게임 삭제

## 폴더 구조

```text
projects/boardgame-shelf/
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx            # 메타데이터·폰트·뷰포트
│  │  ├─ globals.css           # 색 토큰, 책장/책등 스타일, 공통 컴포넌트 클래스
│  │  ├─ page.tsx              # 책장 화면
│  │  ├─ add/page.tsx          # 게임 추가 화면
│  │  ├─ api/extract/route.ts  # 사진 → 게임 목록 (Gemini)
│  │  ├─ api/lookup/route.ts   # 게임 정보 조회 (보드라이프 → BGG → AI + 네이버 이미지)
│  │  ├─ api/cover/route.ts    # 보드라이프 박스 사진을 우리 주소로 내려주는 통로
│  │  └─ icon.svg
│  ├─ components/
│  │  ├─ ShelfScreen.tsx       # 책장 상태·필터·정렬·모달 연결
│  │  ├─ ShelfGrid.tsx         # 나무 책장 + 책등 배치 + 소품
│  │  ├─ GameSpine.tsx         # 책등 한 권
│  │  ├─ GameCard.tsx          # 카드 보기 한 장
│  │  ├─ GameDetail.tsx        # 상세 모달(정보/플레이/수업)
│  │  ├─ AddGameScreen.tsx     # 사진 등록·일괄 목록·저장
│  │  ├─ PhotoPicker.tsx       # 카메라/앨범 입력, 썸네일
│  │  ├─ BatchEditor.tsx       # 일괄 편집 목록
│  │  ├─ form-fields.tsx       # 수량 스테퍼, 키워드 태그 입력
│  │  ├─ ColorPicker.tsx, CustomFieldsEditor.tsx, ShelfControls.tsx, Toast.tsx, icons.tsx
│  ├─ hooks/
│  │  └─ useGames.ts           # 목록 로드·추가(단건/일괄)·수정·삭제
│  ├─ lib/
│  │  ├─ storage.ts            # 저장소 인터페이스 + localStorage 어댑터 (createMany 포함)
│  │  ├─ batch.ts              # 등록 목록 행 타입·변환 헬퍼
│  │  ├─ extract.ts            # 사진 → 게임 목록 프롬프트·스키마 (서버)
│  │  ├─ lookup.ts             # 보드라이프·BGG·Gemini 조회와 합치기 (서버)
│  │  ├─ gemini.ts             # Gemini REST 래퍼 (서버)
│  │  ├─ sample-games.ts       # 예시 게임 6종 (구입처·구매 날짜 포함)
│  │  ├─ colors.ts, utils.ts, image.ts, cover.ts
│  └─ types/
│     └─ boardgame.ts          # Boardgame / PlayLog / ClassLog / ExtractedGame / LookupResult …
├─ public/fonts/               # Pretendard, 나눔명조 (앱에 포함)
├─ scripts/verify-boardlife.mts # 보드라이프 표 검사 (npm run verify:boardlife)
├─ previews/                   # 화면 미리보기 PNG (작업 공간에만 두고 저장소에는 올리지 않음)
├─ .env.example
└─ README.md
```

## 데이터 저장 방식

- 키: `boardgame-shelf.games.v1` (게임 배열), `boardgame-shelf.view.v1` (보기 방식)
- 모든 화면은 `src/lib/storage.ts`의 **`BoardgameStorage` 인터페이스**만 사용합니다.
  - `list` · `get` · `create` · `createMany` · `update` · `remove` · `resetToSamples`
- localStorage 어댑터는 쓰기를 큐로 직렬화합니다. 일괄 등록은 한 번의 쓰기로 저장합니다.
- 저장값이 손상되면 원문을 `.broken.<timestamp>` 키로 남겨 두고 예시 데이터로 복구합니다.

## 다음 단계 (Firebase 로그인)

1. Firebase 프로젝트 → Authentication Google 로그인 사용 설정
2. `.env.local`에 Firebase 웹 앱 설정값 입력
3. `FirestoreBoardgameStorage` 추가 → `getBoardgameStorage()`만 교체 (화면 코드는 그대로)
4. 사진을 Firebase Storage에 올리고 `coverImage`에 URL 저장
5. Vercel 배포 + 환경 변수(`GEMINI_API_KEY`) 등록 → 휴대폰 홈 화면에 추가

## 검증한 것

- `npx tsc --noEmit` 통과, `npm run build` 통과
- `npm run verify:boardlife` 통과 (표 197줄 · 라이브러리 69종 · 박스 이미지 69개 · 판본 혼동 검사)
- 박스 이미지 69개 주소 모두 HTTP 200 `image/jpeg` 확인, `/api/cover` 경유 시 화면에서 실제로 그려짐(naturalWidth>0)
- `/api/cover`: 보드라이프 주소 200 · 다른 호스트 400 · 없는 파일 404
- Playwright(headless Chromium)로 실제 빌드 서버에 대해 확인:
  - 책장 6종 렌더링
  - `/add`의 카메라 input(`capture="environment"`)과 앨범 input(`multiple`, capture 없음) 분리
  - 사진 2장 업로드 → 썸네일 → `사진에서 게임 읽기`
  - 키가 없을 때 `configured:false` 안내 + 예시 채우기/직접 입력 제공
  - 예시 2줄 편집(이름·가격·수량·구입처·구매 날짜) → 일괄 등록 → 책장 8종, 토스트, 저장값 확인
  - 상세 모달에서 구입처·구매 날짜 표시/수정/저장
  - 카드 보기의 구입처 표시, 구입처 검색
  - 한 개 직접 입력 등록
  - `/api/extract` `{configured:false}`
  - 표에 있는 게임 10종(할리갈리·도블·도블 자이언트·마이 드림 카페·페이퍼 사파리·타코 캣 고트 치즈 피자·패치워크: 조각보·플립 7·우봉고 미니·스플렌더)의 `/api/lookup`이 각자 게임번호·박스 이미지를 돌려줌
  - 우봉고 3D는 게임번호 없이 검색 링크, 박스 이미지 없음(우봉고 미니와 섞이지 않음)
  - `/add`에서 "할리갈리" 조회 → 행에 박스 이미지·`/game/2145` → 책장에 꽂기 → 카드·상세에 같은 박스 이미지, 저장된 `meta.imageUrl`·`boardlifeGameId` 확인
- 상세 모달의 "보드라이프에서 보기" 링크: 스플렌더 `/game/3516`, 루미큐브 클래식 `/game/2061`, 카탄 `/game/274`, 표에 없는 우봉고 3D·딕싯·다빈치 코드는 검색 링크
  - 잘못된 `GEMINI_API_KEY`로도 500 없이 안내 문구 반환

## 참고

- 보드라이프는 서버에서 Cloudflare로 막혀 있어 자동 조회가 되지 않는 경우가 많습니다. 그때는 BGG → AI → 직접 입력 순서로 넘어가고, 화면에는 항상 **보드라이프 링크**가 있습니다.
- 게임 이름 → 보드라이프 게임번호 표(`src/lib/boardlife-index.ts`, **197종**)에 있는 게임은 검색 결과 대신 `https://boardlife.co.kr/game/{번호}` 게임 페이지로 바로 연결합니다(표에 번호가 있으면 서버 검색도 건너뛰어 응답이 빠릅니다). 표에 없는 게임은 지금처럼 검색 링크로 엽니다.
- 표의 69종은 유경님 보드라이프 라이브러리에서 확인한 것으로, 게임번호와 함께 박스 이미지(`coverImage`)도 들어 있습니다. 같은 번호에 이름이 둘인 판본(`11304` 마이 드림 카페 / 페이퍼 사파리)은 줄을 두 개 두었고, 원제·다른 이름(`aliases`)으로도 찾힙니다.
- 표 검사: `npm run verify:boardlife` (표 197줄 전수, 라이브러리 69종 이름·원제·박스 이미지, 우봉고 미니/우봉고 3D·도블/도블 자이언트 같은 판본 혼동 여부)
- BGG XML API2는 2024년부터 등록 토큰을 요구합니다. 토큰이 없으면 BGG 단계만 건너뜁니다.
- 기록은 **이 브라우저에만** 저장됩니다. 브라우저 데이터를 지우면 사라지니 중요한 기록은 따로 백업해 두세요.

## 글꼴
화면이 기기마다 같게 보이도록 Pretendard와 나눔명조를 `public/fonts/`에 포함했습니다. 두 글꼴 모두 SIL Open Font License 1.1이며 자세한 출처는 `public/fonts/LICENSE.md`에 적어 두었습니다.
