// =================================================================
// RAILTECH - 철도건설장비 전문 웹 애플리케이션 메인 스크립트
// =================================================================

document.addEventListener("DOMContentLoaded", () => {
  // 1. 초기 데이터베이스 및 스토리지 초기화
  StorageManager.init();

  // 2. 각 모듈 초기화
  AppNav.init();
  AppDashboard.init();
  AppEquipment.init();
  AppProcess.init();
  AppQA.init();
  AppBoard.init();
  AppGuestbook.init();
  AppModal.init();
});

// =================================================================
// [1] 내비게이션 & UI 컨트롤러
// =================================================================
const AppNav = {
  init() {
    const mobileToggle = document.getElementById("mobileToggle");
    const navMenu = document.getElementById("navMenu");
    const navLinks = document.querySelectorAll(".nav-link");

    // 모바일 햄버거 토글
    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener("click", () => {
        navMenu.classList.toggle("open");
        const icon = mobileToggle.querySelector("i");
        if (icon) {
          icon.classList.toggle("fa-bars");
          icon.classList.toggle("fa-xmark");
        }
      });
    }

    // 네비게이션 링크 클릭 시 스무스 스크롤 & 활성화
    navLinks.forEach(link => {
      link.addEventListener("click", (e) => {
        const targetId = link.getAttribute("href");
        if (targetId && targetId.startsWith("#")) {
          e.preventDefault();
          const targetSection = document.querySelector(targetId);
          if (targetSection) {
            if (navMenu.classList.contains("open")) {
              navMenu.classList.remove("open");
              if (mobileToggle) {
                const icon = mobileToggle.querySelector("i");
                if (icon) {
                  icon.classList.add("fa-bars");
                  icon.classList.remove("fa-xmark");
                }
              }
            }
            targetSection.scrollIntoView({ behavior: "smooth" });
          }
        }
      });
    });

    // 스크롤 감지하여 활성 메뉴 갱신
    window.addEventListener("scroll", () => {
      const sections = document.querySelectorAll("section[id]");
      const scrollY = window.pageYOffset;

      sections.forEach(sec => {
        const sectionHeight = sec.offsetHeight;
        const sectionTop = sec.offsetTop - 120;
        const sectionId = sec.getAttribute("id");

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach(l => {
            l.classList.remove("active");
            if (l.getAttribute("href") === `#${sectionId}`) {
              l.classList.add("active");
            }
          });
        }
      });
    });
  }
};

