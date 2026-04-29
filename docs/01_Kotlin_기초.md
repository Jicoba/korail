# Kotlin 기초 - Java 개발자를 위한 핵심 가이드

> **목표**: Java/Spring 경험자가 Kotlin을 빠르게 이해하고 Android 앱 개발에 적용할 수 있도록 핵심 문법과 개념을 정리합니다.

---

## 1. Kotlin이란?

- **JetBrains**이 개발한 JVM 기반 프로그래밍 언어
- 2017년 Google이 **Android 공식 개발 언어**로 채택
- Java와 **100% 상호운용** 가능 (같은 JVM 위에서 동작)
- **간결성, Null 안전성, 함수형 프로그래밍** 지원이 핵심 장점

```kotlin
// Java 라이브러리를 그대로 사용 가능
import java.util.ArrayList
import java.time.LocalDateTime
```

---

## 2. 변수 선언: val vs var

```kotlin
val name: String = "양지호"    // val = 불변 (Java의 final)
var age: Int = 30              // var = 가변

// 타입 추론 지원
val company = "한국철도공사"    // String 자동 추론
var count = 0                  // Int 자동 추론
```

| Java | Kotlin |
|---|---|
| `final String name = "값";` | `val name = "값"` |
| `int age = 30;` | `var age = 30` |

---

## 3. Null 안전성 (핵심!)

```kotlin
// Null 불가 (기본)
var name: String = "코레일"
// name = null  // ❌ 컴파일 에러

// Null 허용 (? 추가)
var nickname: String? = "KTX"
nickname = null  // ✅ OK

// 안전 호출 연산자 (?.)
val length = nickname?.length  // null이면 null 반환

// 엘비스 연산자 (?:)
val len = nickname?.length ?: 0  // null이면 기본값 0

// 실무 예시: API 응답 null 처리
fun getTrainInfo(code: String?): String {
    val stationCode = code ?: return "역 코드 없음"
    return "역 코드: $stationCode"
}
```

---

## 4. 함수 선언

```kotlin
// 기본 함수
fun greet(name: String): String {
    return "안녕하세요, ${name}님!"
}

// 단일 표현식 함수
fun greet(name: String) = "안녕하세요, ${name}님!"

// 기본 매개변수 + 명명된 인자
fun connectServer(host: String, port: Int, timeout: Int = 3000) { }
connectServer(host = "10.0.0.1", port = 8080)
```

---

## 5. 클래스와 Data Class

```kotlin
// 기본 클래스 - 생성자가 헤더에 포함
class Train(val trainNo: String, var status: String) {
    fun display() = "열차번호: $trainNo, 상태: $status"
}

// Data Class (Lombok @Data 대체!) - equals/hashCode/toString/copy 자동 생성
data class Station(val code: String, val name: String, val line: String)

val station = Station("0001", "서울역", "1호선")
println(station)  // Station(code=0001, name=서울역, line=1호선)

// 구조 분해
val (code, name, line) = station
```

---

## 6. 컬렉션과 함수형 프로그래밍

```kotlin
val stations = listOf("서울", "용산", "영등포", "수원")

// 함수형 연산 체이닝
val result = stations
    .filter { it.length >= 2 }
    .map { "${it}역" }
    .sortedBy { it }
    .joinToString(", ")

// API 응답 데이터 가공 예시
data class TrainSchedule(val trainNo: String, val delay: Int)

val delayed = schedules
    .filter { it.trainNo.startsWith("KTX") && it.delay > 0 }
    .map { "${it.trainNo}: ${it.delay}분 지연" }
```

---

## 7. 확장 함수

기존 클래스를 수정하지 않고 함수를 추가할 수 있습니다.

```kotlin
fun String.isValidStationCode(): Boolean {
    return this.length == 4 && this.all { it.isDigit() }
}

"0001".isValidStationCode()  // true

fun Int.toDelayStatus(): String = when {
    this == 0 -> "정상 운행"
    this in 1..5 -> "약간 지연"
    else -> "심각한 지연"
}
```

---

## 8. 코루틴 - 비동기 처리 (Android 핵심)

```kotlin
import kotlinx.coroutines.*

// suspend 함수 - 비동기 작업 정의
suspend fun fetchTrainInfo(code: String): TrainInfo {
    return withContext(Dispatchers.IO) {
        api.getTrainInfo(code)  // IO 스레드에서 실행
    }
}

// ViewModel에서 사용
class TrainViewModel : ViewModel() {
    fun loadTrainInfo(code: String) {
        viewModelScope.launch {
            try {
                val info = fetchTrainInfo(code)
                _trainInfo.value = info
            } catch (e: Exception) {
                _error.value = e.message
            }
        }
    }
}
```

---

## 9. when 표현식 (switch 대체)

```kotlin
fun getLineName(num: Int) = when (num) {
    1 -> "1호선 (수도권 광역)"
    2 -> "2호선 (순환)"
    in 3..9 -> "${num}호선"
    else -> "알 수 없는 노선"
}

// 타입 체크
fun process(response: Any) = when (response) {
    is String -> "텍스트: $response"
    is Int -> "코드: $response"
    is List<*> -> "목록: ${response.size}건"
    else -> "알 수 없음"
}
```

---

## 10. Sealed Class & Enum

```kotlin
// Sealed Class - API 상태 관리
sealed class ApiResult<out T> {
    data class Success<T>(val data: T) : ApiResult<T>()
    data class Error(val message: String) : ApiResult<Nothing>()
    object Loading : ApiResult<Nothing>()
}

fun handleResult(result: ApiResult<List<Station>>) {
    when (result) {
        is ApiResult.Success -> showStations(result.data)
        is ApiResult.Error -> showError(result.message)
        is ApiResult.Loading -> showLoading()
    }
}

// Enum
enum class TrainType(val displayName: String) {
    KTX("KTX"), ITX("ITX-새마을"), MUGUNGHWA("무궁화호")
}
```

---

## 11. 스코프 함수

```kotlin
// let - null 체크 + 변환
stationName?.let { println("역: $it") }

// apply - 객체 초기화 (빌더 패턴 대체)
val train = Train().apply {
    trainNo = "KTX-101"
    departure = "서울역"
}

// also - 부수효과 (로깅)
val data = loadStations().also { println("${it.size}개 로드") }
```

---

## 핵심 요약표

| 항목 | Java | Kotlin |
|---|---|---|
| Null 처리 | `if (obj != null)` | `obj?.method()` / `obj ?: default` |
| 데이터 클래스 | Lombok / Record | `data class` |
| 비동기 | CompletableFuture | 코루틴 `suspend/launch` |
| Switch | switch-case | `when` 표현식 |
| Singleton | static + private 생성자 | `object` 키워드 |
| 세미콜론 | 필수 | 불필요 |

> 💡 **다음**: [02_Swift_기초.md](./02_Swift_기초.md)
