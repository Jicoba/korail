# Java 개발자 관점의 비교 분석: Java vs Kotlin vs Swift

> **목표**: Java/Spring 경험을 기반으로 Kotlin과 Swift가 어떻게 다르고, 어떤 점이 유사한지를 한눈에 비교하여 빠른 학습 전환을 돕습니다.

---

## 1. 전체 비교 요약표

| 항목 | Java | Kotlin | Swift |
|---|---|---|---|
| **플랫폼** | JVM (서버, Android) | JVM (Android 중심) | Apple (iOS/macOS) |
| **타입 시스템** | 정적 타입 | 정적 타입 + 타입 추론 | 정적 타입 + 타입 추론 |
| **Null 처리** | NPE 런타임 발생 | 컴파일 타임 방지 (`?`) | 컴파일 타임 방지 (`Optional`) |
| **세미콜론** | 필수 | 불필요 | 불필요 |
| **변수 선언** | `String x = "값";` | `val x = "값"` | `let x = "값"` |
| **함수 선언** | `String fn(String s)` | `fun fn(s: String): String` | `func fn(s: String) -> String` |
| **상속** | `extends` | `:` | `:` |
| **인터페이스** | `interface` | `interface` | `protocol` |
| **패키지 관리** | Maven/Gradle | Gradle | SPM/CocoaPods |
| **비동기** | Thread/CompletableFuture | Coroutine | async/await |
| **빌드 도구** | Gradle/Maven | Gradle | Xcode Build |

---

## 2. 문법 비교: 같은 기능 3가지 언어로

### 2.1 변수 선언
```java
// Java
final String name = "양지호";
int count = 0;
String nickname = null;  // NPE 위험
```
```kotlin
// Kotlin
val name = "양지호"       // 불변
var count = 0             // 가변
var nickname: String? = null  // Null 안전
```
```swift
// Swift
let name = "양지호"       // 불변
var count = 0             // 가변
var nickname: String? = nil   // Null 안전
```

### 2.2 데이터 클래스
```java
// Java - 수십 줄 (또는 Lombok @Data)
public class Station {
    private final String code;
    private final String name;
    
    public Station(String code, String name) {
        this.code = code; this.name = name;
    }
    public String getCode() { return code; }
    public String getName() { return name; }
    @Override public String toString() { ... }
    @Override public boolean equals(Object o) { ... }
    @Override public int hashCode() { ... }
}
```
```kotlin
// Kotlin - 1줄
data class Station(val code: String, val name: String)
```
```swift
// Swift - 2줄
struct Station {
    let code: String; let name: String
}
```

### 2.3 Null 안전 처리
```java
// Java - if로 매번 체크
if (station != null && station.getName() != null) {
    System.out.println(station.getName().length());
}
```
```kotlin
// Kotlin - 안전 호출 체이닝
println(station?.name?.length ?: 0)
```
```swift
// Swift - 옵셔널 체이닝
print(station?.name?.count ?? 0)
```

### 2.4 리스트 처리
```java
// Java (Stream API)
List<String> result = stations.stream()
    .filter(s -> s.length() >= 2)
    .map(s -> s + "역")
    .sorted()
    .collect(Collectors.toList());
```
```kotlin
// Kotlin
val result = stations
    .filter { it.length >= 2 }
    .map { "${it}역" }
    .sorted()
```
```swift
// Swift
let result = stations
    .filter { $0.count >= 2 }
    .map { "\($0)역" }
    .sorted()
```

### 2.5 비동기 처리
```java
// Java
CompletableFuture.supplyAsync(() -> fetchData())
    .thenAccept(data -> updateUI(data))
    .exceptionally(e -> { handleError(e); return null; });
```
```kotlin
// Kotlin (코루틴)
viewModelScope.launch {
    try {
        val data = fetchData()  // suspend 함수
        updateUI(data)
    } catch (e: Exception) {
        handleError(e)
    }
}
```
```swift
// Swift (async/await)
Task {
    do {
        let data = try await fetchData()
        updateUI(data)
    } catch {
        handleError(error)
    }
}
```

### 2.6 네트워크 API 호출
```java
// Java (Spring RestTemplate)
RestTemplate restTemplate = new RestTemplate();
StationInfo info = restTemplate.getForObject(
    "https://api.example.com/station/{code}", 
    StationInfo.class, "0001"
);
```
```kotlin
// Kotlin (Retrofit)
interface ApiService {
    @GET("station/{code}")
    suspend fun getStation(@Path("code") code: String): StationInfo
}
val info = apiService.getStation("0001")
```
```swift
// Swift (URLSession)
let url = URL(string: "https://api.example.com/station/0001")!
let (data, _) = try await URLSession.shared.data(from: url)
let info = try JSONDecoder().decode(StationInfo.self, from: data)
```

---

## 3. 아키텍처 비교

### 서버(Spring) vs 모바일(Android/iOS)

