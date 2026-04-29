# Android 앱 개발 가이드

> **목표**: Android 앱 개발의 핵심 구조, 컴포넌트, 아키텍처를 이해하고 Kotlin 기반 앱 개발의 전체 흐름을 파악합니다.

---

## 1. Android 개발 환경

### 필수 도구
- **Android Studio** (공식 IDE, IntelliJ 기반 → Java/Spring 개발자에게 익숙)
- **Kotlin** (공식 언어)
- **Gradle** (빌드 시스템 → Spring Boot와 동일)
- **Android SDK** (API Level 기반 버전 관리)

### 프로젝트 구조
```
app/
├── src/main/
│   ├── java/com/korail/korailon/    # Kotlin 소스 코드
│   │   ├── MainActivity.kt
│   │   ├── ui/                       # UI 관련 코드
│   │   │   ├── train/                # 운행정보 화면
│   │   │   ├── chatbot/              # AI 도우미 화면
│   │   │   └── safety/               # 안전리포트 화면
│   │   ├── data/                     # 데이터 레이어
│   │   │   ├── api/                  # API 인터페이스
│   │   │   ├── model/                # 데이터 모델
│   │   │   └── repository/           # Repository 패턴
│   │   └── viewmodel/                # ViewModel
│   ├── res/                          # 리소스 파일
│   │   ├── layout/                   # XML 레이아웃
│   │   ├── values/                   # 문자열, 색상, 스타일
│   │   ├── drawable/                 # 이미지, 아이콘
│   │   └── navigation/              # 네비게이션 그래프
│   └── AndroidManifest.xml           # 앱 설정 파일
├── build.gradle.kts                  # 모듈 빌드 설정
└── gradle/                           # Gradle 설정
```

---

## 2. 핵심 컴포넌트 4대 요소

### ① Activity (액티비티)
- 앱의 **화면 단위** (Spring의 Controller와 유사)
- 사용자와 상호작용하는 진입점

```kotlin
class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        
        // 화면 초기화 로직
        setupBottomNavigation()
    }
}
```

### ② Service (서비스)
- **백그라운드 작업** 처리 (Spring의 Service와 비슷하지만 UI 없음)
- 음악 재생, 위치 추적, 데이터 동기화 등

### ③ BroadcastReceiver (브로드캐스트 수신자)
- 시스템 이벤트 수신 (네트워크 변경, 배터리 상태 등)

### ④ ContentProvider (콘텐츠 제공자)
- 앱 간 데이터 공유 (연락처, 사진 등)

> **실무 포인트**: 코레일 앱 개발에서는 **Activity + Service**가 핵심입니다.

---

## 3. 생명주기 (Lifecycle)

```
onCreate() → onStart() → onResume() → [사용자 상호작용]
                                           ↓
           onDestroy() ← onStop() ← onPause()
```

```kotlin
class TrainInfoActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // 최초 1회: 화면 초기화, 데이터 로드 시작
    }
    
    override fun onResume() {
        super.onResume()
        // 화면 복귀 시: 실시간 데이터 갱신 시작
        startRealtimeUpdate()
    }
    
    override fun onPause() {
        super.onPause()
        // 화면 이탈 시: 리소스 해제
        stopRealtimeUpdate()
    }
}
```

---

## 4. UI 개발 방식

### 방식 1: XML 레이아웃 (전통 방식)
```xml
<!-- res/layout/activity_train_info.xml -->
<LinearLayout
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="16dp">

    <TextView
        android:id="@+id/tvStationName"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="서울역"
        android:textSize="24sp"
        android:textStyle="bold" />

    <RecyclerView
        android:id="@+id/rvTrainList"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1" />
</LinearLayout>
```

### 방식 2: Jetpack Compose (최신 선언형 UI) ⭐ 추천
```kotlin
@Composable
fun TrainInfoScreen(viewModel: TrainViewModel) {
    val trains by viewModel.trains.collectAsState()
    
    Column(modifier = Modifier.padding(16.dp)) {
        Text(
            text = "서울역",
            style = MaterialTheme.typography.headlineMedium,
            fontWeight = FontWeight.Bold
        )
        
        LazyColumn {
            items(trains) { train ->
                TrainItem(train = train)
            }
        }
    }
}

@Composable
fun TrainItem(train: TrainSchedule) {
    Card(modifier = Modifier.fillMaxWidth().padding(8.dp)) {
        Row(modifier = Modifier.padding(16.dp)) {
            Text(text = train.trainNo, fontWeight = FontWeight.Bold)
            Spacer(modifier = Modifier.weight(1f))
            Text(text = "${train.departure} → ${train.arrival}")
        }
    }
}
```

---

## 5. MVVM 아키텍처 (권장 패턴)

Spring MVC와 비교하면 이해하기 쉽습니다.

| Spring MVC | Android MVVM | 역할 |
|---|---|---|
| Controller | Activity/Fragment | 사용자 입력 처리, 화면 표시 |
| Service | ViewModel | 비즈니스 로직, 상태 관리 |
| Repository | Repository | 데이터 접근 (API/DB) |
| DTO | Model/Entity | 데이터 구조 |

### ViewModel 예시
```kotlin
class TrainViewModel(
    private val repository: TrainRepository
) : ViewModel() {
    
    private val _trains = MutableStateFlow<List<TrainSchedule>>(emptyList())
    val trains: StateFlow<List<TrainSchedule>> = _trains
    
    private val _isLoading = MutableStateFlow(false)
    val isLoading: StateFlow<Boolean> = _isLoading
    
    fun loadTrains(stationCode: String) {
        viewModelScope.launch {
            _isLoading.value = true
            try {
                val result = repository.getTrainSchedules(stationCode)
                _trains.value = result
            } catch (e: Exception) {
                // 에러 처리
            } finally {
                _isLoading.value = false
            }
        }
    }
}
```

