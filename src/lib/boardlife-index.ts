/**
 * 보드라이프 게임번호 표
 * ─────────────────────────────────────────────────────────────
 * 보드라이프는 서버에서 접속하면 차단(Cloudflare + 자체 IP 차단)하기 때문에,
 * 검색 결과를 매번 긁는 대신 게임 이름 → 게임번호(/game/{id})를 여기 표에 두고 씁니다.
 *
 * 출처
 * · boardlife.co.kr 순위/게임 페이지 링크에서 확인(2026-12-05).
 * · 유경님 보드라이프 라이브러리 69종(게임번호·박스 이미지)을 직접 로그인해 확인(2026-12-05).
 *   `coverImage`는 그때 확인한 img.boardlife.co.kr 박스 사진(w300)입니다.
 *
 * 추가·수정은 이 파일만 고치면 됩니다. (id는 보드라이프 주소의 https://boardlife.co.kr/game/{id})
 * 같은 게임번호에 이름이 둘 이상인 판본이 있으면(예: 11304) 줄을 두 개 두면 됩니다.
 */

export type BoardlifeEntry = {
  /** 보드라이프 게임번호 (https://boardlife.co.kr/game/{id}) */
  id: number;
  /** 한국에서 통용되는 이름 */
  name: string;
  /** 보드라이프 박스 이미지 주소 (확인된 게임만) */
  coverImage?: string;
  /** 원제(영문)·다른 이름 — 정확히 같은 이름으로 들어올 때만 씁니다. */
  aliases?: string[];
};

