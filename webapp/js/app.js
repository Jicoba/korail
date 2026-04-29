/* ===========================
   KorailON - 메인 앱 로직
   =========================== */

// ── 상태 관리 ──
const state = {
  currentTab: "train",
  selectedStation: null,
  favorites: JSON.parse(localStorage.getItem("korailon_favorites") || '["0001","0004","0007"]'),
  chatHistory: [],
  savedReports: JSON.parse(localStorage.getItem("korailon_reports") || "[]"),
  checklist: JSON.parse(JSON.stringify(SAFETY_CHECKLIST)),
  photoData: null
};

// ── 초기화 ──
document.addEventListener("DOMContentLoaded", () => {
  // 스플래시 화면
  setTimeout(() => {
    document.getElementById("splash-screen").classList.add("fade-out");
    document.getElementById("app").classList.remove("hidden");
    setTimeout(() => document.getElementById("splash-screen").remove(), 500);
  }, 1800);

  initNavigation();
  initTrainTab();
  initChatTab();
  initSafetyTab();
  updateTime();
  setInterval(updateTime, 1000);
});

// ── 네비게이션 ──
function initNavigation() {
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      switchTab(tab);
    });
  });
}

function switchTab(tabName) {
  state.currentTab = tabName;

  // 네비게이션 활성화
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });

  // 패널 전환
  document.querySelectorAll(".tab-panel").forEach(panel => {
    panel.classList.toggle("active", panel.id === `tab-${tabName}`);
  });

  // 헤더 스타일 변경
  const header = document.getElementById("app-header");
  header.className = "app-header";
  if (tabName === "chatbot") header.classList.add("header-chatbot");
  else if (tabName === "safety") header.classList.add("header-safety");
}

// ══════════════════════════
// ── Tab 1: 운행정보 ──
// ══════════════════════════
function initTrainTab() {
  renderFavorites();
  initSearch();

  document.getElementById("refresh-trains").addEventListener("click", () => {
    if (state.selectedStation) {
      selectStation(state.selectedStation);
      showToast("열차 정보가 갱신되었습니다");
    }
  });
}

function initSearch() {
  const input = document.getElementById("station-search");
  const results = document.getElementById("search-results");
  const clearBtn = document.getElementById("search-clear");

  input.addEventListener("input", () => {
    const query = input.value.trim();
    clearBtn.classList.toggle("hidden", !query);

    if (query.length === 0) {
      results.classList.add("hidden");
      return;
    }

    const matches = STATIONS.filter(s =>
      s.name.includes(query) || s.line.includes(query) || s.code.includes(query)
    ).slice(0, 6);

    if (matches.length > 0) {
      results.innerHTML = matches.map(s => `
        <button class="search-result-item" data-code="${s.code}">
          <span class="material-icons-round">location_on</span>
          <div>
            <span class="result-name">${highlightMatch(s.name, query)}</span>
            <span class="result-line">${s.line}</span>
          </div>
        </button>
      `).join("");
      results.classList.remove("hidden");

      results.querySelectorAll(".search-result-item").forEach(item => {
        item.addEventListener("click", () => {
          const station = STATIONS.find(s => s.code === item.dataset.code);
          selectStation(station);
          input.value = station.name;
          results.classList.add("hidden");
          clearBtn.classList.remove("hidden");
        });
      });
    } else {
      results.innerHTML = '<div class="search-no-result">검색 결과가 없습니다</div>';
      results.classList.remove("hidden");
    }
  });

  clearBtn.addEventListener("click", () => {
    input.value = "";
    results.classList.add("hidden");
    clearBtn.classList.add("hidden");
    input.focus();
  });

  // 검색 영역 외 클릭 시 닫기
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-section")) {
      results.classList.add("hidden");
    }
  });
}

function highlightMatch(text, query) {
  const idx = text.indexOf(query);
  if (idx === -1) return text;
  return text.substring(0, idx) + `<mark>${query}</mark>` + text.substring(idx + query.length);
}

