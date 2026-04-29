# Swift 기초 - Java 개발자를 위한 핵심 가이드

> **목표**: Java/Spring 경험자가 Swift를 빠르게 이해하고 iOS 앱 개발의 기본 구조를 파악할 수 있도록 핵심 문법을 정리합니다.

---

## 1. Swift란?

- Apple이 2014년 발표한 **iOS/macOS 앱 개발 전용 언어**
- Objective-C를 대체하며 **안전성, 성능, 현대적 문법**을 강조
- **Xcode** IDE에서 개발 (Mac 필수)
- SwiftUI (선언형 UI) + UIKit (명령형 UI) 두 가지 UI 프레임워크 지원

### Kotlin과의 유사점
Swift와 Kotlin은 문법이 매우 유사합니다. Kotlin을 먼저 학습하면 Swift 적응이 빠릅니다.

---

## 2. 변수 선언: let vs var

```swift
let name: String = "양지호"    // let = 불변 (Kotlin의 val)
var age: Int = 30              // var = 가변

// 타입 추론
let company = "한국철도공사"
var count = 0
```

| Kotlin | Swift |
|---|---|
| `val name = "값"` | `let name = "값"` |
| `var age = 30` | `var age = 30` |

---

## 3. 옵셔널 (Optional) - Null 안전성

Swift도 Kotlin처럼 **null 안전성**을 언어 차원에서 지원합니다. (Swift에서 null은 `nil`)

```swift
// 옵셔널 타입 (? 추가)
var nickname: String? = "KTX"
nickname = nil  // ✅ OK

// 옵셔널 바인딩 (if let)
if let name = nickname {
    print("이름: \(name)")
} else {
    print("이름 없음")
}

// guard let (early return 패턴)
func getTrainInfo(code: String?) -> String {
    guard let stationCode = code else {
        return "역 코드 없음"
    }
    return "역 코드: \(stationCode)"
}

// nil 병합 연산자 (??) = Kotlin의 ?:
let len = nickname?.count ?? 0

// 옵셔널 체이닝 (?.)
let length = nickname?.count  // nil이면 nil 반환
```

| Kotlin | Swift |
|---|---|
| `val x: String? = null` | `var x: String? = nil` |
| `x?.length` | `x?.count` |
| `x ?: "기본값"` | `x ?? "기본값"` |

---

## 4. 문자열 보간

```swift
let name = "양지호"
let company = "한국철도공사"

// \() 사용 (Kotlin은 ${})
let message = "안녕하세요, \(name)님! \(company)에 오신 것을 환영합니다."

// 여러 줄 문자열
let multiLine = """
    이름: \(name)
    소속: \(company)
    직급: 사무영업5급
    """
```

---

## 5. 함수 선언

```swift
// 기본 함수
func greet(name: String) -> String {
    return "안녕하세요, \(name)님!"
}

// 인자 레이블 (Swift 특유의 기능)
func connect(to host: String, onPort port: Int) {
    print("\(host):\(port) 연결")
}
connect(to: "10.0.0.1", onPort: 8080)

// 기본 매개변수
func createUser(name: String, role: String = "일반") {
    print("\(name) - \(role)")
}

// 클로저 (Lambda)
let stations = ["서울", "용산", "영등포"]
let filtered = stations.filter { $0.count >= 2 }  // $0 = 첫 번째 인자
```

| Kotlin | Swift |
|---|---|
| `fun greet(name: String): String` | `func greet(name: String) -> String` |
| `{ it.length }` | `{ $0.count }` |
| `(a, b) -> a + b` | `{ a, b in a + b }` |

---

## 6. 클래스와 구조체

### 클래스 (참조 타입)
```swift
class Train {
    var trainNo: String
    var status: String
    
    init(trainNo: String, status: String) {
        self.trainNo = trainNo
        self.status = status
    }
    
    func display() -> String {
        return "열차번호: \(trainNo), 상태: \(status)"
    }
}

let train = Train(trainNo: "KTX-101", status: "운행중")
```

### 구조체 (값 타입) - Swift에서 더 선호
```swift
struct Station {
    let code: String
    let name: String
    let line: String
}

// init 자동 생성!
let station = Station(code: "0001", name: "서울역", line: "1호선")
print(station.name)  // 서울역
```

> **핵심**: Swift에서는 데이터를 담는 용도로 **struct**(구조체)를 더 많이 사용합니다. (Kotlin의 `data class`와 유사)