// =================================================================
// [2] 현장 대시보드 실시간 시뮬레이션
// =================================================================
const AppDashboard = {
  init() {
    this.updateClock();
    setInterval(() => this.updateClock(), 1000);
    this.startLiveSimulation();
  },

  updateClock() {
    const clockEl = document.getElementById("liveTime");
    if (clockEl) {
      const now = new Date();
      const timeStr = `${now.toLocaleDateString('ko-KR')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      clockEl.textContent = timeStr;
    }
  },

  startLiveSimulation() {
    // 탬핑 작업량 및 궤도 품질 지수(TQI) 시뮬레이션 수치 변동
    setInterval(() => {
      const tampingMeter = document.getElementById("simTampingMeter");
      if (tampingMeter) {
        let current = parseInt(tampingMeter.textContent.replace(/,/g, '')) || 18450;
        current += Math.floor(Math.random() * 5) + 1;
        tampingMeter.textContent = current.toLocaleString();
      }
    }, 4000);
  }
};

// =================================================================
// [3] 철도건설장비 종류 (카탈로그 & 모달)
// =================================================================
const AppEquipment = {
  currentCategory: "all",

  init() {
    this.renderFilters();
    this.renderGrid();
  },

  renderFilters() {
    const filterContainer = document.getElementById("equipmentFilterBar");
    if (!filterContainer) return;

    const categories = [
      { id: "all", name: "전체 장비", icon: "fa-solid fa-border-all" },
      { id: "tamping", name: "도상 다짐 (MTT)", icon: "fa-solid fa-layer-group" },
      { id: "ballast", name: "자갈 정리 (BR)", icon: "fa-solid fa-broom" },
      { id: "stabilizer", name: "궤도 안정화 (DTS)", icon: "fa-solid fa-water" },
      { id: "cleaning", name: "자갈 클리너 (BC)", icon: "fa-solid fa-filter" },
      { id: "welding", name: "레일 용접 (FBW)", icon: "fa-solid fa-bolt" },
      { id: "renewal", name: "궤도 갱환 (TRT)", icon: "fa-solid fa-truck-monster" },
      { id: "inspection", name: "검측 / 크레인", icon: "fa-solid fa-chart-line" }
    ];

    filterContainer.innerHTML = categories.map(cat => `
      <button class="filter-btn ${this.currentCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">
        <i class="${cat.icon}"></i> ${cat.name}
      </button>
    `).join('');

    filterContainer.querySelectorAll(".filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        this.currentCategory = btn.getAttribute("data-cat");
        this.renderFilters();
        this.renderGrid();
      });
    });
  },

  renderGrid() {
    const grid = document.getElementById("equipmentGrid");
    if (!grid) return;

    const list = this.currentCategory === "all"
      ? RAIL_DATA.equipments
      : RAIL_DATA.equipments.filter(e => e.category === this.currentCategory || (this.currentCategory === 'inspection' && (e.category === 'inspection' || e.category === 'crane')));

    if (list.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align: center; color: var(--text-dim); padding: 3rem;">해당 분류의 장비가 없습니다.</div>`;
      return;
    }

    grid.innerHTML = list.map(item => `
      <div class="equipment-card">
        <div class="card-banner">
          <div class="card-banner-bg"></div>
          <i class="${item.icon} card-banner-icon"></i>
          <span class="card-badge">${item.badge}</span>
        </div>
        <div class="card-body">
          <span class="card-category">${item.categoryName}</span>
          <h3 class="card-name">${item.name}</h3>
          <span class="card-name-en">${item.nameEn}</span>
          <p class="card-tagline">${item.tagline}</p>
          
          <div class="card-mini-specs">
            ${Object.entries(item.specs).slice(0, 3).map(([key, val]) => `
              <div class="mini-spec-row">
                <span class="mini-spec-label">${key}</span>
                <span class="mini-spec-value">${val}</span>
              </div>
            `).join('')}
          </div>

          <div class="card-footer">
            <button class="btn-card-detail" onclick="AppEquipment.showDetailModal('${item.id}')">
              <i class="fa-solid fa-circle-info"></i> 정밀 제원 및 작동원리 보기
            </button>
          </div>
        </div>
      </div>
    `).join('');
  },

  showDetailModal(equipmentId) {
    const item = RAIL_DATA.equipments.find(e => e.id === equipmentId);
    if (!item) return;

    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");

    modalTitle.innerHTML = `<i class="${item.icon}" style="color: var(--primary-yellow);"></i> ${item.name}`;
    
    let specsHtml = Object.entries(item.specs).map(([key, val]) => `
      <tr>
        <th>${key}</th>
        <td>${val}</td>
      </tr>
    `).join('');

    let featuresHtml = item.features.map(f => `
      <li><i class="fa-solid fa-check"></i> <span>${f}</span></li>
    `).join('');

    modalBody.innerHTML = `
      <div style="margin-bottom: 1.5rem;">
        <span class="badge-tech">${item.categoryName}</span>
        <span style="color: var(--text-dim); margin-left: 0.5rem; font-size: 0.85rem;">제조사: ${item.manufacturer}</span>
        <h4 style="font-size: 1.15rem; color: #fff; margin-top: 0.6rem;">${item.tagline}</h4>
        <p style="color: var(--text-muted); font-size: 0.95rem; margin-top: 0.5rem; line-height: 1.7;">${item.description}</p>
      </div>

      <h4 style="color: var(--primary-yellow); font-size: 1.05rem; margin-bottom: 0.6rem; border-left: 3px solid var(--primary-yellow); padding-left: 0.5rem;">
        장비 기술 제원표 (Specifications)
      </h4>
      <table class="spec-table">
        <tbody>${specsHtml}</tbody>
      </table>

      <h4 style="color: var(--primary-yellow); font-size: 1.05rem; margin: 1.5rem 0 0.6rem; border-left: 3px solid var(--primary-yellow); padding-left: 0.5rem;">
        핵심 기술 및 작동 특장점
      </h4>
      <ul class="feature-list">
        ${featuresHtml}
      </ul>

      <h4 style="color: var(--tech-cyan); font-size: 1.05rem; margin: 1.5rem 0 0.6rem; border-left: 3px solid var(--tech-cyan); padding-left: 0.5rem;">
        시공 및 작업 프로세스 시퀀스
      </h4>
      <div style="background: rgba(13, 19, 32, 0.9); border: 1px solid var(--border-cyan); border-radius: 8px; padding: 1rem; color: #fff; font-size: 0.9rem; line-height: 1.6;">
        <i class="fa-solid fa-gears" style="color: var(--tech-cyan); margin-right: 0.4rem;"></i>
        ${item.process}
      </div>
    `;

    AppModal.open("commonModal");
  }
};

