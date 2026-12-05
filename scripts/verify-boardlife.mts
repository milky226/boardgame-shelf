/**
 * 보드라이프 표 검사 (단위 확인)
 * ─────────────────────────────────────────────────────────────
 * 실행: npm run verify:boardlife
 *   (= node --experimental-strip-types scripts/verify-boardlife.mts)
 *
 * 표(src/lib/boardlife-index.ts)의 모든 줄이 자기 이름·자기 번호로 찾히는지,
 * 유경님 라이브러리 69종의 이름·박스 이미지가 정확히 연결되는지,
 * 서로 헷갈리기 쉬운 판본(우봉고 미니 / 우봉고 3D, 도블 / 도블 자이언트,
 * 11304 두 이름)이 섞이지 않는지 확인합니다.
 */
import {
  BOARDLIFE_GAMES,
  findBoardlifeCoverImage,
  findBoardlifeEntry,
  findBoardlifeId,
} from "../src/lib/boardlife-index.ts";

let failed = 0;
let passed = 0;

function check(name: string, ok: boolean, detail = "") {
  if (ok) {
    passed += 1;
    console.log(`PASS ${name}${detail ? " — " + detail : ""}`);
  } else {
    failed += 1;
    console.log(`FAIL ${name}${detail ? " — " + detail : ""}`);
  }
}

function expectId(title: string, expected: number | null) {
  const actual = findBoardlifeId(title);
  check(`findBoardlifeId("${title}") = ${expected}`, actual === expected, `실제 ${actual}`);
}

/* ── 1) 표 전체: 모든 줄이 자기 이름으로 자기 번호를 찾는다 ───────── */
const selfMiss = BOARDLIFE_GAMES.filter((entry) => findBoardlifeId(entry.name) !== entry.id);
check(
  `표 ${BOARDLIFE_GAMES.length}줄 전수 — 이름 → 자기 번호`,
  selfMiss.length === 0,
  selfMiss.map((e) => `${e.name}(${e.id})`).join(", ") || "실패 0",
);

/* ── 2) 박스 이미지: 주소가 있고 https 이미지 형식인지 ───────────── */
const withCover = BOARDLIFE_GAMES.filter((entry) => entry.coverImage);
const badCover = withCover.filter(
  (entry) => !/^https:\/\/img\.boardlife\.co\.kr\/.+\.jpg$/.test(entry.coverImage ?? ""),
);
check(`박스 이미지 ${withCover.length}개 주소 형식`, badCover.length === 0, badCover.map((e) => e.name).join(", "));
check(
  "박스 이미지가 이름으로도 찾힌다",
  withCover.every((entry) => findBoardlifeCoverImage(entry.name) === entry.coverImage),
);

