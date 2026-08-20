// ==========================================
// RAILTECH - LocalStorage 데이터 관리 모듈
// ==========================================

const STORAGE_KEYS = {
  POSTS: "railtech_board_posts",
  QA: "railtech_qa_list",
  GUESTBOOK: "railtech_guestbook",
  LIKES: "railtech_user_likes",
  EQUIPMENT_FAVORITES: "railtech_equipment_favs"
};

const StorageManager = {
  // 초기 데이터 로드 및 초기화
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(RAIL_DATA.boardPosts));
    }
    if (!localStorage.getItem(STORAGE_KEYS.QA)) {
      localStorage.setItem(STORAGE_KEYS.QA, JSON.stringify(RAIL_DATA.qaList));
    }
    if (!localStorage.getItem(STORAGE_KEYS.GUESTBOOK)) {
      localStorage.setItem(STORAGE_KEYS.GUESTBOOK, JSON.stringify(RAIL_DATA.guestbook));
    }
    if (!localStorage.getItem(STORAGE_KEYS.LIKES)) {
      localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.EQUIPMENT_FAVORITES)) {
      localStorage.setItem(STORAGE_KEYS.EQUIPMENT_FAVORITES, JSON.stringify([]));
    }
  },

  // ---------------- 게시판 ----------------
  getPosts() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)) || [];
    } catch (e) {
      return RAIL_DATA.boardPosts;
    }
  },

  getPostById(id) {
    const posts = this.getPosts();
    return posts.find(p => p.id === Number(id));
  },

  createPost(post) {
    const posts = this.getPosts();
    const newPost = {
      id: Date.now(),
      category: post.category || "자유",
      categoryClass: this._getCategoryClass(post.category),
      title: post.title,
      author: post.author || "현장엔지니어",
      date: new Date().toISOString().slice(0, 10),
      views: 0,
      likes: 0,
      content: post.content,
      comments: []
    };
    posts.unshift(newPost);
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    return newPost;
  },

  incrementPostView(id) {
    const posts = this.getPosts();
    const target = posts.find(p => p.id === Number(id));
    if (target) {
      target.views = (target.views || 0) + 1;
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    }
  },

  togglePostLike(id) {
    const likes = JSON.parse(localStorage.getItem(STORAGE_KEYS.LIKES) || "[]");
    const posts = this.getPosts();
    const target = posts.find(p => p.id === Number(id));
    if (!target) return { liked: false, count: 0 };

    const index = likes.indexOf(Number(id));
    let liked = false;
    if (index === -1) {
      likes.push(Number(id));
      target.likes = (target.likes || 0) + 1;
      liked = true;
    } else {
      likes.splice(index, 1);
      target.likes = Math.max(0, (target.likes || 1) - 1);
      liked = false;
    }

    localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    return { liked, count: target.likes };
  },

  isPostLiked(id) {
    const likes = JSON.parse(localStorage.getItem(STORAGE_KEYS.LIKES) || "[]");
    return likes.includes(Number(id));
  },

  addComment(postId, commentData) {
    const posts = this.getPosts();
    const target = posts.find(p => p.id === Number(postId));
    if (target) {
      const now = new Date();
      const timeStr = `${now.toISOString().slice(0, 10)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const newComment = {
        author: commentData.author || "현장작업자",
        date: timeStr,
        text: commentData.text
      };
      target.comments = target.comments || [];
      target.comments.push(newComment);
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
      return newComment;
    }
    return null;
  },

  _getCategoryClass(cat) {
    switch (cat) {
      case "공지": return "badge-notice";
      case "시공사례": return "badge-case";
      case "기술자료": return "badge-tech";
      case "현장이야기": return "badge-story";
      default: return "badge-default";
    }
  },

  // ---------------- 전문지식 Q&A ----------------
  getQAList() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.QA)) || [];
    } catch (e) {
      return RAIL_DATA.qaList;
    }
  },

  createQA(qaData) {
    const qaList = this.getQAList();
    const newQA = {
      id: "qa-" + Date.now(),
      category: qaData.category || "general",
      categoryName: qaData.categoryName || "일반 문의",
      question: qaData.question,
      author: qaData.author || "질문자",
      date: new Date().toISOString().slice(0, 10),
      views: 1,
      answer: qaData.answer || this._generateAIAnswer(qaData.question, qaData.category)
    };
    qaList.unshift(newQA);
    localStorage.setItem(STORAGE_KEYS.QA, JSON.stringify(qaList));
    return newQA;
  },

  _generateAIAnswer(question, category) {
    // 철도 엔지니어링 지식 기반 자동 생성 답변 시뮬레이션
    return `[철도기술지원센터 수석엔지니어 자동 답변]\n\n문의하신 "${question.slice(0, 30)}..." 내용에 대한 기술 검토 의견입니다.\n\n1. 관련 기술 기준: 철도시설 기술기준(국토교통부 고시) 및 궤도정비표준시방서에 의거하여 설계 허용 오차 및 시공 규정을 준수해야 합니다.\n2. 주요 고려사항: 궤도 선형 정정 시 MTT 작업 융기량과 DTS 동적 안정화에 따른 침하량을 사전 계산하여 정밀 시공을 진행하십시오.\n3. 상세 시공 또는 설계 검토가 필요한 경우 현장 감리단 및 기술지원팀에 문의 바랍니다.`;
  },

  // ---------------- 방명록 ----------------
  getGuestbook() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.GUESTBOOK)) || [];
    } catch (e) {
      return RAIL_DATA.guestbook;
    }
  },

  createGuestbookEntry(entry) {
    const list = this.getGuestbook();
    const now = new Date();
    const timeStr = `${now.toISOString().slice(0, 10)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    
    const badgeColors = {
      "안전제일": "#ffb703",
      "현장응원": "#00b4d8",
      "기술혁신": "#7209b7",
      "방문인증": "#38b000",
      "장비최고": "#e63946"
    };

    const newEntry = {
      id: Date.now(),
      name: entry.name || "방문자",
      organization: entry.organization || "철도 동행인",
      badge: entry.badge || "방문인증",
      badgeColor: badgeColors[entry.badge] || "#ffb703",
      date: timeStr,
      message: entry.message
    };
    list.unshift(newEntry);
    localStorage.setItem(STORAGE_KEYS.GUESTBOOK, JSON.stringify(list));
    return newEntry;
  }
};