// =================================================================
// [4] 궤도 시공 5단계 프로세스 가이드
// =================================================================
const AppProcess = {
  init() {
    const container = document.getElementById("processTimeline");
    if (!container) return;

    container.innerHTML = RAIL_DATA.constructionSteps.map(step => `
      <div class="timeline-card">
        <div class="timeline-step-badge">
          <span class="step-num">0${step.step}</span>
          <span class="step-txt">STEP</span>
        </div>
        <div class="timeline-content">
          <h3 class="timeline-title">${step.title}</h3>
          <span class="timeline-eng">${step.eng}</span>
          <p class="timeline-desc">${step.desc}</p>
          <div class="timeline-meta">
            <div class="timeline-meta-item">
              <i class="fa-solid fa-truck-ramp-box" style="color: var(--primary-yellow);"></i>
              <span>투입 장비: <strong>${step.equipment}</strong></span>
            </div>
            <div class="timeline-meta-item">
              <i class="fa-solid fa-ruler-combined" style="color: var(--tech-cyan);"></i>
              <span>시공 관리 기준: <strong>${step.standard}</strong></span>
            </div>
          </div>
        </div>
      </div>
    `).join('');
  }
};

// =================================================================
// [5] 전문지식 문답 (FAQ & Q&A)
// =================================================================
const AppQA = {
  searchKeyword: "",

  init() {
    this.renderQA();
    this.bindEvents();
  },

  bindEvents() {
    const searchInput = document.getElementById("qaSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchKeyword = e.target.value.toLowerCase().trim();
        this.renderQA();
      });
    }

    const qaForm = document.getElementById("qaQuestionForm");
    if (qaForm) {
      qaForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const author = document.getElementById("qaAuthor").value.trim();
        const category = document.getElementById("qaCategory").value;
        const question = document.getElementById("qaQuestion").value.trim();

        if (!question) {
          alert("질문 내용을 입력해주세요.");
          return;
        }

        const categoryNames = {
          "track": "궤도 구조",
          "equipment": "기계화 시공",
          "standard": "정비 기준",
          "maintenance": "유지보수 공법"
        };

        StorageManager.createQA({
          author: author || "현장질문자",
          category: category,
          categoryName: categoryNames[category] || "기술문답",
          question: question
        });

        qaForm.reset();
        this.renderQA();
        AppToast.show("전문 엔지니어의 기술 답변이 성공적으로 등록되었습니다.");
      });
    }
  },

  renderQA() {
    const container = document.getElementById("qaAccordion");
    if (!container) return;

    let list = StorageManager.getQAList();

    if (this.searchKeyword) {
      list = list.filter(item => 
        item.question.toLowerCase().includes(this.searchKeyword) ||
        item.answer.toLowerCase().includes(this.searchKeyword) ||
        item.categoryName.toLowerCase().includes(this.searchKeyword)
      );
    }

    if (list.length === 0) {
      container.innerHTML = `<div style="text-align: center; color: var(--text-dim); padding: 3rem;">검색 결과가 없습니다.</div>`;
      return;
    }

    container.innerHTML = list.map((item, idx) => `
      <div class="qa-item ${idx === 0 && !this.searchKeyword ? 'active' : ''}" id="qa-item-${item.id}">
        <div class="qa-header" onclick="AppQA.toggleAccordion('${item.id}')">
          <div class="qa-title-group">
            <span class="qa-q-badge">Q</span>
            <div>
              <span class="badge-tech" style="font-size: 0.72rem; margin-bottom: 0.2rem; display: inline-block;">${item.categoryName}</span>
              <div class="qa-question-text">${item.question}</div>
              <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 0.2rem;">
                작성자: ${item.author} | 등록일: ${item.date}
              </div>
            </div>
          </div>
          <i class="fa-solid fa-chevron-down qa-toggle-icon"></i>
        </div>
        <div class="qa-body">
          ${item.answer.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}
        </div>
      </div>
    `).join('');
  },

  toggleAccordion(id) {
    const item = document.getElementById(`qa-item-${id}`);
    if (item) {
      item.classList.toggle("active");
    }
  }
};