/* ── 3) 유경님 라이브러리 69종 (브리프 목록) ────────────────────── */
type Row = [id: number, name: string, english: string, cover: string];
const LIBRARY: Row[] = [
  [197, "피츠", "Fits", "https://img.boardlife.co.kr/data/photo/2024/05/08/1715103971-561106_w300.jpg"],
  [357, "텀블링 다이스", 'Tumblin" Dice', "https://img.boardlife.co.kr/wys2/swf_upload/2023/04/28/1682621549893039_lg_w300.jpg"],
  [2223, "액션 가위바위보", "Action R.P.S", "https://img.boardlife.co.kr/wys2/swf_upload/2023/02/19/1676789695818319_lg_w300.jpg"],
  [3571, "라바 369", "Larva 369", "https://img.boardlife.co.kr/data/boardgame_strategy/2014/03/10/1394456145-824610_w300.jpg"],
  [4213, "너도? 나도!", "UNANIMO", "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/12/164192831198951_lg_w300.jpg"],
  [4303, "슈퍼 라이노", "Rhino Hero", "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/15/1644936948096841_lg_w300.jpg"],
  [5437, "포테스타", "Pota Star", "https://img.boardlife.co.kr/wys2/swf_upload/2022/11/27/1669549766794828_lg_w300.jpg"],
  [6989, "연어는 행복해", "Happy Salmon", "https://img.boardlife.co.kr/wys2/swf_upload/2022/06/27/1656258400068608_lg_w300.jpg"],
  [7484, "스컬", "Skull", "https://img.boardlife.co.kr/data/photo/2024/03/12/1710180274-351751_w300.jpg"],
  [8188, "넘버 9", "NMBR 9", "https://img.boardlife.co.kr/wys2/swf_upload/2022/03/06/1646541614349124_lg_w300.jpg"],
  [9177, "세이 와아왓?!", "Say Whaaat?!", "https://img.boardlife.co.kr/wys2/swf_upload/2023/08/24/1692804990517727_lg_w300.jpg"],
  [9869, "플래닛", "Planet", "https://img.boardlife.co.kr/data/boardgame_strategy/2021/03/09/1615278426-590381_w300.jpg"],
  [11304, "마이 드림 카페", "Paper Safari", "https://img.boardlife.co.kr/data/photo/2026/04/28/1777364898-319089_w300.jpg"],
  [11304, "페이퍼 사파리", "Paper Safari", "https://img.boardlife.co.kr/wys2/swf_upload/2023/04/05/1680626795911307_lg_w300.jpg"],
  [12896, "워드 캡처", "Word Capture", "https://img.boardlife.co.kr/data/boardgame_strategy_reg/2020/06/19/1592521310-211993_w300.jpg"],
  [14165, "알려줘 너의 TMI", "Top Secret", "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/08/1644296768663282_lg_w300.jpg"],
  [15017, "캐치 스케치", "Catch Sketch", "https://img.boardlife.co.kr/data/boardgame_strategy_reg/2021/11/12/1636651394-389170_w300.jpg"],
  [15703, "캐터펄트 킹덤: 충차와 둥근 성벽 확장", "Catapult Feud: Artificer's Tower Expansion", "https://img.boardlife.co.kr/wys2/swf_upload/2023/02/24/1677171221127978_lg_w300.jpg"],
  [16006, "데이브레이크", "Daybreak", "https://img.boardlife.co.kr/data/photo/2024/10/05/1728066851-518074_w300.jpg"],
  [18671, "스피크이지", "Speakeasy", "https://img.boardlife.co.kr/wys2/swf_upload/2024/02/04/1707054733022519_lg_w300.jpg"],
  [21472, "커피 러시: 테이크아웃", "Coffee Rush: Grab & Go", "https://img.boardlife.co.kr/data/photo/2025/11/08/1762588936-27729_w300.jpg"],
  [20838, "가든 러시", "Garden Rush", "https://img.boardlife.co.kr/data/photo/2025/04/22/1745296956-705283_w300.jpg"],
  [20595, "도블 자이언트", "Spot it!: Giant", "https://img.boardlife.co.kr/data/photo/2025/02/13/1739410561-791979_w300.jpg"],
  [20545, "마음의 실타래", "ITO: Classic", "https://img.boardlife.co.kr/data/photo/2025/01/09/1736399230-221327_w300.jpg"],
  [20497, "정고", "Jungo", "https://img.boardlife.co.kr/data/photo/2026/07/23/1784790773-435861_w300.jpg"],
  [19910, "플립 7", "Flip 7", "https://img.boardlife.co.kr/data/photo/2025/09/23/1758597623-583493_w300.jpg"],
  [18590, "스위스 사는 스미스씨", "Mr. Smith Living in Swiss", "https://img.boardlife.co.kr/wys2/swf_upload/2024/01/15/1705328436195279_lg_w300.jpg"],
  [17639, "프라임 클라임", "Prime Climb", "https://img.boardlife.co.kr/wys2/swf_upload/2023/08/26/169303513764642_lg_w300.jpg"],
  [16141, "워드캡처 티키타카", "Word Capture Tiki-Taka", "https://img.boardlife.co.kr/wys2/swf_upload/2022/11/05/166757884508669_lg_w300.jpg"],
  [13229, "리네이처", "Renature", "https://img.boardlife.co.kr/data/boardgame_strategy/2021/02/03/1612343913-17572_w300.jpg"],
  [12473, "캘리코", "Calico", "https://img.boardlife.co.kr/data/boardgame_strategy/2021/01/21/1611206540-236776_w300.jpg"],
  [12352, "타코 캣 고트 치즈 피자", "Taco Cat Goat Cheese Pizza", "https://img.boardlife.co.kr/wys2/swf_upload/2023/06/21/1687286142328488_lg_w300.jpg"],
  [12235, "루빅스 레이스", "Rubik", "https://img.boardlife.co.kr/data/boardgame_strategy_reg/2020/02/21/1582268266-69616_w300.jpg"],
  [12088, "5초 준다!", "5 Second Rule", "https://img.boardlife.co.kr/data/boardgame_strategy_reg/2019/11/29/1575036459-310817_w300.jpg"],
  [11908, "에코 링크", "Eco-Links", "https://img.boardlife.co.kr/wys2/swf_upload/2024/01/28/1706426989849959_lg_w300.jpg"],
  [11322, "꼬치의 달인", "Kushi Express", "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/24/1645642462266563_lg_w300.jpg"],
  [10694, "만다라", "Mandala", "https://img.boardlife.co.kr/wys2/swf_upload/2022/03/05/1646415292961987_lg_w300.jpg"],
  [9296, "뒤죽박죽 서커스", "Topito", "https://img.boardlife.co.kr/data/photo/2025/03/09/1741526744-586593_w300.jpg"],
  [8719, "포렛", "Il était une forêt", "https://img.boardlife.co.kr/wys2/swf_upload/2022/09/08/1662570720863966_lg_w300.jpg"],
  [7698, "스틱스택", "Stick Stack", "https://img.boardlife.co.kr/wys2/swf_upload/2023/10/21/1697825161891170_lg_w300.jpg"],
  [7328, "사그라다", "Sagrada", "https://img.boardlife.co.kr/data/photo/2026/02/09/1770623610-690238_w300.jpg"],
  [6838, "벼룩 서커스", "Circus Flohcati", "https://img.boardlife.co.kr/wys2/swf_upload/2023/04/04/168054460123903_lg_w300.jpg"],
  [6557, "펭귄 파티", "Penguin Party", "https://img.boardlife.co.kr/data/photo/2026/09/22/1790069101-cover6557-819081_w300.jpg"],
  [5710, "포션 폭발", "Potion Explosion", "https://img.boardlife.co.kr/wys2/swf_upload/2023/07/15/1689416859023148_lg_w300.jpg"],
  [5516, "코드네임", "Codenames", "https://img.boardlife.co.kr/data/photo/2026/05/12/1778571985-527361_w300.jpg"],
  [5487, "마헤", "Mahe", "https://img.boardlife.co.kr/data/photo/2024/05/28/1716887678-252050_w300.jpg"],
  [5040, "스트림스", "Streams", "https://img.boardlife.co.kr/wys2/swf_upload/2023/04/28/1682682121528333_lg_w300.jpg"],
  [4687, "블리츠", "Blitz", "https://img.boardlife.co.kr/wys2/swf_upload/2023/03/20/1679243048475086_lg_w300.jpg"],
  [3516, "스플렌더", "Splendor", "https://img.boardlife.co.kr/wys2/swf_upload/2023/11/19/1700324061316293_lg_w300.jpg"],
  [3480, "슬리핑 퀸즈", "Sleeping Queens", "https://img.boardlife.co.kr/wys2/swf_upload/2022/11/06/166772764906762_lg_w300.jpg"],
  [3458, "재치와 눈치", "Wits & Wagers Family", "https://img.boardlife.co.kr/data/boardgame_strategy/2021/01/21/1611206681-433031_w300.jpg"],
  [3423, "콘셉트", "Concept", "https://img.boardlife.co.kr/data/photo/2025/08/19/1755565579-122288_w300.jpg"],
  [3237, "젝스님트", "6 nimmt!", "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/12/164192365785581_lg_w300.jpg"],
  [3216, "우봉고 미니", "Ubongo Mini", "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/20/1642678427949235_lg_w300.jpg"],
  [3179, "꼬꼬미노", "Pickomino", "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/04/1643980232396568_lg_w300.jpg"],
  [2584, "코코너츠", "Coconuts", "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/17/1642355136537196_lg_w300.jpg"],
  [2145, "할리갈리", "Halli Galli", "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/20/1645350272987784_lg_w300.jpg"],
  [1734, "텀블링 몽키", "Tumblin' Monkeys", "https://img.boardlife.co.kr/wys2/swf_upload/2022/10/14/1665689539427899_lg_w300.jpg"],
  [1031, "루핑루이", "Loopin' Louie", "https://img.boardlife.co.kr/data/photo/2024/10/05/1728067840-574224_w300.jpg"],
  [969, "텔레스트레이션", "Telestrations", "https://img.boardlife.co.kr/data/boardgame_strategy/2021/02/08/1612776506-940790_w300.jpg"],
  [968, "위대한 달무티", "The Great Dalmuti", "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/12/164192202871398_lg_w300.jpg"],
  [591, "도미니언", "Dominion", "https://img.boardlife.co.kr/wys2/swf_upload/2024/02/06/1707147614478933_lg_w300.jpg"],
  [523, "레지스탕스: 아발론", "The Resistance: Avalon", "https://img.boardlife.co.kr/data/boardgame_strategy/2022/01/02/1641052726-191444_w300.jpg"],
  [507, "도블", "Dobble", "https://img.boardlife.co.kr/data/boardgame_strategy/2021/03/09/1615273557-692263_w300.jpg"],
  [241, "치킨차차", "Chicken Cha Cha Cha", "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/03/1643882780743419_lg_w300.jpg"],
  [199, "세트", "Set", "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/20/1642675385793181_lg_w300.jpg"],
  [195, "나빗길", "Indigo", "https://img.boardlife.co.kr/data/photo/2024/05/21/1716228186-147293_w300.jpg"],
  [84, "팬데믹", "Pandemic", "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/29/16434381802314_lg_w300.jpg"],
  [4368, "패치워크: 조각보", "Patchwork", "https://img.boardlife.co.kr/wys2/swf_upload/2022/12/15/1671104990135322_lg_w300.jpg"],
];