### Repository 예시
```kotlin
class TrainRepository(private val apiService: TrainApiService) {
    
    suspend fun getTrainSchedules(stationCode: String): List<TrainSchedule> {
        return apiService.getSchedules(stationCode)
            .map { it.toTrainSchedule() }  // DTO → Domain 변환
    }
}
```

---

## 6. 네트워크 통신 (Retrofit)

Spring의 RestTemplate/WebClient와 유사한 HTTP 클라이언트입니다.

```kotlin
// API 인터페이스 정의 (Spring의 @RequestMapping과 유사)
interface KorailApiService {
    @GET("train/schedule")
    suspend fun getSchedules(
        @Query("stationCode") stationCode: String,
        @Query("serviceKey") serviceKey: String
    ): Response<TrainResponse>
    
    @GET("station/info/{stationCode}")
    suspend fun getStationInfo(
        @Path("stationCode") stationCode: String
    ): Response<StationInfo>
}

// Retrofit 인스턴스 생성
val retrofit = Retrofit.Builder()
    .baseUrl("https://apis.data.go.kr/")
    .addConverterFactory(GsonConverterFactory.create())
    .build()

val apiService = retrofit.create(KorailApiService::class.java)
```

---

## 7. 로컬 데이터베이스 (Room)

Spring의 JPA/MyBatis와 유사한 ORM입니다.

```kotlin
// Entity (JPA의 @Entity와 동일)
@Entity(tableName = "stations")
data class StationEntity(
    @PrimaryKey val code: String,
    val name: String,
    val line: String,
    val isFavorite: Boolean = false
)

// DAO (MyBatis의 Mapper와 유사)
@Dao
interface StationDao {
    @Query("SELECT * FROM stations WHERE line = :line")
    fun getStationsByLine(line: String): Flow<List<StationEntity>>
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertAll(stations: List<StationEntity>)
    
    @Update
    suspend fun update(station: StationEntity)
}

// Database
@Database(entities = [StationEntity::class], version = 1)
abstract class AppDatabase : RoomDatabase() {
    abstract fun stationDao(): StationDao
}
```

---

## 8. Bottom Navigation (탭 네비게이션)

```kotlin
// Jetpack Compose에서 Bottom Navigation
@Composable
fun KorailOnApp() {
    val navController = rememberNavController()
    
    Scaffold(
        bottomBar = {
            NavigationBar {
                NavigationBarItem(
                    icon = { Icon(Icons.Default.Train, "운행정보") },
                    label = { Text("운행정보") },
                    selected = currentRoute == "train",
                    onClick = { navController.navigate("train") }
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Default.Chat, "AI도우미") },
                    label = { Text("AI도우미") },
                    selected = currentRoute == "chatbot",
                    onClick = { navController.navigate("chatbot") }
                )
                NavigationBarItem(
                    icon = { Icon(Icons.Default.Warning, "안전리포트") },
                    label = { Text("안전리포트") },
                    selected = currentRoute == "safety",
                    onClick = { navController.navigate("safety") }
                )
            }
        }
    ) { paddingValues ->
        NavHost(navController, startDestination = "train") {
            composable("train") { TrainInfoScreen() }
            composable("chatbot") { ChatBotScreen() }
            composable("safety") { SafetyReportScreen() }
        }
    }
}
```

---

## 9. 권한 처리 & 카메라 (안전리포트용)

```kotlin
// AndroidManifest.xml에 권한 선언
// <uses-permission android:name="android.permission.CAMERA" />
// <uses-permission android:name="android.permission.INTERNET" />

// 런타임 권한 요청
val cameraPermissionLauncher = registerForActivityResult(
    ActivityResultContracts.RequestPermission()
) { isGranted ->
    if (isGranted) {
        openCamera()
    } else {
        showPermissionDeniedDialog()
    }
}

// 권한 요청 실행
cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
```

---

## 10. 주요 라이브러리 (Gradle 의존성)

```kotlin
// build.gradle.kts (Module)
dependencies {
    // Jetpack Compose
    implementation("androidx.compose.ui:ui:1.6.0")
    implementation("androidx.compose.material3:material3:1.2.0")
    
    // Navigation
    implementation("androidx.navigation:navigation-compose:2.7.0")
    
    // ViewModel
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.7.0")
    
    // Retrofit (네트워크)
    implementation("com.squareup.retrofit2:retrofit:2.9.0")
    implementation("com.squareup.retrofit2:converter-gson:2.9.0")
    
    // Room (DB)
    implementation("androidx.room:room-runtime:2.6.0")
    kapt("androidx.room:room-compiler:2.6.0")
    
    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.0")
    
    // 이미지 로딩
    implementation("io.coil-kt:coil-compose:2.5.0")
}
```

---

## Spring 개발자를 위한 핵심 대응표

| 개념 | Spring | Android |
|---|---|---|
| 프로젝트 빌드 | Maven/Gradle | Gradle |
| DI (의존성 주입) | Spring IoC | Hilt/Dagger |
| HTTP 클라이언트 | RestTemplate/WebClient | Retrofit |
| ORM | JPA/MyBatis | Room |
| 설정 파일 | application.yml | AndroidManifest.xml |
| 비동기 처리 | @Async/WebFlux | 코루틴 |
| MVC 패턴 | Spring MVC | MVVM |
| 로깅 | SLF4J/Logback | Logcat |
| 테스트 | JUnit/Mockito | JUnit/Espresso |

> 💡 **다음**: [04_iOS_개발가이드.md](./04_iOS_개발가이드.md)