// =================================================================
// [6] 현장 게시판 (Board)
// =================================================================
const AppBoard = {
  currentCategory: "전체",
  searchKeyword: "",

  init() {
    this.renderTabs();
    this.renderPosts();
    this.bindEvents();
  },

  bindEvents() {
    const searchInput = document.getElementById("boardSearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchKeyword = e.target.value.toLowerCase().trim();
        this.renderPosts();
      });
    }

    const newPostBtn = document.getElementById("btnNewPost");
    if (newPostBtn) {
      newPostBtn.addEventListener("click", () => {
        this.openWriteModal();
      });
    }
  },

  renderTabs() {
    const tabsContainer = document.getElementById("boardCategoryTabs");
    if (!tabsContainer) return;

    const categories = ["전체", "공지", "시공사례", "기술자료", "현장이야기"];

    tabsContainer.innerHTML = categories.map(cat => `
      <button class="board-tab ${this.currentCategory === cat ? 'active' : ''}" data-category="${cat}">
        ${cat}
      </button>
    `).join('');

    tabsContainer.querySelectorAll(".board-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        this.currentCategory = tab.getAttribute("data-category");
        this.renderTabs();
        this.renderPosts();
      });
    });
  },

  renderPosts() {
    const tbody = document.getElementById("boardTableBody");
    if (!tbody) return;

    let posts = StorageManager.getPosts();

    if (this.currentCategory !== "전체") {
      posts = posts.filter(p => p.category === this.currentCategory);
    }

    if (this.searchKeyword) {
      posts = posts.filter(p => 
        p.title.toLowerCase().includes(this.searchKeyword) ||
        p.author.toLowerCase().includes(this.searchKeyword) ||
        p.content.toLowerCase().includes(this.searchKeyword)
      );
    }

    if (posts.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-dim); padding: 3rem;">등록된 게시글이 없습니다.</td></tr>`;
      return;
    }

    tbody.innerHTML = posts.map(post => `
      <tr onclick="AppBoard.showPostDetail(${post.id})">
        <td style="text-align: center; width: 60px; color: var(--text-dim);">${post.id}</td>
        <td style="width: 100px;"><span class="${post.categoryClass}">${post.category}</span></td>
        <td>
          <div class="board-post-title">
            ${post.title}
            ${post.comments && post.comments.length > 0 ? `<span class="comment-count-badge">[${post.comments.length}]</span>` : ''}
          </div>
        </td>
        <td style="width: 130px;">${post.author}</td>
        <td style="width: 110px; color: var(--text-dim); font-size: 0.85rem;">${post.date}</td>
        <td style="width: 70px; text-align: center; color: var(--text-dim);">${post.views || 0}</td>
      </tr>
    `).join('');
  },

  showPostDetail(id) {
    StorageManager.incrementPostView(id);
    const post = StorageManager.getPostById(id);
    if (!post) return;

    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");

    const isLiked = StorageManager.isPostLiked(id);

    modalTitle.innerHTML = `<span class="${post.categoryClass}">${post.category}</span> <span style="margin-left: 0.5rem;">${post.title}</span>`;

    modalBody.innerHTML = `
      <div class="post-detail-meta">
        <span><i class="fa-solid fa-user" style="color: var(--primary-yellow);"></i> ${post.author}</span>
        <span><i class="fa-solid fa-calendar"></i> ${post.date}</span>
        <span><i class="fa-solid fa-eye"></i> 조회수 ${post.views}</span>
      </div>

      <div class="post-detail-content">
        ${post.content}
      </div>

      <div class="post-action-bar">
        <button class="btn-like ${isLiked ? 'liked' : ''}" id="btnLikePost" onclick="AppBoard.handleLike(${post.id})">
          <i class="fa-solid fa-thumbs-up"></i>
          <span>추천</span>
          <span id="postLikeCount">${post.likes || 0}</span>
        </button>
      </div>

      <div class="comment-section">
        <h4 style="color: #fff; font-size: 1.1rem; margin-bottom: 1rem;">
          <i class="fa-solid fa-comments" style="color: var(--tech-cyan);"></i> 현장 댓글 (<span id="commentTotalCount">${post.comments ? post.comments.length : 0}</span>)
        </h4>

        <div class="comment-list" id="modalCommentList">
          ${(post.comments && post.comments.length > 0) ? post.comments.map(c => `
            <div class="comment-item">
              <div class="comment-item-top">
                <span class="comment-author">${c.author}</span>
                <span class="comment-date">${c.date}</span>
              </div>
              <div class="comment-text">${c.text}</div>
            </div>
          `).join('') : '<div style="color: var(--text-dim); text-align: center; padding: 1.5rem;">등록된 댓글이 없습니다. 첫 댓글을 남겨보세요.</div>'}
        </div>

        <form id="commentForm" onsubmit="AppBoard.handleCommentSubmit(event, ${post.id})">
          <div style="display: flex; gap: 0.8rem; margin-bottom: 0.6rem;">
            <input type="text" id="commentAuthor" class="tech-input" placeholder="작성자 이름 / 직책" style="width: 180px;" required>
          </div>
          <div style="display: flex; gap: 0.8rem;">
            <input type="text" id="commentText" class="tech-input" placeholder="현장 댓글을 입력하세요..." style="flex-grow: 1;" required>
            <button type="submit" class="btn-primary" style="padding: 0.6rem 1.4rem; font-size: 0.9rem;">
              등록
            </button>
          </div>
        </form>
      </div>
    `;

    AppModal.open("commonModal");
    this.renderPosts(); // 조회수 갱신 반영
  },

  handleLike(id) {
    const result = StorageManager.togglePostLike(id);
    const likeBtn = document.getElementById("btnLikePost");
    const countEl = document.getElementById("postLikeCount");
    if (likeBtn && countEl) {
      if (result.liked) {
        likeBtn.classList.add("liked");
      } else {
        likeBtn.classList.remove("liked");
      }
      countEl.textContent = result.count;
    }
  },

  handleCommentSubmit(e, postId) {
    e.preventDefault();
    const authorInput = document.getElementById("commentAuthor");
    const textInput = document.getElementById("commentText");

    if (!textInput.value.trim()) return;

    StorageManager.addComment(postId, {
      author: authorInput.value.trim() || "현장작업자",
      text: textInput.value.trim()
    });

    this.showPostDetail(postId); // 모달 재렌더링
    AppToast.show("댓글이 등록되었습니다.");
  },

  openWriteModal() {
    const modalTitle = document.getElementById("modalTitle");
    const modalBody = document.getElementById("modalBody");

    modalTitle.innerHTML = `<i class="fa-solid fa-pen-nib" style="color: var(--primary-yellow);"></i> 새로운 현장 글 작성`;

    modalBody.innerHTML = `
      <form id="newBoardPostForm" onsubmit="AppBoard.handleCreatePost(event)">
        <div class="form-group">
          <label class="form-label">카테고리</label>
          <select id="newPostCategory" class="tech-select" required>
            <option value="시공사례">시공사례</option>
            <option value="기술자료">기술자료</option>
            <option value="현장이야기">현장이야기</option>
            <option value="공지">공지</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">작성자 / 직책</label>
          <input type="text" id="newPostAuthor" class="tech-input" placeholder="예: 궤도공사팀_홍길동" required>
        </div>
        <div class="form-group">
          <label class="form-label">글 제목</label>
          <input type="text" id="newPostTitle" class="tech-input" placeholder="현장 시공 또는 기술 공유 제목을 입력하세요" required>
        </div>
        <div class="form-group">
          <label class="form-label">상세 내용</label>
          <textarea id="newPostContent" class="tech-textarea" style="min-height: 180px;" placeholder="상세 시공 내용, 장비 운용 노하우, 현장 소식을 자세히 적어주세요." required></textarea>
        </div>
        <div style="display: flex; justify-content: flex-end; gap: 0.8rem; margin-top: 1.5rem;">
          <button type="button" class="btn-outline" onclick="AppModal.close('commonModal')">취소</button>
          <button type="submit" class="btn-primary">게시글 등록</button>
        </div>
      </form>
    `;

    AppModal.open("commonModal");
  },

  handleCreatePost(e) {
    e.preventDefault();
    const category = document.getElementById("newPostCategory").value;
    const author = document.getElementById("newPostAuthor").value.trim();
    const title = document.getElementById("newPostTitle").value.trim();
    const content = document.getElementById("newPostContent").value.trim();

    StorageManager.createPost({
      category,
      author,
      title,
      content
    });

    AppModal.close("commonModal");
    this.renderPosts();
    AppToast.show("게시글이 성공적으로 등록되었습니다.");
  }
};