```
┌─────────────────────────────────────────────────────────┐
│                    Spring (서버)                         │
│  Controller → Service → Repository → DB                 │
│  (요청 처리)  (비즈니스)  (데이터접근)  (저장소)           │
└─────────────────────────────────────────────────────────┘
                        ↕ API 통신
┌─────────────────────────────────────────────────────────┐
│              Android / iOS (모바일)                       │
│  View → ViewModel → Repository → API/LocalDB            │
│  (화면)  (상태관리)   (데이터접근)  (서버/로컬)            │
└─────────────────────────────────────────────────────────┘
```

| Spring MVC | Android MVVM | iOS MVVM |
|---|---|---|
| Controller | Activity/Composable | View (SwiftUI) |
| Service | ViewModel | ViewModel (ObservableObject) |
| Repository | Repository | Service/Repository |
| JPA Entity | Room Entity | CoreData Entity |
| RestTemplate | Retrofit | URLSession |
| application.yml | build.gradle | Info.plist |

---

## 4. Java 개발자가 주의할 점

### Kotlin 전환 시
1. **세미콜론 제거** - 습관적으로 붙이지 않도록
2. **val 우선 사용** - var보다 val을 먼저 고려
3. **Null 타입 구분** - `String`과 `String?`은 다른 타입
4. **data class 활용** - Lombok 없이 깔끔한 DTO
5. **코루틴 학습** - Thread 대신 코루틴으로 비동기 처리
6. **확장 함수** - 유틸 클래스 대신 확장 함수 활용

### Swift 전환 시
1. **let/var** 구분 (val/var과 동일 개념)
2. **guard let** 패턴 익히기 (early return)
3. **struct vs class** - Swift에서는 struct를 더 많이 사용
4. **protocol** = interface + 확장 가능
5. **\()** 문자열 보간 (Java의 String.format, Kotlin의 ${} 대응)
6. **@Published** + **@StateObject** 상태 관리 패턴

---

## 5. 개발 환경 비교

| 항목 | Java/Spring | Android | iOS |
|---|---|---|---|
| IDE | IntelliJ / Eclipse | Android Studio | Xcode |
| 빌드 | Gradle/Maven | Gradle | Xcode Build |
| 실행 | 서버 기동 | 에뮬레이터/실기기 | 시뮬레이터/실기기 |
| 디버깅 | 브레이크포인트 | Logcat + 브레이크포인트 | Console + 브레이크포인트 |
| 배포 | WAR/JAR 배포 | APK/AAB → Play Store | IPA → App Store |
| 테스트 | JUnit, Mockito | JUnit, Espresso | XCTest |
| CI/CD | Jenkins, GitHub Actions | 동일 | Fastlane, Xcode Cloud |
| 필요 OS | Windows/Mac/Linux | Windows/Mac/Linux | **Mac 전용** |

---

## 6. 코레일 직무 관점 역량 매핑

```
┌───────────────────────────────────────────────┐
│           기존 역량 (Java/Spring)               │
│  ✅ 서버 개발, API 설계, DB 연동               │
│  ✅ Linux 서버 운영, 배치 관리                  │
│  ✅ 형상관리(Git), 배포, 장애 대응             │
└───────────────┬───────────────────────────────┘
                │ 확장
┌───────────────▼───────────────────────────────┐
│          신규 역량 (Kotlin/Swift)               │
│  📱 Android 네이티브 앱 (Kotlin)               │
│  📱 iOS 네이티브 앱 (Swift)                    │
│  🔗 모바일 ↔ 서버 API 연동                    │
│  🤖 AI 서비스 연계 (에어, 에어파인더)           │
│  📊 공공데이터 API 활용                        │
└───────────────────────────────────────────────┘
```

### 면접에서 어필 가능한 포인트
1. **"서버 + 모바일 양쪽을 이해하는 풀스택 역량"**
   - 기존: Java/Spring 서버 → 신규: Kotlin/Swift 모바일
   - API를 만드는 쪽과 호출하는 쪽 모두 경험

2. **"공공데이터 활용 실무 경험 확장"**
   - 기존: API Gateway 연계, Open API 수집 → 신규: 모바일에서 직접 API 호출

3. **"코레일 AI 전략 이해와 실천"**
   - 에어(AIR), 에어파인더의 구조 이해
   - AI 챗봇을 직접 모바일에 구현해본 경험

---

## 7. 학습 우선순위 권장

```
1순위: Kotlin + Android → 실제 앱 개발 (Windows에서 가능)
2순위: Swift 문법 학습 → iOS 앱 구조 이해 (Mac 없어도 문법은 학습 가능)
3순위: iOS 앱 개발 → Mac이 있다면 진행 (없으면 2순위까지만)
```

> **핵심**: Java를 알면 Kotlin은 1~2주, Swift는 2~3주면 기본 앱을 만들 수 있습니다.
> 문법은 매우 유사하며, 차이점은 주로 **플랫폼 API**와 **UI 프레임워크**에 있습니다.