export const BOARDLIFE_GAMES: BoardlifeEntry[] = [
  { id: 3516, name: "스플렌더", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/11/19/1700324061316293_lg_w300.jpg", aliases: ["Splendor"] },
  { id: 21914, name: "아컴호러 카드게임" },
  { id: 22135, name: "하나미" },
  { id: 21382, name: "아다마스토르" },
  { id: 21337, name: "칼립소" },
  { id: 21010, name: "아그리콜라: 스폐셜 에디션" },
  { id: 17427, name: "어스본 레인저스" },
  { id: 19110, name: "세티: 외계의 지성체를 찾아서" },
  { id: 8569, name: "브라스: 버밍엄" },
  { id: 5572, name: "팬데믹 레거시: 시즌 1" },
  { id: 5660, name: "쓰루 디 에이지스" },
  { id: 421, name: "버건디의 성" },
  { id: 5986, name: "스타워즈: 리벨리온" },
  { id: 5625, name: "글룸헤이븐" },
  { id: 9210, name: "가이아 프로젝트" },
  { id: 348, name: "황혼의 투쟁" },
  { id: 8567, name: "브라스: 랭커셔" },
  { id: 14832, name: "아크 노바" },
  { id: 9804, name: "버라지" },
  { id: 90, name: "푸에르토리코" },
  { id: 5222, name: "7 원더스 대결" },
  { id: 519, name: "메이지 나이트" },
  { id: 16070, name: "머더 미스터리 미니: 웬디, 어른이 되렴" },
  { id: 12189, name: "칸반 EV" },
  { id: 9071, name: "정령섬" },
  { id: 6501, name: "테라포밍 마스" },
  { id: 5603, name: "그랜드 오스트리아 호텔" },
  { id: 9150, name: "팬데믹 레거시: 시즌 2" },
  { id: 561, name: "아그리콜라" },
  { id: 6550, name: "오딘을 위하여" },
  { id: 17007, name: "엔데버: 심해" },
  { id: 17524, name: "듄: 임페리움 - 봉기" },
  { id: 5890, name: "사이드" },
  { id: 9147, name: "여명의 제국 (4판)" },
  { id: 395, name: "르아브르" },
  { id: 13512, name: "카네기" },
  { id: 14443, name: "헤게모니" },
  { id: 5963, name: "리스보아" },
  { id: 20867, name: "니폰: 자이바츠" },
  { id: 16927, name: "혁신의 시대" },
  { id: 77, name: "촐킨: 마야의 달력" },
  { id: 2256, name: "카베르나: 동굴 속 농부들" },
  { id: 10349, name: "테인티드 그레일: 아발론의 몰락" },
  { id: 7362, name: "위대한 로렌초" },
  { id: 4255, name: "스컬킹" },
  { id: 8735, name: "클랜 오브 칼레도니아" },
  { id: 15960, name: "인벤션: 아이디어의 진화" },
  { id: 13426, name: "스페이스 크루" },
  { id: 29, name: "트라야누스" },
  { id: 4658, name: "갤러리스트" },
  { id: 17208, name: "갤럭틱 크루즈" },
  { id: 16914, name: "그레이트 웨스턴 트레일: 뉴질랜드" },
  { id: 534, name: "반지 전쟁 (2판)" },
  { id: 450, name: "파워 그리드" },
  { id: 13341, name: "아르낙의 잊혀진 유적" },
  { id: 6954, name: "벚꽃 내리는 시대에 결투를" },
  { id: 4701, name: "트릭케리언: 레전드 오브 일루전" },
  { id: 14977, name: "그레이트 웨스턴 트레일 (2판)" },
  { id: 13486, name: "듄: 임페리움" },
  { id: 6121, name: "비뉴스 디럭스 에디션" },
  { id: 4357, name: "알케미스트" },
  { id: 19592, name: "반지의 제왕: 가운데땅에서의 대결" },
  { id: 10, name: "안드로이드: 넷러너" },
  { id: 78, name: "테라 미스티카" },
  { id: 7241, name: "그레이트 웨스턴 트레일" },
  { id: 17447, name: "뉴클리엄" },
  { id: 10647, name: "에이언즈 엔드" },
  { id: 2014, name: "도미니언: 장막뒤의 사람들" },
  { id: 591, name: "도미니언", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2024/02/06/1707147614478933_lg_w300.jpg", aliases: ["Dominion"] },
  { id: 9450, name: "루트" },
  { id: 13425, name: "팬데믹 레거시: 시즌 0" },
  { id: 7035, name: "언더다크의 폭군들" },
  { id: 3120, name: "마작" },
  { id: 969, name: "텔레스트레이션", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy/2021/02/08/1612776506-940790_w300.jpg", aliases: ["Telestrations"] },
  { id: 4681, name: "마르코 폴로" },
  { id: 682, name: "라스베가스" },
  { id: 9909, name: "네메시스" },
  { id: 17276, name: "백로성" },
  { id: 17089, name: "스카이 팀" },
  { id: 238, name: "케일러스" },
  { id: 6941, name: "요코하마" },
  { id: 13332, name: "행성 X를 찾아서" },
  { id: 20025, name: "섀클턴 베이스" },
  { id: 15664, name: "시계탑에 흐른 피" },
  { id: 9757, name: "테오티우아칸: 신들의 도시" },
  { id: 14167, name: "딥 씨 크루" },
  { id: 523, name: "레지스탕스: 아발론", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy/2022/01/02/1641052726-191444_w300.jpg", aliases: ["The Resistance: Avalon"] },
  { id: 10793, name: "반지의 제왕: 가운데땅 여정" },
  { id: 5712, name: "푸드 체인 거물" },
  { id: 14064, name: "다윈의 여정" },
  { id: 12900, name: "글룸헤이븐: 사자의 턱" },
  { id: 16753, name: "남티그리스의 학자" },
  { id: 19507, name: "서부 탐험대" },
  { id: 2501, name: "콩코르디아" },
  { id: 478, name: "티츄" },
  { id: 11169, name: "에이지 오브 스팀" },
  { id: 18328, name: "전지적 추리 시점" },
  { id: 19722, name: "봄버스터즈" },
  { id: 174, name: "도미넌트 스피시즈" },
  { id: 274, name: "카탄" },
  { id: 135, name: "카르카손" },
  { id: 2061, name: "루미큐브" },
  { id: 8223, name: "센추리: 향신료의 길" },
  { id: 12, name: "티켓 투 라이드" },
  { id: 4368, name: "패치워크", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/12/15/1671104990135322_lg_w300.jpg", aliases: ["패치워크: 조각보", "Patchwork"] },
  { id: 3979, name: "카멜업" },
  { id: 3667, name: "기차섬" },
  { id: 16047, name: "오토배틀 챌린저스!" },
  { id: 3565, name: "미니빌" },
  { id: 5738, name: "렉시오" },
  { id: 224, name: "아임 더 보스!" },
  { id: 5270, name: "사무라이" },
  { id: 3764, name: "이스탄불" },
  { id: 178, name: "티켓 투 라이드: 유럽" },
  { id: 4062, name: "노팅엄의 지방관" },
  { id: 199, name: "세트", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/20/1642675385793181_lg_w300.jpg", aliases: ["Set"] },
  { id: 968, name: "위대한 달무티", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/12/164192202871398_lg_w300.jpg", aliases: ["The Great Dalmuti"] },
  { id: 910, name: "시타델" },
  { id: 3975, name: "티켓 투 라이드: 10주년 기념" },
  { id: 19124, name: "하모니즈" },
  { id: 518, name: "하나비" },
  { id: 1175, name: "우봉고" },
  { id: 535, name: "보난자" },
  { id: 4370, name: "맹그로비아" },
  { id: 6326, name: "노 땡스 신판" },
  { id: 7328, name: "사그라다", coverImage: "https://img.boardlife.co.kr/data/photo/2026/02/09/1770623610-690238_w300.jpg", aliases: ["Sagrada"] },
  { id: 9032, name: "아줄" },
  { id: 563, name: "카후나" },
  { id: 15883, name: "스플렌더 대결" },
  { id: 18277, name: "스플렌더: 포켓몬" },
  { id: 13386, name: "스플렌더 마블" },
  { id: 19277, name: "미들 에이지" },
  { id: 9270, name: "마제스티: 크라운 앤 킹덤" },
  { id: 5279, name: "바로니" },
  { id: 49, name: "본본스" },
  { id: 9561, name: "세일 어웨이" },
  // ── 유경님 보드라이프 라이브러리(69종, 2026-12-05 확인) ────────────────
  // 위에 이미 있던 8종(스플렌더·도미니언·텔레스트레이션·위대한 달무티·레지스탕스: 아발론·
  // 세트·사그라다·패치워크)은 위에서 박스 이미지를 채웠고, 나머지 61줄을 여기에 더했습니다.
  // 11304는 같은 게임번호에 다른 판본 이름이 둘(마이 드림 카페·페이퍼 사파리)이라 두 줄로 둡니다.
  { id: 197, name: "피츠", coverImage: "https://img.boardlife.co.kr/data/photo/2024/05/08/1715103971-561106_w300.jpg", aliases: ["Fits"] },
  { id: 357, name: "텀블링 다이스", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/04/28/1682621549893039_lg_w300.jpg", aliases: ["Tumblin\" Dice", "Tumblin' Dice"] },
  { id: 2223, name: "액션 가위바위보", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/02/19/1676789695818319_lg_w300.jpg", aliases: ["Action R.P.S"] },
  { id: 3571, name: "라바 369", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy/2014/03/10/1394456145-824610_w300.jpg", aliases: ["Larva 369"] },
  { id: 4213, name: "너도? 나도!", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/12/164192831198951_lg_w300.jpg", aliases: ["UNANIMO"] },
  { id: 4303, name: "슈퍼 라이노", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/15/1644936948096841_lg_w300.jpg", aliases: ["Rhino Hero"] },
  { id: 5437, name: "포테스타", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/11/27/1669549766794828_lg_w300.jpg", aliases: ["Pota Star"] },
  { id: 6989, name: "연어는 행복해", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/06/27/1656258400068608_lg_w300.jpg", aliases: ["Happy Salmon"] },
  { id: 7484, name: "스컬", coverImage: "https://img.boardlife.co.kr/data/photo/2024/03/12/1710180274-351751_w300.jpg", aliases: ["Skull"] },
  { id: 8188, name: "넘버 9", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/03/06/1646541614349124_lg_w300.jpg", aliases: ["NMBR 9"] },
  { id: 9177, name: "세이 와아왓?!", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/08/24/1692804990517727_lg_w300.jpg", aliases: ["Say Whaaat?!"] },
  { id: 9869, name: "플래닛", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy/2021/03/09/1615278426-590381_w300.jpg", aliases: ["Planet"] },
  { id: 11304, name: "마이 드림 카페", coverImage: "https://img.boardlife.co.kr/data/photo/2026/04/28/1777364898-319089_w300.jpg", aliases: ["Paper Safari"] },
  { id: 11304, name: "페이퍼 사파리", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/04/05/1680626795911307_lg_w300.jpg", aliases: ["Paper Safari"] },
  { id: 12896, name: "워드 캡처", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy_reg/2020/06/19/1592521310-211993_w300.jpg", aliases: ["Word Capture"] },
  { id: 14165, name: "알려줘 너의 TMI", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/08/1644296768663282_lg_w300.jpg", aliases: ["Top Secret"] },
  { id: 15017, name: "캐치 스케치", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy_reg/2021/11/12/1636651394-389170_w300.jpg", aliases: ["Catch Sketch"] },
  { id: 15703, name: "캐터펄트 킹덤: 충차와 둥근 성벽 확장", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/02/24/1677171221127978_lg_w300.jpg", aliases: ["Catapult Feud: Artificer's Tower Expansion"] },
  { id: 16006, name: "데이브레이크", coverImage: "https://img.boardlife.co.kr/data/photo/2024/10/05/1728066851-518074_w300.jpg", aliases: ["Daybreak"] },
  { id: 18671, name: "스피크이지", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2024/02/04/1707054733022519_lg_w300.jpg", aliases: ["Speakeasy"] },
  { id: 21472, name: "커피 러시: 테이크아웃", coverImage: "https://img.boardlife.co.kr/data/photo/2025/11/08/1762588936-27729_w300.jpg", aliases: ["Coffee Rush: Grab & Go"] },
  { id: 20838, name: "가든 러시", coverImage: "https://img.boardlife.co.kr/data/photo/2025/04/22/1745296956-705283_w300.jpg", aliases: ["Garden Rush"] },
  { id: 20595, name: "도블 자이언트", coverImage: "https://img.boardlife.co.kr/data/photo/2025/02/13/1739410561-791979_w300.jpg", aliases: ["Spot it!: Giant"] },
  { id: 20545, name: "마음의 실타래", coverImage: "https://img.boardlife.co.kr/data/photo/2025/01/09/1736399230-221327_w300.jpg", aliases: ["ITO: Classic"] },
  { id: 20497, name: "정고", coverImage: "https://img.boardlife.co.kr/data/photo/2026/07/23/1784790773-435861_w300.jpg", aliases: ["Jungo"] },
  { id: 19910, name: "플립 7", coverImage: "https://img.boardlife.co.kr/data/photo/2025/09/23/1758597623-583493_w300.jpg", aliases: ["Flip 7"] },
  { id: 18590, name: "스위스 사는 스미스씨", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2024/01/15/1705328436195279_lg_w300.jpg", aliases: ["Mr. Smith Living in Swiss"] },
  { id: 17639, name: "프라임 클라임", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/08/26/169303513764642_lg_w300.jpg", aliases: ["Prime Climb"] },
  { id: 16141, name: "워드캡처 티키타카", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/11/05/166757884508669_lg_w300.jpg", aliases: ["Word Capture Tiki-Taka"] },
  { id: 13229, name: "리네이처", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy/2021/02/03/1612343913-17572_w300.jpg", aliases: ["Renature"] },
  { id: 12473, name: "캘리코", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy/2021/01/21/1611206540-236776_w300.jpg", aliases: ["Calico"] },
  { id: 12352, name: "타코 캣 고트 치즈 피자", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/06/21/1687286142328488_lg_w300.jpg", aliases: ["Taco Cat Goat Cheese Pizza"] },
  { id: 12235, name: "루빅스 레이스", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy_reg/2020/02/21/1582268266-69616_w300.jpg", aliases: ["Rubik"] },
  { id: 12088, name: "5초 준다!", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy_reg/2019/11/29/1575036459-310817_w300.jpg", aliases: ["5 Second Rule"] },
  { id: 11908, name: "에코 링크", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2024/01/28/1706426989849959_lg_w300.jpg", aliases: ["Eco-Links"] },
  { id: 11322, name: "꼬치의 달인", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/24/1645642462266563_lg_w300.jpg", aliases: ["Kushi Express"] },
  { id: 10694, name: "만다라", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/03/05/1646415292961987_lg_w300.jpg", aliases: ["Mandala"] },
  { id: 9296, name: "뒤죽박죽 서커스", coverImage: "https://img.boardlife.co.kr/data/photo/2025/03/09/1741526744-586593_w300.jpg", aliases: ["Topito"] },
  { id: 8719, name: "포렛", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/09/08/1662570720863966_lg_w300.jpg", aliases: ["Il était une forêt"] },
  { id: 7698, name: "스틱스택", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/10/21/1697825161891170_lg_w300.jpg", aliases: ["Stick Stack"] },
  { id: 6838, name: "벼룩 서커스", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/04/04/168054460123903_lg_w300.jpg", aliases: ["Circus Flohcati"] },
  { id: 6557, name: "펭귄 파티", coverImage: "https://img.boardlife.co.kr/data/photo/2026/09/22/1790069101-cover6557-819081_w300.jpg", aliases: ["Penguin Party"] },
  { id: 5710, name: "포션 폭발", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/07/15/1689416859023148_lg_w300.jpg", aliases: ["Potion Explosion"] },
  { id: 5516, name: "코드네임", coverImage: "https://img.boardlife.co.kr/data/photo/2026/05/12/1778571985-527361_w300.jpg", aliases: ["Codenames"] },
  { id: 5487, name: "마헤", coverImage: "https://img.boardlife.co.kr/data/photo/2024/05/28/1716887678-252050_w300.jpg", aliases: ["Mahe"] },
  { id: 5040, name: "스트림스", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/04/28/1682682121528333_lg_w300.jpg", aliases: ["Streams"] },
  { id: 4687, name: "블리츠", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2023/03/20/1679243048475086_lg_w300.jpg", aliases: ["Blitz"] },
  { id: 3480, name: "슬리핑 퀸즈", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/11/06/166772764906762_lg_w300.jpg", aliases: ["Sleeping Queens"] },
  { id: 3458, name: "재치와 눈치", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy/2021/01/21/1611206681-433031_w300.jpg", aliases: ["Wits & Wagers Family"] },
  { id: 3423, name: "콘셉트", coverImage: "https://img.boardlife.co.kr/data/photo/2025/08/19/1755565579-122288_w300.jpg", aliases: ["Concept"] },
  { id: 3237, name: "젝스님트", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/12/164192365785581_lg_w300.jpg", aliases: ["6 nimmt!"] },
  { id: 3216, name: "우봉고 미니", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/20/1642678427949235_lg_w300.jpg", aliases: ["Ubongo Mini"] },
  { id: 3179, name: "꼬꼬미노", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/04/1643980232396568_lg_w300.jpg", aliases: ["Pickomino"] },
  { id: 2584, name: "코코너츠", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/17/1642355136537196_lg_w300.jpg", aliases: ["Coconuts"] },
  { id: 2145, name: "할리갈리", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/20/1645350272987784_lg_w300.jpg", aliases: ["Halli Galli"] },
  { id: 1734, name: "텀블링 몽키", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/10/14/1665689539427899_lg_w300.jpg", aliases: ["Tumblin' Monkeys"] },
  { id: 1031, name: "루핑루이", coverImage: "https://img.boardlife.co.kr/data/photo/2024/10/05/1728067840-574224_w300.jpg", aliases: ["Loopin' Louie"] },
  { id: 507, name: "도블", coverImage: "https://img.boardlife.co.kr/data/boardgame_strategy/2021/03/09/1615273557-692263_w300.jpg", aliases: ["Dobble"] },
  { id: 241, name: "치킨차차", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/02/03/1643882780743419_lg_w300.jpg", aliases: ["Chicken Cha Cha Cha"] },
  { id: 195, name: "나빗길", coverImage: "https://img.boardlife.co.kr/data/photo/2024/05/21/1716228186-147293_w300.jpg", aliases: ["Indigo"] },
  { id: 84, name: "팬데믹", coverImage: "https://img.boardlife.co.kr/wys2/swf_upload/2022/01/29/16434381802314_lg_w300.jpg", aliases: ["Pandemic"] },

];

/** 표에 적어 둔 다른 이름(원제·줄임말) → 게임번호 */
const BOARDLIFE_ALIASES: Record<string, number> = {
  splendor: 3516,
  splendorduel: 15883,
  rummikub: 2061,
  catan: 274,
  카탄의개척자: 274,
};

/**
 * 이름 비교용 정규화: 소문자로 바꾸고 공백·가운뎃점·콜론·괄호·따옴표·하이픈·!·'를 지운 뒤
 * 끝의 "보드게임"을 떼고 영문/숫자/한글만 남깁니다.
 * 예) "Splendor: 보드게임" → "splendor"
 */
export function normalizeGameTitle(t: string): string {
  const cleaned = t.toLowerCase().replace(/[^a-z0-9가-힣]/g, "");
  return cleaned.replace(/보드게임$/, "");
}

const BOARDLIFE_BY_NAME = (() => {
  const map = new Map<string, BoardlifeEntry>();
  for (const entry of BOARDLIFE_GAMES) {
    const key = normalizeGameTitle(entry.name);
    if (key && !map.has(key)) map.set(key, entry);
  }
  return map;
})();

/** 원제·다른 이름으로 찾기 (정확히 같은 이름만) — 이름이 같은 다른 게임이 있으면 이름 쪽을 먼저 씁니다. */
const BOARDLIFE_BY_ALIAS = (() => {
  const map = new Map<string, BoardlifeEntry>();
  for (const entry of BOARDLIFE_GAMES) {
    for (const alias of entry.aliases ?? []) {
      const key = normalizeGameTitle(alias);
      if (!key) continue;
      if (BOARDLIFE_BY_NAME.has(key)) continue; // 같은 이름의 게임이 있으면 별칭을 만들지 않습니다.
      if (!map.has(key)) map.set(key, entry);
    }
  }
  return map;
})();

/** 게임번호 → 표의 줄 (같은 번호가 여러 줄이면 첫 줄) */
const BOARDLIFE_BY_ID = (() => {
  const map = new Map<number, BoardlifeEntry>();
  for (const entry of BOARDLIFE_GAMES) {
    if (!map.has(entry.id)) map.set(entry.id, entry);
  }
  return map;
})();

/**
 * 게임 이름으로 표의 줄(게임번호·이름·박스 이미지)을 찾습니다. 못 찾으면 null.
 * 1) 표에 같은 이름이 있으면 그 줄
 * 2) 원제·다른 이름(aliases)이 같으면 그 줄
 * 3) 예전 별칭 표(BOARDLIFE_ALIASES)에 있으면 그 번호
 * 4) 이름이 서로 겹치면(예: "루미큐브 클래식" ⊃ "루미큐브") 더 구체적인 이름으로 찾습니다.
 *    단, 겹치고 남는 말에 숫자·영문이 있으면 다른 판(예: "우봉고 3D" ≠ "우봉고")으로 보고
 *    포함 매칭을 쓰지 않습니다. 그때는 null을 돌려주고 검색 링크로 넘깁니다.
 */
export function findBoardlifeEntry(title: string): BoardlifeEntry | null {
  const key = normalizeGameTitle(title);
  if (!key) return null;

  const exact = BOARDLIFE_BY_NAME.get(key);
  if (exact) return exact;

  const alias = BOARDLIFE_BY_ALIAS.get(key);
  if (alias) return alias;

  const legacyId = BOARDLIFE_ALIASES[key];
  if (legacyId) return BOARDLIFE_BY_ID.get(legacyId) ?? { id: legacyId, name: title.trim() };

  let best: { entry: BoardlifeEntry; start: number; length: number } | null = null;
  for (const [name, entry] of BOARDLIFE_BY_NAME) {
    if (name.length < 2) continue;
    const start = key.indexOf(name);
    if (start < 0) continue;
    const rest = key.slice(0, start) + key.slice(start + name.length);
    if (/[a-z0-9]/.test(rest)) continue; // 숫자·문자 접미사가 다르면 보수적으로 포기
    if (
      !best ||
      start < best.start ||
      (start === best.start && name.length > best.length)
    ) {
      // 앞에 붙는 말이 짧은 쪽 우선, 같으면 더 구체적인(긴) 이름 우선
      best = { entry, start, length: name.length };
    }
  }
  return best ? best.entry : null;
}

/** 게임 이름으로 보드라이프 게임번호를 찾습니다. 못 찾으면 null. */
export function findBoardlifeId(title: string): number | null {
  return findBoardlifeEntry(title)?.id ?? null;
}

/** 게임 이름으로 보드라이프 박스 이미지 주소를 찾습니다. 표에 없거나 이미지가 없으면 null. */
export function findBoardlifeCoverImage(title: string): string | null {
  return findBoardlifeEntry(title)?.coverImage ?? null;
}

/** 이름에 맞는 보드라이프 게임 페이지 주소. 표에 없으면 검색 링크로 넘깁니다. */
export function boardlifeGameUrl(title: string, fallbackSearchUrl?: string): string {
  const id = findBoardlifeId(title);
  if (id) return `https://boardlife.co.kr/game/${id}`;
  if (fallbackSearchUrl) return fallbackSearchUrl;
  return `https://boardlife.co.kr/search.php?query=${encodeURIComponent(title.trim())}`;
}

/** 게임번호만으로 게임 페이지 주소 만들기 */
export function boardlifeGameUrlById(id: number): string {
  return `https://boardlife.co.kr/game/${id}`;
}