const libMiss: string[] = [];
for (const [id, name, english, cover] of LIBRARY) {
  const entry = findBoardlifeEntry(name);
  const nameOk = entry?.name === name || (entry?.aliases ?? []).includes(name);
  if (!entry || entry.id !== id || entry.coverImage !== cover || !nameOk) {
    libMiss.push(`${name}: ${JSON.stringify(entry)}`);
  }
  const byEnglish = findBoardlifeEntry(english);
  if (!byEnglish || byEnglish.id !== id) {
    libMiss.push(`영문 "${english}" → ${byEnglish ? byEnglish.id : null} (기대 ${id})`);
  }
}
check(`라이브러리 ${LIBRARY.length}줄 — 이름/원제/박스 이미지`, libMiss.length === 0, libMiss.join(" | ") || "실패 0");

/* ── 4) 헷갈리는 판본 ──────────────────────────────────────────── */
expectId("우봉고 미니", 3216);
expectId("우봉고 3D", null);
expectId("우봉고", 1175);
expectId("도블", 507);
expectId("도블 자이언트", 20595);
expectId("스플렌더", 3516);
expectId("스플렌더 대결", 15883);
expectId("루미큐브 클래식", 2061);
expectId("마이 드림 카페", 11304);
expectId("페이퍼 사파리", 11304);
expectId("타코 캣 고트 치즈 피자", 12352);
expectId("패치워크", 4368);
expectId("패치워크: 조각보", 4368);
expectId("플립 7", 19910);
expectId("할리갈리", 2145);
expectId("카탄", 274);
expectId("카탄의 개척자", 274);
expectId("없는게임", null);
expectId("젠가", null);
expectId("체스", null);
expectId("부루마블", null);
expectId("딕싯", null);
expectId("다빈치 코드", null);

/* 11304 두 이름의 박스 이미지가 서로 다르게 붙어 있는지 */
check(
  "11304 두 판본 이미지 분리",
  findBoardlifeCoverImage("마이 드림 카페") !== findBoardlifeCoverImage("페이퍼 사파리") &&
    (findBoardlifeCoverImage("페이퍼 사파리") ?? "").includes("1680626795911307"),
);

/* ── 5) 예전 동작 유지: 대표 별칭 ──────────────────────────────── */
expectId("Splendor", 3516);
expectId("Rummikub", 2061);
expectId("Catan", 274);
expectId("Halli Galli", 2145);
expectId("Dobble", 507);
expectId("Spot it!: Giant", 20595);
expectId("Taco Cat Goat Cheese Pizza", 12352);
expectId("Flip 7", 19910);
expectId("Patchwork", 4368);
expectId("Codenames", 5516);
expectId("Pandemic", 84);
expectId("The Resistance: Avalon", 523);
expectId("6 nimmt!", 3237);

console.log(`\n${passed} 통과 / ${failed} 실패`);
if (failed > 0) process.exitCode = 1;
