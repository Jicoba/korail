# KorailON (코레일온) - 광역철도 AI 도우미 앱 설계서

---

## 1. 앱 개요

### 1.1 앱 이름
**KorailON (코레일온)** - "코레일을 켜다 / 코레일과 연결되다"

### 1.2 목적
- 광역철도 이용자에게 실시간 운행정보, AI 기반 안내, 현장 안전 관리 기능을 제공
- 코레일의 AI 전략(에어, 에어파인더, 해커톤)과 직결되는 실용적 서비스 구현
- Kotlin(Android) + Swift(iOS) 네이티브 앱 개발 역량 시연

### 1.3 타겟 사용자
- **1차**: 광역철도 이용 승객 (운행정보, AI 도우미)
- **2차**: 코레일 현장 직원 (안전리포트)

---

## 2. 시스템 아키텍처

```
┌─────────────────────────────────────────────────────┐
│                    사용자 (모바일)                     │
│         Android (Kotlin) / iOS (Swift)               │
└────────────────────┬────────────────────────────────┘
                     │ HTTPS
┌────────────────────▼────────────────────────────────┐
│                 외부 API 연계                         │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ 공공데이터포털 │  │ 코레일 Open  │  │ AI 서비스  │  │
│  │ (data.go.kr) │  │    API       │  │ (ChatGPT) │  │
│  │ - 열차운행정보│  │ - 역정보     │  │ - 챗봇    │  │
│  │ - 역 편의시설│  │ - 혼잡도     │  │ - FAQ     │  │
│  └──────────────┘  └──────────────┘  └───────────┘  │
└─────────────────────────────────────────────────────┘
```

### 2.1 아키텍처 패턴: MVVM + Repository

```
View (UI)
  ↕ 상태 관찰 (StateFlow / @Published)
ViewModel (비즈니스 로직 + 상태 관리)
  ↕
Repository (데이터 소스 추상화)
  ↕           ↕
Remote API    Local DB
(Retrofit)    (Room/CoreData)
```

---

## 3. 화면 설계

### 3.1 탭 구조 (Bottom Navigation)

```
┌─────────────────────────────────────┐
│                                     │
│           [화면 콘텐츠 영역]          │
│                                     │
│                                     │
│                                     │
├─────────┬───────────┬───────────────┤
│ 🚆      │ 🤖        │ ⚠️            │
│ 운행정보 │ AI도우미   │ 안전리포트     │
└─────────┴───────────┴───────────────┘
```

---

### 3.2 Tab 1: 운행정보 (🚆)

#### 화면 구성
```
┌─────────────────────────────────┐
│  🔍 역 검색                      │
│  ┌───────────────────────────┐  │
│  │ 서울역 검색...              │  │
│  └───────────────────────────┘  │
│                                 │
│  📍 즐겨찾기 역                  │
│  ┌───────────────────────────┐  │
│  │ ⭐ 서울역  │  ⭐ 수원역     │  │
│  └───────────────────────────┘  │
│                                 │
│  🚆 실시간 열차 정보             │
│  ┌───────────────────────────┐  │
│  │ KTX-101  서울→부산  정상   │  │
│  │ 무궁화203 서울→천안  5분지연│  │
│  │ ITX-새마을 서울→신창 정상   │  │
│  └───────────────────────────┘  │
│                                 │
│  🏢 역 편의시설                  │
│  ┌───────────────────────────┐  │
│  │ 🅿 주차장 │ 🚻 화장실      │  │
│  │ 🛗 엘리베이터│ ♿ 장애인시설 │  │
│  └───────────────────────────┘  │
│                                 │
│  📊 혼잡도                       │
│  ┌───────────────────────────┐  │
│  │ ████████░░ 여유 (78%)      │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

#### 데이터 모델
```kotlin
// Android (Kotlin)
data class StationInfo(
    val stationCode: String,
    val stationName: String,
    val line: String,
    val facilities: List<Facility>,
    val congestionLevel: Int  // 0~100
)