function renderFavorites() {
  const grid = document.getElementById("favorites-grid");
  const favStations = STATIONS.filter(s => state.favorites.includes(s.code));

  grid.innerHTML = favStations.map(s => `
    <button class="favorite-chip" data-code="${s.code}">
      <span class="fav-star">⭐</span>
      <span class="fav-name">${s.name}</span>
    </button>
  `).join("") + `
    <button class="favorite-chip add-fav" id="add-favorite-btn">
      <span class="material-icons-round">add</span>
    </button>
  `;

  grid.querySelectorAll(".favorite-chip:not(.add-fav)").forEach(chip => {
    chip.addEventListener("click", () => {
      const station = STATIONS.find(s => s.code === chip.dataset.code);
      selectStation(station);
      document.getElementById("station-search").value = station.name;
      document.getElementById("search-clear").classList.remove("hidden");
    });
  });
}

function selectStation(station) {
  state.selectedStation = station;
  document.getElementById("train-empty-state").classList.add("hidden");
  document.getElementById("station-detail").classList.remove("hidden");
  document.getElementById("train-section-title").textContent = `${station.name} 열차 정보`;

  renderTrainList(station);
  renderFacilities();
  renderCongestion();
}

function renderTrainList(station) {
  const list = document.getElementById("train-list");
  const schedules = generateTrainSchedules(station.name);

  list.innerHTML = schedules.map(s => {
    const typeInfo = TRAIN_TYPES[s.trainType];
    const statusClass = s.status === "DELAYED" ? "delayed" : "normal";
    const statusText = s.status === "DELAYED" ? `${s.delayMinutes}분 지연` : "정상 운행";

    return `
      <div class="train-item">
        <div class="train-type-badge" style="background:${typeInfo.color}">
          ${typeInfo.icon} ${typeInfo.name}
        </div>
        <div class="train-info">
          <span class="train-no">${s.trainNo}</span>
          <span class="train-route">${s.departure} → ${s.arrival}</span>
        </div>
        <div class="train-time-status">
          <span class="train-time">${s.departureTime}</span>
          <span class="train-status ${statusClass}">${statusText}</span>
        </div>
      </div>
    `;
  }).join("");
}

function renderFacilities() {
  const grid = document.getElementById("facilities-grid");
  grid.innerHTML = FACILITIES.map(f => `
    <div class="facility-item ${f.available ? '' : 'unavailable'}">
      <span class="material-icons-round facility-icon">${f.icon}</span>
      <span class="facility-name">${f.name}</span>
      <span class="facility-status">${f.available ? '이용 가능' : '없음'}</span>
    </div>
  `).join("");
}

function renderCongestion() {
  const display = document.getElementById("congestion-display");
  const level = Math.floor(Math.random() * 100);
  const status = level < 40 ? "여유" : level < 70 ? "보통" : "혼잡";
  const color = level < 40 ? "#10B981" : level < 70 ? "#F59E0B" : "#EF4444";

  display.innerHTML = `
    <div class="congestion-bar-wrapper">
      <div class="congestion-bar" style="width:${level}%; background:${color}"></div>
    </div>
    <div class="congestion-info">
      <span class="congestion-status" style="color:${color}">${status}</span>
      <span class="congestion-percent">${level}%</span>
    </div>
    <p class="congestion-note">※ 혼잡도는 실시간 추정치이며 실제와 다를 수 있습니다</p>
  `;
}

// ══════════════════════════
// ── Tab 2: AI 도우미 ──
// ══════════════════════════
function initChatTab() {
  const input = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send");

  input.addEventListener("input", () => {
    sendBtn.disabled = !input.value.trim();
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && input.value.trim()) {
      e.preventDefault();
      sendMessage(input.value.trim());
    }
  });

  sendBtn.addEventListener("click", () => {
    if (input.value.trim()) sendMessage(input.value.trim());
  });

  // 빠른 질문 버튼
  document.querySelectorAll(".quick-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      sendMessage(btn.dataset.query);
    });
  });
}