// =================================================================
// [7] 방문록 (Guestbook)
// =================================================================
const AppGuestbook = {
  selectedBadge: "안전제일",

  init() {
    this.renderGuestbook();
    this.bindEvents();
  },

  bindEvents() {
    const stampBtns = document.querySelectorAll(".stamp-btn");
    stampBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        stampBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.selectedBadge = btn.getAttribute("data-badge");
      });
    });

    const form = document.getElementById("guestbookForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("gbName").value.trim();
        const org = document.getElementById("gbOrg").value.trim();
        const message = document.getElementById("gbMessage").value.trim();

        if (!message) {
          alert("방문 메시지를 입력해주세요.");
          return;
        }

        StorageManager.createGuestbookEntry({
          name: name || "철도동행인",
          organization: org || "철도 인프라 관심자",
          badge: this.selectedBadge,
          message: message
        });

        form.reset();
        this.renderGuestbook();
        AppToast.show("방문록이 성공적으로 등록되었습니다. 감사합니다!");
      });
    }
  },

  renderGuestbook() {
    const grid = document.getElementById("guestbookGrid");
    if (!grid) return;

    const list = StorageManager.getGuestbook();

    grid.innerHTML = list.map(item => `
      <div class="guestbook-card">
        <div class="guestbook-header">
          <div>
            <div class="guestbook-author">${item.name}</div>
            <div class="guestbook-org">${item.organization}</div>
          </div>
          <span class="guestbook-badge" style="background: ${item.badgeColor};">
            ${item.badge}
          </span>
        </div>
        <div class="guestbook-message">${item.message}</div>
        <div class="guestbook-date">${item.date}</div>
      </div>
    `).join('');
  }
};