data class TrainSchedule(
    val trainNo: String,
    val trainType: TrainType,  // KTX, ITX, 무궁화
    val departure: String,
    val arrival: String,
    val departureTime: String,
    val arrivalTime: String,
    val delayMinutes: Int,
    val status: TrainStatus    // 정상, 지연, 운휴
)

enum class TrainType { KTX, ITX, MUGUNGHWA, COMMUTER }
enum class TrainStatus { NORMAL, DELAYED, SUSPENDED }
```

```swift
// iOS (Swift)
struct StationInfo: Codable, Identifiable {
    let id = UUID()
    let stationCode: String
    let stationName: String
    let line: String
    let facilities: [Facility]
    let congestionLevel: Int
}

struct TrainSchedule: Codable, Identifiable {
    let id = UUID()
    let trainNo: String
    let trainType: TrainType
    let departure: String
    let arrival: String
    let departureTime: String
    let arrivalTime: String
    let delayMinutes: Int
    let status: TrainStatus
}
```

#### API 연동
```
GET /1613000/TrainInfoService/getSttnAcctoTrainInfo
Parameters:
  - serviceKey: API 인증키
  - depPlaceId: 출발역 코드
  - arrPlaceId: 도착역 코드
  - depPlandTime: 출발일
Response: XML/JSON 열차 운행정보
```

---

### 3.3 Tab 2: AI 도우미 (🤖)

#### 화면 구성
```
┌─────────────────────────────────┐
│  🤖 코레일 AI 도우미             │
│                                 │
│  ┌───────────────────────────┐  │
│  │ 🤖 안녕하세요! 코레일 AI    │  │
│  │    도우미입니다. 무엇을     │  │
│  │    도와드릴까요?            │  │
│  └───────────────────────────┘  │
│                                 │
│  ┌───────────────────────────┐  │
│  │ 빠른 질문:                  │  │
│  │ [환불 규정] [노선 안내]     │  │
│  │ [분실물 접수] [운행 시간표]  │  │
│  └───────────────────────────┘  │
│                                 │
│  👤 KTX 환불 수수료가            │
│     어떻게 되나요?              │
│                                 │
│  ┌───────────────────────────┐  │
│  │ 🤖 KTX 환불 수수료 안내:    │  │
│  │                             │
│  │ • 출발 1일 전: 무료         │  │
│  │ • 출발 3시간 전: 5%         │  │
│  │ • 출발 1시간 전: 10%        │  │
│  │ • 출발 후: 반환 불가        │  │
│  │                             │
│  │ 📎 출처: 여객업무편람        │  │
│  └───────────────────────────┘  │
│                                 │
│  ┌────────────────────┐ [전송]  │
│  │ 메시지를 입력하세요... │       │
│  └────────────────────┘         │
└─────────────────────────────────┘
```

#### 데이터 모델
```kotlin
data class ChatMessage(
    val id: String = UUID.randomUUID().toString(),
    val content: String,
    val sender: MessageSender,  // USER, BOT
    val timestamp: Long = System.currentTimeMillis(),
    val source: String? = null  // 출처 정보
)

enum class MessageSender { USER, BOT }

// 빠른 질문 카테고리
enum class QuickQuestion(val displayText: String, val query: String) {
    REFUND("환불 규정", "KTX 환불 수수료를 알려주세요"),
    ROUTE("노선 안내", "수도권 광역철도 노선을 알려주세요"),
    LOST("분실물 접수", "열차 내 분실물 접수는 어떻게 하나요"),
    SCHEDULE("운행 시간표", "열차 운행 시간표를 확인하고 싶습니다")
}
```

#### AI 응답 처리 구조
```
사용자 입력
  ↓
1차: 로컬 FAQ 매칭 (키워드 기반)
  → 매칭 성공 → 즉시 응답 (오프라인에서도 동작)
  ↓ 매칭 실패
