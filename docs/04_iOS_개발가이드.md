# iOS 앱 개발 가이드

> **목표**: iOS 앱 개발의 핵심 구조, SwiftUI/UIKit 차이, 앱 아키텍처를 이해하고 Swift 기반 앱 개발의 전체 흐름을 파악합니다.

---

## 1. iOS 개발 환경

### 필수 도구
- **Xcode** (Apple 공식 IDE, Mac에서만 실행)
- **Swift** (공식 언어)
- **SwiftUI** (최신 선언형 UI) / **UIKit** (전통 명령형 UI)
- **SPM (Swift Package Manager)** / **CocoaPods** (패키지 관리)

### 프로젝트 구조
```
KorailON/
├── KorailON/
│   ├── KorailONApp.swift          # 앱 진입점 (@main)
│   ├── ContentView.swift           # 메인 화면
│   ├── Views/                      # 화면 컴포넌트
│   │   ├── TrainInfoView.swift     # 운행정보 탭
│   │   ├── ChatBotView.swift       # AI 도우미 탭
│   │   └── SafetyReportView.swift  # 안전리포트 탭
│   ├── ViewModels/                 # ViewModel
│   │   ├── TrainViewModel.swift
│   │   └── ChatViewModel.swift
│   ├── Models/                     # 데이터 모델
│   │   ├── Station.swift
│   │   └── TrainSchedule.swift
│   ├── Services/                   # API 서비스
│   │   └── APIService.swift
│   ├── Resources/                  # 리소스
│   │   └── Assets.xcassets         # 이미지, 색상
│   └── Info.plist                  # 앱 설정 (AndroidManifest 역할)
├── KorailONTests/                  # 단위 테스트
└── KorailON.xcodeproj             # 프로젝트 파일
```

---

## 2. SwiftUI vs UIKit

| 항목 | SwiftUI | UIKit |
|---|---|---|
| 방식 | 선언형 (Compose와 동일) | 명령형 (XML + 코드) |
| 출시 | 2019 (iOS 13+) | 2008 (전통 방식) |
| 학습 곡선 | 낮음 | 높음 |
| 코레일 앱 관점 | 신규 개발 시 권장 | 기존 앱 유지보수 |
| Android 대응 | Jetpack Compose | XML Layout |

> **권장**: 신규 프로젝트는 **SwiftUI**로 시작. 기존 코레일 앱이 UIKit이라면 UIKit 기초도 이해 필요.

---

## 3. 앱 진입점과 생명주기

### SwiftUI 앱 진입점
```swift
@main
struct KorailONApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
```

### 앱 생명주기
```swift
@main
struct KorailONApp: App {
    @Environment(\.scenePhase) var scenePhase
    
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
        .onChange(of: scenePhase) { phase in
            switch phase {
            case .active:
                print("앱 활성화 - 데이터 갱신")
            case .inactive:
                print("앱 비활성화")
            case .background:
                print("백그라운드 - 리소스 해제")
            @unknown default:
                break
            }
        }
    }
}
```

| Android | iOS | 설명 |
|---|---|---|
| `onCreate` | App `init` | 앱 초기화 |
| `onResume` | `.active` | 앱 활성 상태 |
| `onPause` | `.inactive` | 앱 비활성 상태 |
| `onStop` | `.background` | 백그라운드 |

---

## 4. SwiftUI 핵심 레이아웃

### 기본 뷰
```swift
struct TrainInfoView: View {
    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            // 제목
            Text("열차 운행정보")
                .font(.largeTitle)
                .fontWeight(.bold)
            
            // 가로 배치
            HStack {
                Image(systemName: "tram.fill")
                    .foregroundColor(.blue)
                Text("KTX-101")
                Spacer()
                Text("정상 운행")
                    .foregroundColor(.green)
            }
            .padding()
            .background(Color.gray.opacity(0.1))
            .cornerRadius(12)
        }
        .padding()
    }
}
```

### 리스트 뷰
```swift
struct StationListView: View {
    let stations: [Station]
    
    var body: some View {
        NavigationView {
            List(stations) { station in
                NavigationLink(destination: StationDetailView(station: station)) {
                    HStack {
                        Image(systemName: "mappin.circle.fill")
                            .foregroundColor(.red)
                        VStack(alignment: .leading) {
                            Text(station.name)
                                .font(.headline)
                            Text(station.line)
                                .font(.caption)
                                .foregroundColor(.gray)
                        }
                    }
                }
            }
            .navigationTitle("역 목록")
        }
    }
}
```

---

## 5. Tab Navigation (3탭 구조)

```swift
struct ContentView: View {
    @State private var selectedTab = 0
    
    var body: some View {
        TabView(selection: $selectedTab) {
            TrainInfoView()
                .tabItem {
                    Image(systemName: "tram.fill")
                    Text("운행정보")
                }
                .tag(0)
            
            ChatBotView()
                .tabItem {
                    Image(systemName: "bubble.left.and.bubble.right.fill")
                    Text("AI도우미")
                }
                .tag(1)
            
            SafetyReportView()
                .tabItem {
                    Image(systemName: "exclamationmark.shield.fill")
                    Text("안전리포트")
                }
                .tag(2)
        }
        .accentColor(.blue)
    }
}
```

---

## 6. MVVM 패턴