// =================================================================
// [8] 공통 모달 및 토스트 알림 유틸
// =================================================================
const AppModal = {
  init() {
    const overlay = document.getElementById("commonModal");
    const closeBtn = document.getElementById("modalCloseBtn");

    if (closeBtn && overlay) {
      closeBtn.addEventListener("click", () => this.close("commonModal"));
    }

    if (overlay) {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) {
          this.close("commonModal");
        }
      });
    }

    // ESC 키 닫기
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.close("commonModal");
      }
    });
  },

  open(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("active");
      document.body.style.overflow = "hidden";
    }
  },

  close(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("active");
      document.body.style.overflow = "";
    }
  }
};

const AppToast = {
  show(message) {
    let toast = document.getElementById("appToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "appToast";
      toast.style.cssText = `
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        background: #111827;
        color: #fff;
        border: 1px solid var(--primary-yellow);
        padding: 0.9rem 1.6rem;
        border-radius: 8px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.8), 0 0 20px var(--primary-glow);
        z-index: 9999;
        font-weight: 600;
        display: flex;
        align-items: center;
        gap: 0.6rem;
        transform: translateY(100px);
        opacity: 0;
        transition: all 0.3s ease;
      `;
      document.body.appendChild(toast);
    }

    toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color: var(--primary-yellow);"></i> ${message}`;
    toast.style.transform = "translateY(0)";
    toast.style.opacity = "1";

    setTimeout(() => {
      toast.style.transform = "translateY(100px)";
      toast.style.opacity = "0";
    }, 3500);
  }
};