2차: AI API 호출 (OpenAI API 등)
  → 코레일 컨텍스트 포함 프롬프트로 질의
  → 응답 + 출처 정보 함께 표시
```

#### 로컬 FAQ 데이터
```kotlin
val faqDatabase = listOf(
    FAQ(
        keywords = listOf("환불", "취소", "수수료", "반환"),
        answer = "KTX 환불 수수료 안내:\n• 출발 1일 전: 무료\n• 출발 3시간 전: 5%\n...",
        source = "여객업무편람 제45조"
    ),
    FAQ(
        keywords = listOf("분실물", "잃어버린", "찾기"),
        answer = "분실물 접수 방법:\n1. 코레일 고객센터 1544-7788...",
        source = "고객서비스 안내"
    ),
    // ... 추가 FAQ
)
```

---

### 3.4 Tab 3: 안전리포트 (⚠️)

#### 화면 구성
```
┌─────────────────────────────────┐
│  ⚠️ 현장 안전리포트              │
│                                 │
│  ┌───────────────────────────┐  │
│  │     [📷 사진 촬영]         │  │
│  │   현장 사진을 촬영하세요    │  │
│  └───────────────────────────┘  │
│                                 │
│  📋 안전 체크리스트              │
│  ┌───────────────────────────┐  │
│  │ ☑ 안전모 착용 확인          │  │
│  │ ☑ 안전 장갑 착용 확인       │  │
│  │ ☐ 작업 구역 표시 확인       │  │
│  │ ☐ 비상 연락처 확인          │  │
│  │ ☐ 소화기 위치 확인          │  │
│  └───────────────────────────┘  │
│                                 │
│  📝 특이사항                     │
│  ┌───────────────────────────┐  │
│  │                             │  │
│  │ 3번 출구 계단 미끄러움      │  │
│  │ 주의 표지판 설치 필요       │  │
│  │                             │  │
│  └───────────────────────────┘  │
│                                 │
│  📍 위치: 서울역 3번 출구        │
│  🕐 시간: 2026-04-29 14:30     │
│                                 │
│  [📤 리포트 저장 및 공유]        │
└─────────────────────────────────┘
```

#### 데이터 모델
```kotlin
data class SafetyReport(
    val id: String = UUID.randomUUID().toString(),
    val photoPath: String?,
    val checklist: List<ChecklistItem>,
    val notes: String,
    val location: String,
    val timestamp: Long = System.currentTimeMillis(),
    val reporterName: String
)

data class ChecklistItem(
    val id: Int,
    val title: String,
    val isChecked: Boolean = false
)