function sendMessage(text) {
  const input = document.getElementById("chat-input");
  const messages = document.getElementById("chat-messages");

  // 빠른 질문 숨기기
  const quickQ = document.getElementById("quick-questions");
  if (quickQ) quickQ.style.display = "none";

  // 사용자 메시지 추가
  appendMessage("user", text);
  input.value = "";
  document.getElementById("chat-send").disabled = true;

  // 타이핑 인디케이터
  const typingId = showTypingIndicator();

  // AI 응답 (FAQ 매칭)
  setTimeout(() => {
    removeTypingIndicator(typingId);
    const response = findFaqAnswer(text);
    appendMessage("bot", response.answer, response.source);
  }, 800 + Math.random() * 1200);
}

function findFaqAnswer(query) {
  const lowerQuery = query.toLowerCase();

  for (const faq of FAQ_DATABASE) {
    const matched = faq.keywords.some(kw => lowerQuery.includes(kw));
    if (matched) {
      return { answer: faq.answer, source: faq.source };
    }
  }

  return {
    answer: `질문을 확인했습니다. 현재 로컬 FAQ 데이터에서 일치하는 답변을 찾지 못했습니다.\n\n**다음 방법을 시도해보세요:**\n• 코레일 고객센터: **1544-7788**\n• 코레일 홈페이지: www.letskorail.com\n• 코레일톡 앱 문의\n\n또는 아래 주제로 질문해보세요:\n💰 환불/취소 · 🗺️ 노선 · 📦 분실물 · 🕐 시간표 · 💳 레일플러스 · 🤖 AI서비스`,
    source: null
  };
}

function appendMessage(sender, text, source) {
  const messages = document.getElementById("chat-messages");
  const time = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });

  const msgEl = document.createElement("div");
  msgEl.className = `chat-message ${sender}`;

  // Markdown 기본 파싱
  let html = text
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br>");

  msgEl.innerHTML = `
    ${sender === "bot" ? '<div class="bot-avatar">🤖</div>' : ''}
    <div class="message-bubble">
      <div class="message-text">${html}</div>
      ${source ? `<div class="message-source">📎 출처: ${source}</div>` : ''}
      <span class="message-time">${time}</span>
    </div>
  `;

  messages.appendChild(msgEl);
  messages.scrollTop = messages.scrollHeight;
}

