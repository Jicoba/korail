# 🚆 KorailON (코레일온) - 광역철도 AI 도우미

> 한국철도공사(코레일) Web·App 개발 직무 면접 대비 프로젝트  
> Kotlin(Android) + Swift(iOS)를 활용한 모바일 앱 개발 및 학습 저장소

---

## 📋 프로젝트 소개

Java/Spring 기반의 서버 개발 역량을 보유한 상태에서, **Kotlin/Swift 모바일 앱 개발 역량**을 확장하기 위한 학습 및 개발 프로젝트입니다.

코레일이 추진 중인 **AI 전략**(에어, 에어파인더, 해커톤, 산업안전보건 시스템)과 직결되는 기능을 설계·구현하여, 면접에서 **실무 적용 역량**을 증명합니다.

---

## 📱 앱 기능 (3탭 구조)

| 탭 | 기능 | 핵심 기술 |
|---|---|---|
| 🚆 **운행정보** | 실시간 열차 운행/혼잡도/편의시설 정보 | 공공데이터 API 연동 |
| 🤖 **AI 도우미** | 철도 이용 안내 AI 챗봇 | 로컬 FAQ + AI API |
| ⚠️ **안전리포트** | 현장 안전 체크리스트 및 리포트 생성 | 카메라, 로컬 저장 |

---

## 📂 프로젝트 구조

```
korail/
├── docs/                           # 📚 학습 자료
│   ├── 01_Kotlin_기초.md           # Kotlin 핵심 문법
│   ├── 02_Swift_기초.md            # Swift 핵심 문법
│   ├── 03_Android_개발가이드.md     # Android 앱 개발 기초
│   ├── 04_iOS_개발가이드.md         # iOS 앱 개발 기초
│   └── 05_비교분석_Java와의차이.md   # Java/Kotlin/Swift 비교
├── design/                         # 📐 설계 문서
│   └── KorailON_설계서.md          # 앱 아키텍처, 화면, API 설계
├── android/                        # 📱 Android 프로젝트 (Kotlin)
│   └── KorailON/
├── ios/                            # 🍎 iOS 프로젝트 (Swift)
│   └── KorailON/
├── 양지호_직무수행계획.pdf
└── 양지호_추진실적.pdf
```

---

## 🛠 기술 스택

### Android
- **언어**: Kotlin
- **UI**: Jetpack Compose + Material3
- **아키텍처**: MVVM + Repository 패턴
- **네트워크**: Retrofit2
- **DB**: Room
- **비동기**: Kotlin Coroutines

### iOS
- **언어**: Swift
- **UI**: SwiftUI
- **아키텍처**: MVVM
- **네트워크**: URLSession (async/await)
- **DB**: SwiftData / CoreData

### 기존 역량 (서버)
- Java, Spring Boot, MyBatis
- Linux 서버 운영, API 연계
- Git 형상관리, 배포, 장애 대응

---

## 📖 학습 로드맵

```
1️⃣ Kotlin 문법 학습 → docs/01_Kotlin_기초.md
2️⃣ Swift 문법 학습 → docs/02_Swift_기초.md
3️⃣ Android 개발 이해 → docs/03_Android_개발가이드.md
4️⃣ iOS 개발 이해 → docs/04_iOS_개발가이드.md
5️⃣ 3개 언어 비교 → docs/05_비교분석_Java와의차이.md
6️⃣ 앱 설계 확인 → design/KorailON_설계서.md
7️⃣ Android 앱 개발 → android/KorailON
8️⃣ iOS 앱 개발 → ios/KorailON
```

---

## 🔗 코레일 연계점

| 코레일 동향 | 프로젝트 반영 |
|---|---|
| 에어(AIR) - AI 지식검색 | AI 도우미 탭 (자연어 Q&A, 출처 제시) |
| 에어파인더 - RAG/CAG 검색 | AI 응답 방식 설계 (FAQ 매칭 + AI 분석) |
| 해커톤 - AI 기반 앱 개발 | 공공데이터 + AI 활용 서비스 앱 |
| 산업안전보건 시스템 | 안전리포트 탭 (현장 촬영, 체크리스트) |

---

## 👤 개발자

**양지호**  
- Java/Spring 기반 웹서비스 개발 4년+
- 공공 SI 프로젝트 (나라장터, 국가일자리정보플랫폼 등)
- API 연계, 서버 운영, 형상관리 실무 경험