// 기본 체크리스트 항목 (코레일 산업안전보건관리 시스템 참고)
val defaultChecklist = listOf(
    ChecklistItem(1, "안전모 착용 확인"),
    ChecklistItem(2, "안전 장갑 착용 확인"),
    ChecklistItem(3, "작업 구역 표시 확인"),
    ChecklistItem(4, "비상 연락처 확인"),
    ChecklistItem(5, "소화기 위치 확인"),
    ChecklistItem(6, "안전 교육 이수 확인"),
    ChecklistItem(7, "장비 점검 완료 확인"),
    ChecklistItem(8, "위험 요소 사전 파악")
)
```

---

## 4. API 설계

### 4.1 공공데이터포털 API

| API | 설명 | 엔드포인트 |
|---|---|---|
| 열차운행정보 | 실시간 열차 운행 현황 | `/TrainInfoService/getSttnAcctoTrainInfo` |
| 역 정보 | 역 코드, 이름, 위치 | `/TrainInfoService/getCtyAcctoTrainSttnList` |

### 4.2 앱 내부 API (로컬 처리)

| 기능 | 구현 방식 |
|---|---|
| FAQ 검색 | 로컬 키워드 매칭 (Room/CoreData) |
| 즐겨찾기 | 로컬 DB 저장 |
| 안전리포트 | 로컬 저장 + PDF/이미지 내보내기 |
| 채팅 기록 | 로컬 DB 저장 |

---

## 5. 기술 스택

### Android (Kotlin)
| 분류 | 라이브러리 |
|---|---|
| UI | Jetpack Compose + Material3 |
| 네비게이션 | Navigation Compose |
| 네트워크 | Retrofit2 + OkHttp + Gson |
| 로컬 DB | Room |
| 비동기 | Kotlin Coroutines + Flow |
| DI | Hilt |
| 이미지 | Coil |
| 카메라 | CameraX |

### iOS (Swift)
| 분류 | 프레임워크/라이브러리 |
|---|---|
| UI | SwiftUI + UIKit (카메라) |
| 네트워크 | URLSession (네이티브) |
| 로컬 DB | SwiftData / CoreData |
| 비동기 | async/await |
| 이미지 | Kingfisher |
| 카메라 | AVFoundation |

---

## 6. 개발 일정 (예시)

### Android 우선 개발 (2~3주)
| 주차 | 작업 내용 |
|---|---|
| 1주차 | 프로젝트 생성, MVVM 구조 세팅, Bottom Navigation 구현 |
| 1주차 | Tab1 운행정보 - 역 검색 + 공공데이터 API 연동 |
| 2주차 | Tab2 AI도우미 - 채팅 UI + 로컬 FAQ + AI API 연동 |
| 2주차 | Tab3 안전리포트 - 체크리스트 + 카메라 + 리포트 저장 |
| 3주차 | UI 다듬기, 테스트, 빌드 최적화, README 보완 |

### iOS 개발 (Mac 있을 경우 +2주)
| 주차 | 작업 내용 |
|---|---|
| 4주차 | SwiftUI 프로젝트 생성, 동일 구조 구현 |
| 5주차 | 3탭 기능 구현, 테스트 |

---

## 7. 코레일 보도자료와의 연계점

| 보도자료 | KorailON 기능 | 연계 포인트 |
|---|---|---|
| **에어(AIR)** | AI 도우미 탭 | 자연어 Q&A, 출처 제시, 모바일 접근성 |
| **에어파인더** | AI 도우미 탭 | RAG/CAG 방식 이해, 업무별 검색 최적화 |
| **해커톤** | 전체 앱 | AI + 공공데이터 기반 대국민 서비스 앱 |
| **산업안전보건** | 안전리포트 탭 | 멀티모달 AI, 현장 촬영 → 안전 수칙 안내 |

---

## 8. 면접 예상 질문 대비

### Q1. "모바일 개발 경험이 없는데 어떻게 이 직무를 수행할 수 있나요?"
> **A**: Java/Spring 기반의 서버 개발 경험을 토대로, 면접 준비 과정에서 Kotlin과 Swift를 직접 학습하고 KorailON이라는 앱을 개발했습니다. Kotlin은 같은 JVM 기반이라 빠르게 적응할 수 있었고, MVVM 패턴은 Spring MVC와 유사하여 아키텍처 이해에 큰 어려움이 없었습니다.

### Q2. "이 앱을 통해 무엇을 배웠나요?"
> **A**: 서버에서 API를 제공하는 입장에서, 모바일에서 API를 호출하는 소비자 관점도 경험했습니다. 이를 통해 광역정보 홈페이지와 모바일 앱의 API 연계 품질을 양쪽 관점에서 관리할 수 있는 역량을 갖추게 되었습니다.

### Q3. "코레일의 AI 전략에 대해 어떻게 생각하시나요?"
> **A**: 에어와 에어파인더를 통한 사내 지식검색, 해커톤을 통한 대국민 AI 서비스 발굴, 산업안전보건 분야의 멀티모달 AI 도입 등 코레일은 AI를 실질적 업무 효율화와 안전 강화에 적용하고 있다고 생각합니다. 특히 내부망과 외부망을 연계하는 하이브리드 플랫폼 구축은 공공기관의 보안 요건을 충족하면서도 AI 활용도를 높이는 좋은 전략이라고 생각합니다.
