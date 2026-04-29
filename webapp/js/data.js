/* ===========================
   KorailON - 데이터 모듈
   역 정보, 열차 시간표, FAQ 등
   =========================== */

// 역 정보 데이터
const STATIONS = [
  { code: "0001", name: "서울역", line: "1호선·경부선·경의중앙선", lat: 37.5547, lng: 126.9707 },
  { code: "0002", name: "용산역", line: "1호선·경의중앙선", lat: 37.5299, lng: 126.9645 },
  { code: "0003", name: "영등포역", line: "1호선·경인선", lat: 37.5156, lng: 126.9074 },
  { code: "0004", name: "수원역", line: "1호선·분당선", lat: 37.2662, lng: 127.0001 },
  { code: "0005", name: "인천역", line: "1호선·수인분당선", lat: 37.4764, lng: 126.6174 },
  { code: "0006", name: "부산역", line: "경부선·동해선", lat: 35.1151, lng: 129.0407 },
  { code: "0007", name: "대전역", line: "경부선·호남선", lat: 36.3324, lng: 127.4346 },
  { code: "0008", name: "동대구역", line: "경부선·대구선", lat: 35.8792, lng: 128.6286 },
  { code: "0009", name: "광명역", line: "KTX", lat: 37.4154, lng: 126.8845 },
  { code: "0010", name: "천안아산역", line: "KTX·1호선", lat: 36.7948, lng: 127.1047 },
  { code: "0011", name: "대구역", line: "1호선·경부선", lat: 35.8768, lng: 128.5964 },
  { code: "0012", name: "동인천역", line: "1호선", lat: 37.4734, lng: 126.6313 },
  { code: "0013", name: "청량리역", line: "1호선·경의중앙선·경춘선", lat: 37.5805, lng: 127.0470 },
  { code: "0014", name: "안양역", line: "1호선", lat: 37.4008, lng: 126.9224 },
  { code: "0015", name: "평택역", line: "1호선", lat: 36.9906, lng: 127.0856 },
  { code: "0016", name: "오송역", line: "KTX·충북선", lat: 36.6214, lng: 127.0544 },
  { code: "0017", name: "익산역", line: "호남선·전라선", lat: 35.9551, lng: 126.9570 },
  { code: "0018", name: "전주역", line: "전라선", lat: 35.8175, lng: 127.1478 },
  { code: "0019", name: "목포역", line: "호남선", lat: 34.7910, lng: 126.3806 },
  { code: "0020", name: "여수엑스포역", line: "전라선", lat: 34.7439, lng: 127.7375 }
];

// 열차 유형
const TRAIN_TYPES = {
  KTX: { name: "KTX", color: "#E31837", icon: "🚄" },
  ITX: { name: "ITX-새마을", color: "#00A651", icon: "🚃" },
  MUGUNGHWA: { name: "무궁화호", color: "#0066B3", icon: "🚂" },
  COMMUTER: { name: "통근열차", color: "#8B5CF6", icon: "🚈" }
};

// 열차 스케줄 생성 함수
function generateTrainSchedules(stationName) {
  const types = ["KTX", "ITX", "MUGUNGHWA", "COMMUTER"];
  const destinations = {
    "서울역": ["부산", "대전", "광주", "목포", "전주", "강릉"],
    "용산역": ["익산", "목포", "여수", "순천", "광주"],
    "영등포역": ["수원", "천안", "대전", "부산"],
    "수원역": ["서울", "천안", "대전", "부산"],
    "부산역": ["서울", "대전", "동대구", "광명"],
    "대전역": ["서울", "부산", "익산", "광주"],
    "default": ["서울", "부산", "대전", "광주", "수원"]
  };

  const dests = destinations[stationName] || destinations["default"];
  const schedules = [];
  const now = new Date();

  for (let i = 0; i < 8; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    const dest = dests[Math.floor(Math.random() * dests.length)];
    const depHour = now.getHours() + Math.floor(i * 0.7);
    const depMin = Math.floor(Math.random() * 60);
    const delay = Math.random() > 0.75 ? Math.floor(Math.random() * 15) + 1 : 0;

    const trainNum = type === "KTX" ? `KTX-${100 + Math.floor(Math.random() * 200)}`
      : type === "ITX" ? `ITX-${1000 + Math.floor(Math.random() * 100)}`
      : type === "MUGUNGHWA" ? `무궁화${1300 + Math.floor(Math.random() * 200)}`
      : `통근${Math.floor(Math.random() * 50) + 1}`;

    schedules.push({
      trainNo: trainNum,
      trainType: type,
      departure: stationName,
      arrival: dest,
      departureTime: `${String(depHour % 24).padStart(2, "0")}:${String(depMin).padStart(2, "0")}`,
      delayMinutes: delay,
      status: delay === 0 ? "NORMAL" : "DELAYED"
    });
  }

  return schedules.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
}