### ViewModel
```swift
import SwiftUI
import Combine

class TrainViewModel: ObservableObject {
    @Published var trains: [TrainSchedule] = []
    @Published var isLoading = false
    @Published var errorMessage: String?
    
    private let apiService: APIService
    
    init(apiService: APIService = APIService()) {
        self.apiService = apiService
    }
    
    func loadTrains(stationCode: String) {
        isLoading = true
        errorMessage = nil
        
        Task {
            do {
                let result = try await apiService.fetchTrains(stationCode: stationCode)
                await MainActor.run {
                    self.trains = result
                    self.isLoading = false
                }
            } catch {
                await MainActor.run {
                    self.errorMessage = error.localizedDescription
                    self.isLoading = false
                }
            }
        }
    }
}
```

### View에서 ViewModel 사용
```swift
struct TrainInfoView: View {
    @StateObject private var viewModel = TrainViewModel()
    
    var body: some View {
        VStack {
            if viewModel.isLoading {
                ProgressView("로딩 중...")
            } else if let error = viewModel.errorMessage {
                Text("오류: \(error)")
                    .foregroundColor(.red)
            } else {
                List(viewModel.trains) { train in
                    TrainRow(train: train)
                }
            }
        }
        .onAppear {
            viewModel.loadTrains(stationCode: "0001")
        }
    }
}
```

---

## 7. 네트워크 통신

```swift
class APIService {
    private let baseURL = "https://apis.data.go.kr"
    
    func fetchTrains(stationCode: String) async throws -> [TrainSchedule] {
        var components = URLComponents(string: "\(baseURL)/train/schedule")!
        components.queryItems = [
            URLQueryItem(name: "stationCode", value: stationCode),
            URLQueryItem(name: "serviceKey", value: APIKey.serviceKey)
        ]
        
        guard let url = components.url else {
            throw NetworkError.invalidURL
        }
        
        let (data, response) = try await URLSession.shared.data(from: url)
        
        guard let httpResponse = response as? HTTPURLResponse,
              httpResponse.statusCode == 200 else {
            throw NetworkError.invalidResponse
        }
        
        return try JSONDecoder().decode([TrainSchedule].self, from: data)
    }
}
```

| Android (Retrofit) | iOS (URLSession) |
|---|---|
| `@GET("path")` 어노테이션 | URL 직접 구성 |
| `GsonConverterFactory` | `JSONDecoder` |
| `suspend fun` | `async throws func` |

---

## 8. 데이터 저장 (UserDefaults & CoreData)

### UserDefaults (간단한 데이터)
```swift
// 저장
UserDefaults.standard.set("0001", forKey: "lastStation")

// 읽기
let lastStation = UserDefaults.standard.string(forKey: "lastStation") ?? ""
```

### CoreData (복잡한 데이터) = Android의 Room
```swift
// Entity 정의는 Xcode의 .xcdatamodeld 에디터에서 수행
// 사용 예시
let context = PersistenceController.shared.container.viewContext

// 저장
let station = StationEntity(context: context)
station.code = "0001"
station.name = "서울역"
try context.save()

// 조회
let request = StationEntity.fetchRequest()
request.predicate = NSPredicate(format: "line == %@", "1호선")
let stations = try context.fetch(request)
```

---

## 9. 카메라 & 사진 (안전리포트용)

```swift
import PhotosUI

struct SafetyReportView: View {
    @State private var selectedImage: UIImage?
    @State private var showCamera = false
    
    var body: some View {
        VStack {
            if let image = selectedImage {
                Image(uiImage: image)
                    .resizable()
                    .scaledToFit()
                    .frame(height: 200)
                    .cornerRadius(12)
            }
            
            Button(action: { showCamera = true }) {
                Label("현장 사진 촬영", systemImage: "camera.fill")
                    .frame(maxWidth: .infinity)
                    .padding()
                    .background(Color.blue)
                    .foregroundColor(.white)
                    .cornerRadius(12)
            }
        }
        .sheet(isPresented: $showCamera) {
            CameraView(image: $selectedImage)
        }
    }
}
```

---

## 10. Android ↔ iOS 대응표

| 개념 | Android | iOS |
|---|---|---|
| IDE | Android Studio | Xcode |
| 언어 | Kotlin | Swift |
| 선언형 UI | Jetpack Compose | SwiftUI |
| 명령형 UI | XML Layout | UIKit (Storyboard) |
| 패키지 관리 | Gradle | SPM / CocoaPods |
| HTTP | Retrofit | URLSession / Alamofire |
| DB (ORM) | Room | CoreData / SwiftData |
| 간단 저장 | SharedPreferences | UserDefaults |
| DI | Hilt | 수동 / Swinject |
| 이미지 로딩 | Coil / Glide | Kingfisher |
| 상태 관리 | StateFlow | @Published + @StateObject |
| 설정 파일 | AndroidManifest.xml | Info.plist |
| 앱 배포 | Google Play Store | App Store (TestFlight) |

---

## iOS 개발 시 주의사항 (코레일 관점)

1. **Mac 필수**: Xcode는 macOS에서만 실행됩니다
2. **Apple Developer Program**: 실기기 테스트 및 App Store 배포 시 연간 $99
3. **Info.plist 권한**: 카메라, 위치 등 사용 시 반드시 사유 기재
4. **Human Interface Guidelines**: Apple의 디자인 가이드라인 준수 필요
5. **심사 정책**: App Store 심사가 Google Play보다 엄격

> 💡 **다음**: [05_비교분석_Java와의차이.md](./05_비교분석_Java와의차이.md)