---

## 7. 열거형 (Enum) - 강력한 기능

```swift
// 기본 Enum
enum TrainType: String {
    case ktx = "KTX"
    case itx = "ITX-새마을"
    case mugunghwa = "무궁화호"
}

// 연관값(Associated Values) - Swift만의 강력한 기능
enum ApiResult<T> {
    case success(T)
    case failure(String)
    case loading
}

func handleResult(_ result: ApiResult<[Station]>) {
    switch result {
    case .success(let data):
        showStations(data)
    case .failure(let message):
        showError(message)
    case .loading:
        showLoading()
    }
}
```

---

## 8. 프로토콜 (Protocol) = Java의 Interface

```swift
protocol Displayable {
    var displayName: String { get }
    func summary() -> String
}

struct Station: Displayable {
    let code: String
    let name: String
    
    var displayName: String {
        return "\(name) (\(code))"
    }
    
    func summary() -> String {
        return "역 정보: \(displayName)"
    }
}

// 프로토콜 확장 (기본 구현 제공)
extension Displayable {
    func summary() -> String {
        return displayName
    }
}
```

---

## 9. 컬렉션과 고차함수

```swift
let stations = ["서울", "용산", "영등포", "수원"]

// filter, map, sorted 체이닝
let result = stations
    .filter { $0.count >= 2 }
    .map { "\($0)역" }
    .sorted()
    .joined(separator: ", ")

// Dictionary
let stationMap: [String: String] = [
    "0001": "서울역",
    "0002": "용산역"
]

// compactMap - nil 필터링
let codes: [String?] = ["0001", nil, "0003"]
let validCodes = codes.compactMap { $0 }  // ["0001", "0003"]
```

---

## 10. 비동기 처리: async/await (Swift 5.5+)

```swift
// async 함수 정의
func fetchTrainInfo(code: String) async throws -> TrainInfo {
    let url = URL(string: "https://api.example.com/train/\(code)")!
    let (data, _) = try await URLSession.shared.data(from: url)
    return try JSONDecoder().decode(TrainInfo.self, from: data)
}

// 호출
Task {
    do {
        let info = try await fetchTrainInfo(code: "0001")
        print(info)
    } catch {
        print("에러: \(error)")
    }
}
```

| Kotlin | Swift |
|---|---|
| `suspend fun fetch()` | `func fetch() async throws` |
| `launch { }` | `Task { }` |
| `withContext(Dispatchers.IO)` | `try await` |

---

## 11. SwiftUI 기초 (선언형 UI)

```swift
import SwiftUI

struct StationListView: View {
    let stations = ["서울역", "용산역", "영등포역"]
    
    var body: some View {
        NavigationView {
            List(stations, id: \.self) { station in
                HStack {
                    Image(systemName: "tram.fill")
                    Text(station)
                        .font(.headline)
                }
            }
            .navigationTitle("역 목록")
        }
    }
}
```

---

## 12. 에러 처리

```swift
// 에러 정의
enum NetworkError: Error {
    case invalidURL
    case noData
    case decodingFailed
}

// 에러를 던지는 함수
func loadData(from urlString: String) throws -> Data {
    guard let url = URL(string: urlString) else {
        throw NetworkError.invalidURL
    }
    // ...
    return Data()
}

// do-try-catch
do {
    let data = try loadData(from: "https://api.example.com")
    print(data)
} catch NetworkError.invalidURL {
    print("잘못된 URL")
} catch {
    print("기타 에러: \(error)")
}
```

---

## 핵심 요약 - Kotlin ↔ Swift 비교

| 항목 | Kotlin | Swift |
|---|---|---|
| 불변 변수 | `val` | `let` |
| Null 타입 | `String?` | `String?` |
| Null 값 | `null` | `nil` |
| Null 병합 | `?:` | `??` |
| 문자열 보간 | `"$name / ${expr}"` | `"\(name) / \(expr)"` |
| 반환 타입 | `: String` | `-> String` |
| 람다 인자 | `it` | `$0` |
| 데이터 클래스 | `data class` | `struct` |
| 인터페이스 | `interface` | `protocol` |
| 비동기 | `suspend` + 코루틴 | `async/await` |

> 💡 **다음**: [03_Android_개발가이드.md](./03_Android_개발가이드.md)