// 편의시설 데이터
const FACILITIES = [
  { icon: "local_parking", name: "주차장", available: true },
  { icon: "wc", name: "화장실", available: true },
  { icon: "elevator", name: "엘리베이터", available: true },
  { icon: "accessible", name: "장애인시설", available: true },
  { icon: "luggage", name: "물품보관함", available: true },
  { icon: "local_cafe", name: "편의점/카페", available: true },
  { icon: "baby_changing_station", name: "수유실", available: false },
  { icon: "info", name: "안내센터", available: true }
];

// FAQ 데이터
const FAQ_DATABASE = [
  {
    keywords: ["환불", "취소", "수수료", "반환", "위약금"],
    answer: `**KTX/ITX 환불 수수료 안내**

• **출발 1일 전까지**: 수수료 없음 (무료 취소)
• **출발 당일~3시간 전**: 운임의 5%
• **출발 3시간 전~1시간 전**: 운임의 10%
• **출발 1시간 전~출발 시각**: 운임의 15%
• **출발 후**: 도착역 도착 전까지 운임의 15% (열차 내)

💡 *반환은 구입일 포함 7일 이내에 가능합니다.*`,
    source: "여객업무편람 제45조 (승차권 반환 위약금)"
  },
  {
    keywords: ["노선", "광역", "수도권", "호선", "경의", "경춘", "분당"],
    answer: `**수도권 광역철도 노선 안내**

🔵 **1호선**: 소요산 ↔ 인천/신창
🟢 **경의중앙선**: 문산 ↔ 지평
🟠 **경춘선**: 청량리 ↔ 춘천
🔴 **수인분당선**: 청량리 ↔ 인천
🟣 **경강선**: 판교 ↔ 여주
🟤 **서해선**: 소사 ↔ 원시

💡 *코레일톡 앱 또는 광역정보 홈페이지에서 상세 노선도를 확인할 수 있습니다.*`,
    source: "코레일 광역철도 노선 안내"
  },
  {
    keywords: ["분실물", "잃어버", "찾기", "유실물", "물건"],
    answer: `**분실물 접수 및 찾기 안내**

📞 **코레일 고객센터**: 1544-7788
🌐 **온라인 접수**: 코레일 홈페이지 > 고객서비스 > 유실물 센터

**절차:**
1. 하차 후 즉시 해당 역 고객센터에 신고
2. 열차번호, 좌석번호, 분실물 특징 전달
3. 온라인으로도 분실물 조회·접수 가능
4. 보관 기간: 접수일로부터 6개월

💡 *열차 내 분실물은 종착역 역무실에 인계됩니다.*`,
    source: "유실물 처리 규정"
  },
  {
    keywords: ["시간표", "운행", "시각", "배차", "간격", "첫차", "막차"],
    answer: `**열차 운행 시간표 확인 방법**

📱 **모바일**: 코레일톡 앱 > 승차권 예약 > 열차 조회
🌐 **웹사이트**: www.letskorail.com > 승차권 예약
☎️ **전화**: 1544-7788 (ARS 또는 상담원)

**광역철도 운행 시간:**
• 첫차: 05:00~05:30 (노선별 상이)
• 막차: 23:30~00:30 (노선별 상이)
• 배차 간격: 출퇴근 3~5분, 평시 7~15분

💡 *휴일/주말은 감축 운행될 수 있습니다.*`,
    source: "열차 운행 시각표 (2026년)"
  },
  {
    keywords: ["레일플러스", "교통카드", "카드", "발급", "충전"],
    answer: `**레일플러스 교통카드 안내**

레일플러스는 코레일이 발급하는 **전국 호환 교통카드**입니다.

🎫 **사용 가능 교통수단:**
• 광역철도, KTX, ITX-새마을
• 시내버스, 마을버스
• 도시철도 (지하철)

💳 **발급 방법:**
• 코레일 역 창구 (보증금 2,500원)
• 편의점 (CU, GS25)

💰 **충전 방법:**
• 역 창구, 자동충전기
• 편의점 충전
• 모바일 앱 충전

💡 *레일플러스 멤버십 가입 시 적립 혜택을 받을 수 있습니다.*`,
    source: "레일플러스 발급·관리 안내"
  },
  {
    keywords: ["AI", "에어", "인공지능", "챗봇", "에어파인더"],
    answer: `**코레일 AI 서비스 안내**

🤖 **에어(AIR: AI-Rail)**
코레일 직원용 AI 지식검색 시스템입니다.
• 사규, 내규, 업무편람 등 내부 문서를 자연어로 검색
• Q&A 방식으로 규정/행정 절차 빠르게 확인
• PC + 모바일오피스 앱에서 접속 가능
• 내부망에서 운영하여 정보 유출 위험 차단

🔍 **에어파인더(AI-Rail Finder)**
공공기관 최초 RAG/CAG 방식 선택형 AI 검색 시스템
• **RAG 방식**: 대량 문서에서 빠른 단서 검색 + 출처 제시
• **CAG 방식**: 특정 문서 심층 분석 + 문맥 반영 비교
• 부서별 데이터 분리 저장으로 보안 강화

💡 *코레일은 내부망 AI와 외부 AI(ChatGPT, Gemini)를 연계하는 하이브리드 플랫폼을 준비 중입니다.*`,
    source: "코레일 AI전략본부 보도자료 (2025~2026)"
  },
  {
    keywords: ["안전", "산업", "보건", "멀티모달"],
    answer: `**코레일 산업안전보건관리 시스템**

코레일은 **멀티모달 AI**를 공기업 최초로 안전분야에 도입했습니다.

📱 **주요 기능:**
• 위험성 평가, 작업계획서 작성, 안전교육 통합 관리
• 건강검진, 작업환경 측정 등 보건관리 일원화
• 웹·모바일로 실시간 관리 가능

🤖 **멀티모달 AI 활용:**
• 현장 사진 촬영 → AI가 안전 수칙/대책 자동 안내
• 객관적·과학적 데이터 기반 안전관리
• 중대재해처벌법 의무사항 실시간 모니터링

💡 *개인 경험에 의존하지 않는 일관된 현장 안전관리가 가능합니다.*`,
    source: "코레일 산업안전보건관리 시스템 보도자료"
  },
  {
    keywords: ["해커톤", "대회", "내일로"],
    answer: `**코레일 내일路 해커톤 2025**

🏆 **대회 개요:**
• 주제: "국민이 체감하는 AI 서비스로 혁신하다!"
• 기간: 2025.6.14~16 (3일간)
• 장소: 대전 엑스포 공원
• 참가: 대전·세종·충청 대학생, 기업인, 일반인 10팀

🥇 **대상 수상:**
"이번역은 코레일"팀 - '여행을 플레이하다–AI 마스코트와 함께하는 미션형 탐험'
→ 지역 마스코트 + AI + 게이미피케이션 결합 맞춤형 여행 앱

💡 *코레일은 발굴된 아이디어의 사업화를 적극 검토할 계획입니다.*`,
    source: "내일路 해커톤 2025 보도자료"
  }
];

// 안전 체크리스트 항목
const SAFETY_CHECKLIST = [
  { id: 1, title: "안전모 착용 확인", checked: false },
  { id: 2, title: "안전 장갑 착용 확인", checked: false },
  { id: 3, title: "작업 구역 표시 확인", checked: false },
  { id: 4, title: "비상 연락처 확인", checked: false },
  { id: 5, title: "소화기 위치 확인", checked: false },
  { id: 6, title: "안전 교육 이수 확인", checked: false },
  { id: 7, title: "장비 점검 완료 확인", checked: false },
  { id: 8, title: "위험 요소 사전 파악", checked: false }
];