function showTypingIndicator() {
  const messages = document.getElementById("chat-messages");
  const id = "typing-" + Date.now();
  const el = document.createElement("div");
  el.className = "chat-message bot typing-indicator";
  el.id = id;
  el.innerHTML = `
    <div class="bot-avatar">🤖</div>
    <div class="message-bubble typing-bubble">
      <div class="typing-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  messages.appendChild(el);
  messages.scrollTop = messages.scrollHeight;
  return id;
}

function removeTypingIndicator(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

// ══════════════════════════
// ── Tab 3: 안전리포트 ──
// ══════════════════════════
function initSafetyTab() {
  renderChecklist();
  renderSavedReports();

  // 사진 촬영/선택
  const photoPreview = document.getElementById("photo-preview");
  const photoInput = document.getElementById("photo-input");

  photoPreview.addEventListener("click", () => photoInput.click());
  photoInput.addEventListener("change", handlePhotoSelect);

  // 리포트 저장
  document.getElementById("save-report").addEventListener("click", saveReport);
}

function renderChecklist() {
  const container = document.getElementById("safety-checklist");
  container.innerHTML = state.checklist.map(item => `
    <label class="checklist-item" data-id="${item.id}">
      <input type="checkbox" ${item.checked ? 'checked' : ''}>
      <span class="checkmark">
        <span class="material-icons-round">check</span>
      </span>
      <span class="checklist-text">${item.title}</span>
    </label>
  `).join("");

  container.querySelectorAll(".checklist-item input").forEach(cb => {
    cb.addEventListener("change", (e) => {
      const id = parseInt(e.target.closest(".checklist-item").dataset.id);
      const item = state.checklist.find(c => c.id === id);
      if (item) item.checked = e.target.checked;
    });
  });
}

function handlePhotoSelect(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    state.photoData = ev.target.result;
    const preview = document.getElementById("photo-preview");
    preview.innerHTML = `<img src="${ev.target.result}" alt="현장 사진">`;
    preview.classList.add("has-photo");
  };
  reader.readAsDataURL(file);
}

function saveReport() {
  const location = document.getElementById("report-location").value.trim();
  const notes = document.getElementById("safety-notes").value.trim();
  const checkedCount = state.checklist.filter(c => c.checked).length;

  if (!location) {
    showToast("위치를 입력해주세요", "warning");
    return;
  }

  const report = {
    id: Date.now(),
    photo: state.photoData,
    location: location,
    notes: notes,
    checklist: JSON.parse(JSON.stringify(state.checklist)),
    checkedCount: checkedCount,
    totalCount: state.checklist.length,
    timestamp: new Date().toISOString(),
    timeDisplay: new Date().toLocaleString("ko-KR")
  };

  state.savedReports.unshift(report);
  localStorage.setItem("korailon_reports", JSON.stringify(state.savedReports));

  // 초기화
  state.checklist = JSON.parse(JSON.stringify(SAFETY_CHECKLIST));
  state.photoData = null;
  document.getElementById("photo-preview").innerHTML = `
    <span class="material-icons-round">photo_camera</span>
    <p>현장 사진 촬영/선택</p>
  `;
  document.getElementById("photo-preview").classList.remove("has-photo");
  document.getElementById("report-location").value = "";
  document.getElementById("safety-notes").value = "";
  renderChecklist();
  renderSavedReports();

  showToast("안전리포트가 저장되었습니다");
}

function renderSavedReports() {
  const container = document.getElementById("saved-reports");
  const count = document.getElementById("report-count");
  count.textContent = `${state.savedReports.length}건`;

  if (state.savedReports.length === 0) {
    container.innerHTML = `
      <div class="empty-state small">
        <span class="material-icons-round empty-icon">description</span>
        <p class="empty-desc">저장된 리포트가 없습니다</p>
      </div>
    `;
    return;
  }

  container.innerHTML = state.savedReports.map(r => {
    const completion = Math.round((r.checkedCount / r.totalCount) * 100);
    const compColor = completion === 100 ? "#10B981" : completion >= 50 ? "#F59E0B" : "#EF4444";

    return `
      <div class="report-card">
        <div class="report-card-header">
          <div class="report-location">
            <span class="material-icons-round">location_on</span>
            ${r.location}
          </div>
          <button class="report-delete" data-id="${r.id}">
            <span class="material-icons-round">delete_outline</span>
          </button>
        </div>
        ${r.photo ? `<div class="report-photo"><img src="${r.photo}" alt="현장 사진"></div>` : ''}
        <div class="report-card-body">
          <div class="report-completion">
            <div class="completion-bar-bg">
              <div class="completion-bar" style="width:${completion}%;background:${compColor}"></div>
            </div>
            <span class="completion-text" style="color:${compColor}">${completion}% 완료 (${r.checkedCount}/${r.totalCount})</span>
          </div>
          ${r.notes ? `<p class="report-notes">${r.notes}</p>` : ''}
          <span class="report-time">${r.timeDisplay}</span>
        </div>
      </div>
    `;
  }).join("");

  container.querySelectorAll(".report-delete").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id);
      state.savedReports = state.savedReports.filter(r => r.id !== id);
      localStorage.setItem("korailon_reports", JSON.stringify(state.savedReports));
      renderSavedReports();
      showToast("리포트가 삭제되었습니다");
    });
  });
}

// ── 유틸리티 ──
function updateTime() {
  const el = document.getElementById("report-time");
  if (el) el.textContent = new Date().toLocaleString("ko-KR");
}

function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  const icon = toast.querySelector(".toast-icon");
  const msg = toast.querySelector(".toast-message");

  icon.textContent = type === "success" ? "check_circle" : "warning";
  toast.className = `toast ${type}`;
  msg.textContent = message;
  toast.classList.remove("hidden");

  setTimeout(() => toast.classList.add("hidden"), 2500);
}
