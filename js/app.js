/**
 * Circlo Community - Global Engine & Feature Suite
 * Supports: Dark Mode, Media Posts (Img/Vid/Audio), Public Communities, AI Mode Roleplay,
 * Autonomous AI Bots, Instant Status, Stories, Votekick, Quests & Admin Moderation
 */

let activeCommunityId = "all";
let communitiesList = [];
let allPostsList = [];
let activeVotekick = null;
let currentStoryIndex = 0;
let storyTimer = null;

// Firebase Snapshot Unsubscribers
let unsubscribePosts = null;
let unsubscribeCommunities = null;
let unsubscribeChat = null;
const postCommentsUnsubscribes = {};

// -------------------------------------------------------------
// 1. App Initialization
// -------------------------------------------------------------
function initAppFeed(user) {
  initTheme();
  setupUIEventListeners();
  subscribeToCommunities();
  subscribeToPosts();
  subscribeToGlobalChat();
  initStories();
  initInstantStatusTicker();
  initVotekickSystem();
  if (window.initQuests) window.initQuests();
}

// Dark Mode Toggle
function initTheme() {
  const savedTheme = localStorage.getItem("circlo_theme") || "light";
  applyTheme(savedTheme);

  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  if (themeToggleBtn && !themeToggleBtn.dataset.initialized) {
    themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-bs-theme") || "light";
      const nextTheme = current === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      localStorage.setItem("circlo_theme", nextTheme);
    });
    themeToggleBtn.dataset.initialized = "true";
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-bs-theme", theme);
  const icon = document.getElementById("theme-toggle-icon");
  if (icon) {
    icon.className = theme === "dark" ? "bi bi-sun-fill text-warning" : "bi bi-moon-stars-fill text-secondary";
  }
}

// Bind UI Forms & Buttons
function setupUIEventListeners() {
  // Create Post Form
  const createPostForm = document.getElementById("create-post-form");
  if (createPostForm && !createPostForm.dataset.initialized) {
    createPostForm.addEventListener("submit", handleCreatePost);
    createPostForm.dataset.initialized = "true";
  }

  // Create Community Form
  const createCommunityForm = document.getElementById("create-community-form");
  if (createCommunityForm && !createCommunityForm.dataset.initialized) {
    createCommunityForm.addEventListener("submit", handleCreateCommunity);
    createCommunityForm.dataset.initialized = "true";
  }

  // Global Chat send forms (desktop & mobile)
  const chatForm = document.getElementById("global-chat-form");
  if (chatForm && !chatForm.dataset.initialized) {
    chatForm.addEventListener("submit", (e) => handleSendChatMessage(e, "global-chat-input"));
    chatForm.dataset.initialized = "true";
  }

  const chatFormMobile = document.getElementById("global-chat-form-mobile");
  if (chatFormMobile && !chatFormMobile.dataset.initialized) {
    chatFormMobile.addEventListener("submit", (e) => handleSendChatMessage(e, "global-chat-input-mobile"));
    chatFormMobile.dataset.initialized = "true";
  }

  // Instant Status Form
  const instantForm = document.getElementById("instant-status-form");
  if (instantForm && !instantForm.dataset.initialized) {
    instantForm.addEventListener("submit", handlePostInstantStatus);
    instantForm.dataset.initialized = "true";
  }

  // Stories Form
  const storyForm = document.getElementById("create-story-form");
  if (storyForm && !storyForm.dataset.initialized) {
    storyForm.addEventListener("submit", handleCreateStory);
    storyForm.dataset.initialized = "true";
  }

  // AI Persona Chat Form
  const aiChatForm = document.getElementById("ai-persona-chat-form");
  if (aiChatForm && !aiChatForm.dataset.initialized) {
    aiChatForm.addEventListener("submit", handleSendAiPersonaMessage);
    aiChatForm.dataset.initialized = "true";
  }

  // Votekick Form
  const votekickForm = document.getElementById("initiate-votekick-form");
  if (votekickForm && !votekickForm.dataset.initialized) {
    votekickForm.addEventListener("submit", handleInitiateVotekick);
    votekickForm.dataset.initialized = "true";
  }

  // Search input
  const searchInput = document.getElementById("global-search-input");
  if (searchInput && !searchInput.dataset.initialized) {
    searchInput.addEventListener("input", (e) => {
      filterPosts(e.target.value.toLowerCase().trim());
    });
    searchInput.dataset.initialized = "true";
  }
}

// -------------------------------------------------------------
// 2. Public Communities Management (Firestore & Seeded defaults)
// -------------------------------------------------------------
function subscribeToCommunities() {
  if (!db) return;

  if (unsubscribeCommunities) unsubscribeCommunities();

  unsubscribeCommunities = db.collection("communities")
    .orderBy("memberCount", "desc")
    .onSnapshot(async (snapshot) => {
      if (snapshot.empty) {
        await seedPublicCommunities();
        return;
      }

      communitiesList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      renderCommunitiesNav(communitiesList);
      renderCommunitySelectDropdown(communitiesList);
      updateActiveCommunityBanner();
    }, (error) => {
      console.warn("Communities snapshot listener notice:", error);
    });
}

// Pre-seed diverse public communities
async function seedPublicCommunities() {
  if (!db) return;
  const initialCommunities = [
    {
      id: "worldwide-hub",
      name: "Worldwide Hub",
      description: "The global crossroads for everyone to connect, converse, and share discoveries.",
      icon: "🌍",
      memberCount: 42,
      members: ["system_admin", currentUser?.uid || "guest"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "ai-sanctuary",
      name: "AI & Singularity",
      description: "Discussions on generative AI, neural agents, LLMs, and the future of machine intelligence.",
      icon: "🤖",
      memberCount: 38,
      members: ["system_admin"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "gaming-lounge",
      name: "Gaming & Esports",
      description: "Clips, setups, game releases, speedruns, and weekend multiplayer squads.",
      icon: "🎮",
      memberCount: 29,
      members: ["system_admin"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "creators-studio",
      name: "Creators & Design",
      description: "Showcase UI/UX, illustrations, 3D renders, video edits, and design concepts.",
      icon: "🎨",
      memberCount: 34,
      members: ["system_admin"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "startups-hustle",
      name: "Startups & Builders",
      description: "Building in public, indie hacker journeys, SaaS metrics, and founder milestones.",
      icon: "🚀",
      memberCount: 25,
      members: ["system_admin"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "roleplay-tavern",
      name: "Roleplay & Lore",
      description: "Fantasy storytelling, tabletop lore, creative writing, and adventures.",
      icon: "🎭",
      memberCount: 19,
      members: ["system_admin"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "lofi-chill",
      name: "Lofi & Music",
      description: "Audio snippets, playlists, chill beats to study and relax to.",
      icon: "🎵",
      memberCount: 31,
      members: ["system_admin"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }
  ];

  try {
    const batch = db.batch();
    initialCommunities.forEach(c => {
      const docRef = db.collection("communities").doc(c.id);
      batch.set(docRef, c);
    });
    await batch.commit();
  } catch (err) {
    console.warn("Public communities seeding notice:", err);
  }
}

function renderCommunitiesNav(communities) {
  const container = document.getElementById("sidebar-communities-list");
  if (!container) return;

  container.innerHTML = communities.map(c => {
    const isActive = activeCommunityId === c.id;
    return `
      <button 
        class="list-group-item list-group-item-action border-0 d-flex align-items-center justify-content-between rounded-3 mb-1 px-3 py-2 community-nav-item ${isActive ? 'active shadow-sm' : ''}" 
        onclick="switchCommunity('${c.id}')"
      >
        <div class="d-flex align-items-center text-truncate">
          <span class="fs-5 me-2">${c.icon || '🌐'}</span>
          <span class="fw-medium text-truncate">${escapeHtml(c.name)}</span>
        </div>
        <span class="badge ${isActive ? 'bg-light text-primary' : 'bg-secondary-subtle text-secondary'} rounded-pill ms-2">
          ${c.memberCount || 1}
        </span>
      </button>
    `;
  }).join("");
}

function renderCommunitySelectDropdown(communities) {
  const select = document.getElementById("post-community-select");
  if (!select) return;

  select.innerHTML = communities.map(c => `
    <option value="${c.id}" ${activeCommunityId === c.id ? 'selected' : ''}>
      ${c.icon || '🌐'} ${escapeHtml(c.name)}
    </option>
  `).join("");
}

function switchCommunity(communityId) {
  activeCommunityId = communityId;
  
  const allNavBtn = document.getElementById("nav-all-posts");
  if (allNavBtn) {
    if (communityId === "all") {
      allNavBtn.classList.add("active", "shadow-sm");
    } else {
      allNavBtn.classList.remove("active", "shadow-sm");
    }
  }

  renderCommunitiesNav(communitiesList);
  updateActiveCommunityBanner();
  subscribeToPosts();
}

function updateActiveCommunityBanner() {
  const banner = document.getElementById("community-header-banner");
  if (!banner) return;

  if (activeCommunityId === "all") {
    banner.innerHTML = `
      <div class="card border-0 welcome-banner text-white p-4 rounded-4 mb-3 shadow-sm">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <div class="d-flex gap-2 mb-2 flex-wrap">
              <span class="badge bg-light text-primary fw-semibold px-3 py-1 rounded-pill">
                <i class="bi bi-globe me-1"></i> WORLDWIDE NETWORK
              </span>
              <span class="badge bg-white bg-opacity-25 text-white fw-medium px-3 py-1 rounded-pill">
                <i class="bi bi-robot me-1"></i> AI POWERED
              </span>
            </div>
            <h2 class="fw-bold mb-2">Find your people. Start a conversation.</h2>
            <p class="text-white-50 mb-3 max-w-lg">
              Post rich media, join public communities, engage with AI personas, and connect globally with zero noise.
            </p>
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-light fw-semibold text-primary px-4 rounded-pill shadow-sm" onclick="openCreatePostModal()">
                <i class="bi bi-pencil-square me-2"></i>Create Post
              </button>
              <button class="btn btn-outline-light rounded-pill px-3" onclick="openAiModeModal()">
                <i class="bi bi-stars me-1"></i> AI Mode & Roleplay
              </button>
              <button class="btn btn-outline-light rounded-pill px-3" onclick="openMinigamesModal()">
                <i class="bi bi-controller me-1"></i> Arcade & Riddles
              </button>
            </div>
          </div>
          <div class="d-none d-md-block opacity-75">
            <span style="font-size: 5rem; line-height: 1;">🌍</span>
          </div>
        </div>
      </div>
    `;
    return;
  }

  const community = communitiesList.find(c => c.id === activeCommunityId);
  if (!community) return;

  const isMember = currentUser && Array.isArray(community.members) && community.members.includes(currentUser.uid);

  banner.innerHTML = `
    <div class="card border-0 bg-body p-4 rounded-4 mb-3 shadow-sm border border-light">
      <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div class="d-flex align-items-center gap-3">
          <div class="community-icon-lg bg-primary-subtle text-primary rounded-4 d-flex align-items-center justify-content-center" style="width: 64px; height: 64px; font-size: 2rem;">
            ${community.icon || '🌐'}
          </div>
          <div>
            <div class="d-flex align-items-center gap-2">
              <h2 class="fw-bold mb-0">${escapeHtml(community.name)}</h2>
              <span class="badge bg-secondary-subtle text-secondary rounded-pill">
                ${community.memberCount || 1} members
              </span>
            </div>
            <p class="text-muted mb-0 mt-1">${escapeHtml(community.description || "A worldwide discussion circle.")}</p>
          </div>
        </div>
        <div class="d-flex gap-2">
          <button class="btn ${isMember ? 'btn-outline-danger' : 'btn-primary'} rounded-pill px-4 fw-medium" onclick="toggleJoinCommunity('${community.id}')">
            <i class="bi ${isMember ? 'bi-box-arrow-right' : 'bi-person-plus-fill'} me-1"></i> ${isMember ? 'Leave' : 'Join'}
          </button>
          <button class="btn btn-outline-primary rounded-pill px-3" onclick="openCreatePostModal('${community.id}')">
            <i class="bi bi-plus-lg"></i> Post
          </button>
        </div>
      </div>
    </div>
  `;
}

async function toggleJoinCommunity(communityId) {
  if (!currentUser) {
    showToast("Please sign in to join communities.", "warning");
    return;
  }

  const community = communitiesList.find(c => c.id === communityId);
  if (!community || !db) return;

  const isMember = Array.isArray(community.members) && community.members.includes(currentUser.uid);
  const commRef = db.collection("communities").doc(communityId);

  try {
    if (isMember) {
      await commRef.update({
        members: firebase.firestore.FieldValue.arrayRemove(currentUser.uid),
        memberCount: firebase.firestore.FieldValue.increment(-1)
      });
      showToast(`Left ${community.name}`, "info");
    } else {
      await commRef.update({
        members: firebase.firestore.FieldValue.arrayUnion(currentUser.uid),
        memberCount: firebase.firestore.FieldValue.increment(1)
      });
      showToast(`Joined ${community.name}!`, "success");
    }
  } catch (err) {
    console.error("Join error:", err);
  }
}

async function handleCreateCommunity(e) {
  e.preventDefault();
  if (!assertNotGuest("create a new community")) return;

  const nameInput = document.getElementById("community-name-input");
  const descInput = document.getElementById("community-desc-input");
  const iconInput = document.getElementById("community-icon-input");

  const name = nameInput.value.trim();
  const desc = descInput.value.trim();
  const icon = iconInput.value.trim() || "🌐";

  if (!name) return;

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const communityRef = db.collection("communities").doc(slug);

  try {
    const existing = await communityRef.get();
    if (existing.exists) {
      showToast("Community name already in use! Try another.", "warning");
      return;
    }

    await communityRef.set({
      name: name,
      description: desc,
      icon: icon,
      creatorId: currentUser.uid,
      creatorName: currentUser.displayName || "Global User",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      memberCount: 1,
      members: [currentUser.uid]
    });

    const modalEl = document.getElementById("createCommunityModal");
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
    e.target.reset();

    showToast(`Community "${name}" launched!`, "success");
    switchCommunity(slug);
  } catch (error) {
    showToast("Failed to create community: " + error.message, "danger");
  }
}

// -------------------------------------------------------------
// 3. Rich Media Posts (Image, Video, Audio) - Real-time Firestore
// -------------------------------------------------------------
function subscribeToPosts() {
  if (!db) return;

  if (unsubscribePosts) unsubscribePosts();

  const postsFeed = document.getElementById("posts-feed-container");
  if (postsFeed) {
    postsFeed.innerHTML = `
      <div class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="text-muted mt-2">Loading live posts from around the world...</p>
      </div>
    `;
  }

  let query = db.collection("posts").orderBy("createdAt", "desc").limit(60);

  if (activeCommunityId !== "all") {
    query = query.where("communityId", "==", activeCommunityId);
  }

  unsubscribePosts = query.onSnapshot((snapshot) => {
    allPostsList = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    renderPosts(allPostsList);
  }, (error) => {
    console.warn("Posts index notice, falling back to local filter:", error);
    if (activeCommunityId !== "all") {
      db.collection("posts").orderBy("createdAt", "desc").limit(60).onSnapshot((allSnap) => {
        allPostsList = allSnap.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(p => p.communityId === activeCommunityId);
        renderPosts(allPostsList);
      });
    } else {
      renderPosts([]);
    }
  });
}

function renderPosts(posts) {
  const container = document.getElementById("posts-feed-container");
  if (!container) return;

  if (posts.length === 0) {
    container.innerHTML = `
      <div class="card border-0 bg-body rounded-4 p-5 text-center shadow-sm my-3">
        <div class="display-3 mb-3 text-muted">💬</div>
        <h4 class="fw-bold">No posts here yet</h4>
        <p class="text-muted max-w-sm mx-auto mb-4">
          ${activeCommunityId === 'all' 
            ? "Be the first person in the world to start a conversation!" 
            : "No one has posted in this community yet. Share your thoughts or media!"}
        </p>
        <div>
          <button class="btn btn-primary rounded-pill px-4 py-2 fw-medium shadow-sm" onclick="openCreatePostModal('${activeCommunityId === 'all' ? '' : activeCommunityId}')">
            <i class="bi bi-pencil-fill me-2"></i>Create the First Post
          </button>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = posts.map(post => {
    const isLiked = currentUser && Array.isArray(post.likedBy) && post.likedBy.includes(currentUser.uid);
    const isAuthor = currentUser && post.authorId === currentUser.uid;
    const authorAvatar = post.authorPhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(post.authorName || 'User')}`;
    const formattedDate = formatTimestamp(post.createdAt);

    // Media rendering: Image, Video, or Audio
    let mediaHtml = "";
    if (post.mediaType === "image" && post.mediaUrl) {
      mediaHtml = `
        <div class="post-media-container mb-3 overflow-hidden rounded-3 border">
          <img src="${escapeHtml(post.mediaUrl)}" class="img-fluid w-100" style="max-height: 440px; object-fit: cover;" alt="Post Media" loading="lazy">
        </div>
      `;
    } else if (post.mediaType === "video" && post.mediaUrl) {
      mediaHtml = `
        <div class="post-media-container mb-3 overflow-hidden rounded-3 border ratio ratio-16x9">
          <video controls preload="metadata" class="w-100">
            <source src="${escapeHtml(post.mediaUrl)}">
            Your browser does not support video playback.
          </video>
        </div>
      `;
    } else if (post.mediaType === "audio" && post.mediaUrl) {
      mediaHtml = `
        <div class="post-media-container mb-3 p-3 bg-body-tertiary rounded-3 border d-flex align-items-center gap-3">
          <div class="bg-primary text-white p-2 rounded-circle">
            <i class="bi bi-music-note-beamed fs-5"></i>
          </div>
          <audio controls class="w-100">
            <source src="${escapeHtml(post.mediaUrl)}">
            Your browser does not support the audio element.
          </audio>
        </div>
      `;
    }

    return `
      <article class="card border-0 bg-body rounded-4 mb-3 shadow-sm post-card transition-all" id="post-${post.id}">
        <div class="card-body p-4">
          <!-- Post Author Header -->
          <div class="d-flex align-items-center justify-content-between mb-3">
            <div class="d-flex align-items-center gap-2">
              <img src="${authorAvatar}" alt="${escapeHtml(post.authorName || 'Author')}" class="rounded-circle border" width="42" height="42" style="object-fit: cover;">
              <div>
                <div class="d-flex align-items-center gap-2">
                  <span class="fw-bold">${escapeHtml(post.authorName || 'Global User')}</span>
                  ${post.authorBadge ? `<span class="badge bg-primary-subtle text-primary border-0 rounded-pill px-2" style="font-size:0.75rem;">${escapeHtml(post.authorBadge)}</span>` : ''}
                  <button class="badge bg-secondary-subtle text-secondary border-0 rounded-pill px-2 py-1" onclick="switchCommunity('${post.communityId}')">
                    ${post.communityIcon || '🌐'} ${escapeHtml(post.communityName || 'Global')}
                  </button>
                </div>
                <small class="text-muted">${formattedDate}</small>
              </div>
            </div>

            <!-- Controls (Delete, Votekick, Admin) -->
            <div class="dropdown">
              <button class="btn btn-light btn-sm rounded-circle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                <i class="bi bi-three-dots"></i>
              </button>
              <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0">
                ${isAuthor || isAdmin ? `
                  <li>
                    <button class="dropdown-item text-danger d-flex align-items-center gap-2" onclick="deletePost('${post.id}')">
                      <i class="bi bi-trash"></i> Delete Post
                    </button>
                  </li>
                ` : ''}
                ${!isAuthor ? `
                  <li>
                    <button class="dropdown-item text-warning d-flex align-items-center gap-2" onclick="openVotekickModal('${post.authorId}', '${escapeHtml(post.authorName || 'User')}')">
                      <i class="bi bi-shield-slash"></i> Initiate Votekick
                    </button>
                  </li>
                ` : ''}
                ${isAdmin ? `
                  <li><hr class="dropdown-divider"></li>
                  <li>
                    <button class="dropdown-item text-danger d-flex align-items-center gap-2" onclick="adminBanUser('${post.authorId}', '${escapeHtml(post.authorName)}')">
                      <i class="bi bi-ban"></i> [Admin] Ban User
                    </button>
                  </li>
                ` : ''}
              </ul>
            </div>
          </div>

          <!-- Post Content -->
          <h5 class="fw-bold mb-2">${escapeHtml(post.title || '')}</h5>
          <p class="text-body-secondary mb-3 post-content-body" style="white-space: pre-line; line-height: 1.6;">${escapeHtml(post.content || '')}</p>

          <!-- Media Attachment -->
          ${mediaHtml}

          <!-- Post Actions (Like, Comment, Share) -->
          <div class="d-flex align-items-center gap-2 pt-2 border-top">
            <button 
              class="btn btn-sm ${isLiked ? 'btn-danger' : 'btn-light text-secondary'} rounded-pill px-3 py-1 d-flex align-items-center gap-2 transition-all"
              onclick="toggleLikePost('${post.id}')"
            >
              <i class="bi ${isLiked ? 'bi-heart-fill' : 'bi-heart'}"></i>
              <span class="fw-medium">${post.likes || 0}</span>
            </button>

            <button 
              class="btn btn-light btn-sm text-secondary rounded-pill px-3 py-1 d-flex align-items-center gap-2"
              onclick="togglePostComments('${post.id}')"
            >
              <i class="bi bi-chat-dots"></i>
              <span class="fw-medium">${post.commentsCount || 0} Comments</span>
            </button>

            <button 
              class="btn btn-light btn-sm text-secondary rounded-pill px-3 py-1 ms-auto d-flex align-items-center gap-1"
              onclick="copyPostLink('${post.id}')"
              title="Copy Link"
            >
              <i class="bi bi-share"></i>
            </button>
          </div>

          <!-- Expandable Comments Section -->
          <div class="comments-section mt-3 pt-3 border-top d-none" id="comments-section-${post.id}">
            <h6 class="fw-bold mb-3 small text-uppercase text-muted">Discussion</h6>
            <div class="comments-list mb-3" id="comments-list-${post.id}">
              <div class="text-muted small">Loading comments...</div>
            </div>
            
            <!-- Comment Input -->
            <form onsubmit="handleSendComment(event, '${post.id}')" class="d-flex gap-2">
              <input 
                type="text" 
                class="form-control rounded-pill bg-body-tertiary border-0 px-3" 
                placeholder="Write a comment..." 
                id="comment-input-${post.id}"
                required
              >
              <button type="submit" class="btn btn-primary rounded-pill px-3">
                <i class="bi bi-send-fill"></i>
              </button>
            </form>
          </div>

        </div>
      </article>
    `;
  }).join("");
}

// Create a new Post (with image, video, audio)
async function handleCreatePost(e) {
  e.preventDefault();
  if (!assertNotGuest("publish a public post")) return;
  if (!currentUser || !db) return;

  const titleInput = document.getElementById("post-title-input");
  const contentInput = document.getElementById("post-content-input");
  const communitySelect = document.getElementById("post-community-select");
  const mediaTypeSelect = document.getElementById("post-media-type");
  const mediaUrlInput = document.getElementById("post-media-url");

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const communityId = communitySelect.value;
  const mediaType = mediaTypeSelect ? mediaTypeSelect.value : "none";
  const mediaUrl = mediaUrlInput ? mediaUrlInput.value.trim() : "";

  const community = communitiesList.find(c => c.id === communityId) || {
    name: "General",
    icon: "🌍"
  };

  if (!title || !content) return;

  const submitBtn = document.getElementById("create-post-submit-btn");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Publishing...`;
  }

  try {
    await db.collection("posts").add({
      title,
      content,
      communityId,
      communityName: community.name,
      communityIcon: community.icon || "🌐",
      mediaType,
      mediaUrl,
      authorId: currentUser.uid,
      authorName: currentUser.displayName || currentUser.email.split("@")[0] || "Global User",
      authorEmail: currentUser.email || "",
      authorPhoto: currentUser.photoURL || "",
      authorBadge: currentUserProfile?.badge || "🚀 Explorer",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      likes: 0,
      likedBy: [],
      commentsCount: 0
    });

    const modalEl = document.getElementById("createPostModal");
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
    e.target.reset();

    showToast("Post published worldwide!", "success");
    if (window.completeQuest) completeQuest("mediaPost", 80, "Creator's Voice");
  } catch (error) {
    showToast("Failed to create post: " + error.message, "danger");
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `Publish Post`;
    }
  }
}

async function toggleLikePost(postId) {
  if (!assertNotGuest("like posts")) return;
  if (!currentUser || !db) return;

  const post = allPostsList.find(p => p.id === postId);
  if (!post) return;

  const isLiked = Array.isArray(post.likedBy) && post.likedBy.includes(currentUser.uid);
  const postRef = db.collection("posts").doc(postId);

  try {
    if (isLiked) {
      await postRef.update({
        likedBy: firebase.firestore.FieldValue.arrayRemove(currentUser.uid),
        likes: firebase.firestore.FieldValue.increment(-1)
      });
    } else {
      await postRef.update({
        likedBy: firebase.firestore.FieldValue.arrayUnion(currentUser.uid),
        likes: firebase.firestore.FieldValue.increment(1)
      });
    }
  } catch (err) {
    console.error("Like error:", err);
  }
}

async function deletePost(postId) {
  if (!confirm("Are you sure you want to delete this post?")) return;
  if (!db) return;

  try {
    await db.collection("posts").doc(postId).delete();
    showToast("Post removed.", "info");
  } catch (err) {
    showToast("Failed to delete post: " + err.message, "danger");
  }
}

// -------------------------------------------------------------
// 4. Post Comments System
// -------------------------------------------------------------
function togglePostComments(postId) {
  const section = document.getElementById(`comments-section-${postId}`);
  if (!section) return;

  if (section.classList.contains("d-none")) {
    section.classList.remove("d-none");
    subscribeToPostComments(postId);
  } else {
    section.classList.add("d-none");
    if (postCommentsUnsubscribes[postId]) {
      postCommentsUnsubscribes[postId]();
      delete postCommentsUnsubscribes[postId];
    }
  }
}

function subscribeToPostComments(postId) {
  if (!db) return;
  const list = document.getElementById(`comments-list-${postId}`);
  if (!list) return;

  if (postCommentsUnsubscribes[postId]) {
    postCommentsUnsubscribes[postId]();
  }

  postCommentsUnsubscribes[postId] = db.collection("posts")
    .doc(postId)
    .collection("comments")
    .orderBy("createdAt", "asc")
    .onSnapshot((snapshot) => {
      if (snapshot.empty) {
        list.innerHTML = `<div class="text-muted small py-1">No comments yet. Be the first to reply!</div>`;
        return;
      }

      list.innerHTML = snapshot.docs.map(doc => {
        const c = doc.data();
        const avatar = c.authorPhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(c.authorName || 'User')}`;
        return `
          <div class="d-flex align-items-start gap-2 mb-2 p-2 bg-body-tertiary rounded-3">
            <img src="${avatar}" alt="${escapeHtml(c.authorName)}" class="rounded-circle" width="28" height="28">
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-center">
                <span class="fw-bold small">${escapeHtml(c.authorName || 'User')}</span>
                <span class="text-muted" style="font-size: 0.75rem;">${formatTimestamp(c.createdAt)}</span>
              </div>
              <p class="mb-0 small text-body-secondary">${escapeHtml(c.text || '')}</p>
            </div>
          </div>
        `;
      }).join("");
    }, (err) => {
      console.warn("Comments snapshot error:", err);
    });
}

async function handleSendComment(e, postId) {
  e.preventDefault();
  if (!assertNotGuest("post a comment")) return;
  if (!currentUser || !db) return;

  const input = document.getElementById(`comment-input-${postId}`);
  const text = input ? input.value.trim() : "";
  if (!text) return;

  try {
    input.value = "";
    await db.collection("posts").doc(postId).collection("comments").add({
      text,
      authorId: currentUser.uid,
      authorName: currentUser.displayName || currentUser.email.split("@")[0] || "User",
      authorPhoto: currentUser.photoURL || "",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    await db.collection("posts").doc(postId).update({
      commentsCount: firebase.firestore.FieldValue.increment(1)
    });
  } catch (err) {
    showToast("Failed to post comment: " + err.message, "danger");
  }
}

// -------------------------------------------------------------
// 5. Global Live Chat & Autonomous Public AI Bots
// -------------------------------------------------------------
function subscribeToGlobalChat() {
  if (!db) return;
  if (unsubscribeChat) unsubscribeChat();

  const chatContainer = document.getElementById("chat-messages-container");
  const chatContainerMobile = document.getElementById("chat-messages-container-mobile");
  if (!chatContainer && !chatContainerMobile) return;

  unsubscribeChat = db.collection("messages")
    .orderBy("createdAt", "asc")
    .limitToLast(60)
    .onSnapshot((snapshot) => {
      const renderContent = (container) => {
        if (!container) return;
        if (snapshot.empty) {
          container.innerHTML = `
            <div class="text-center text-muted p-4 my-auto">
              <i class="bi bi-chat-square-text display-4 opacity-50"></i>
              <p class="mt-2 mb-0 small">No messages yet in the Global Chat.<br>Say hello to the world!</p>
            </div>
          `;
          return;
        }

        container.innerHTML = snapshot.docs.map(doc => {
          const msg = doc.data();
          const isMine = currentUser && msg.authorId === currentUser.uid;
          const isBot = msg.isBot || false;
          const avatar = msg.authorPhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(msg.authorName || 'User')}`;
          
          return `
            <div class="d-flex gap-2 mb-3 ${isMine ? 'justify-content-end' : ''}">
              ${!isMine ? `<img src="${avatar}" class="rounded-circle mt-1 border" width="30" height="30" alt="${escapeHtml(msg.authorName)}">` : ''}
              <div style="max-width: 80%;">
                <div class="d-flex align-items-center gap-2 mb-1 ${isMine ? 'justify-content-end' : ''}">
                  <span class="small fw-semibold text-body-secondary">${escapeHtml(msg.authorName || 'Global User')}</span>
                  ${isBot ? `<span class="badge bg-primary-subtle text-primary border rounded-pill" style="font-size: 0.65rem;">AI BOT</span>` : ''}
                  <span class="text-muted" style="font-size: 0.7rem;">${formatTimestamp(msg.createdAt)}</span>
                </div>
                <div class="p-2 px-3 rounded-4 ${isMine ? 'bg-primary text-white' : 'bg-body-secondary text-body shadow-sm'}" style="word-break: break-word;">
                  ${escapeHtml(msg.text || '')}
                </div>
              </div>
              ${isMine ? `<img src="${avatar}" class="rounded-circle mt-1 border" width="30" height="30" alt="Me">` : ''}
            </div>
          `;
        }).join("");

        container.scrollTop = container.scrollHeight;
      };

      renderContent(chatContainer);
      renderContent(chatContainerMobile);
    }, (err) => {
      console.warn("Global chat listener notice:", err);
    });
}

async function handleSendChatMessage(e, inputId = "global-chat-input") {
  e.preventDefault();
  if (!assertNotGuest("chat in Global Live Chat")) return;
  if (!currentUser || !db) return;

  const input = document.getElementById(inputId);
  const text = input ? input.value.trim() : "";
  if (!text) return;

  input.value = "";

  try {
    await db.collection("messages").add({
      text,
      authorId: currentUser.uid,
      authorName: currentUser.displayName || currentUser.email.split("@")[0] || "Global User",
      authorPhoto: currentUser.photoURL || "",
      isBot: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    if (window.completeQuest) completeQuest("chat", 40, "Word to the World");

    // Autonomous AI Bot Reaction in chat
    if (window.checkBotLiveChatReaction) {
      const reaction = window.checkBotLiveChatReaction(text, currentUser.displayName || "User");
      if (reaction) {
        setTimeout(async () => {
          try {
            await db.collection("messages").add({
              text: reaction.reply,
              authorId: reaction.bot.uid,
              authorName: reaction.bot.name,
              authorPhoto: reaction.bot.avatar,
              isBot: true,
              createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
          } catch (botErr) {
            console.warn("Bot chat note:", botErr);
          }
        }, 1200);
      }
    }
  } catch (error) {
    showToast("Failed to send message: " + error.message, "danger");
  }
}

// -------------------------------------------------------------
// 6. Instant Mode ("What are you doing right now?")
// -------------------------------------------------------------
const INSTANT_STATUS_KEY = "circlo_instant_statuses_v1";

function initInstantStatusTicker() {
  renderInstantStatuses();
}

function renderInstantStatuses() {
  const container = document.getElementById("instant-status-ticker");
  if (!container) return;

  const raw = localStorage.getItem(INSTANT_STATUS_KEY);
  let statuses = [];
  if (raw) {
    try { statuses = JSON.parse(raw); } catch (e) {}
  }

  // Pre-seed default live friend activity
  if (statuses.length === 0) {
    statuses = [
      { emoji: "🎧", text: "Listening to synthwave beats", authorName: "Alex (Tokyo)", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Alex" },
      { emoji: "💻", text: "Deploying Circlo to Vercel", authorName: "Devin (San Francisco)", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Devin" },
      { emoji: "☕", text: "Sipping fresh espresso", authorName: "Sophia (Milan)", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Sophia" },
      { emoji: "🎮", text: "Playing Elden Ring", authorName: "Jin (Seoul)", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Jin" }
    ];
  }

  container.innerHTML = statuses.map(s => `
    <div class="instant-status-pill d-flex align-items-center gap-2 bg-body rounded-pill px-3 py-1 border shadow-sm flex-shrink-0">
      <span class="fs-5">${s.emoji}</span>
      <div class="small text-truncate" style="max-width: 180px;">
        <strong class="d-block text-truncate" style="font-size: 0.75rem;">${escapeHtml(s.authorName)}</strong>
        <span class="text-muted text-truncate">${escapeHtml(s.text)}</span>
      </div>
    </div>
  `).join("");
}

function handlePostInstantStatus(e) {
  e.preventDefault();
  if (!assertNotGuest("share an instant status")) return;

  const emojiSelect = document.getElementById("instant-emoji-select");
  const textInput = document.getElementById("instant-text-input");

  const emoji = emojiSelect ? emojiSelect.value : "⚡";
  const text = textInput ? textInput.value.trim() : "";
  if (!text) return;

  const newStatus = {
    emoji,
    text,
    authorName: currentUser.displayName || "Global User",
    avatar: currentUser.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=User`,
    timestamp: Date.now()
  };

  const raw = localStorage.getItem(INSTANT_STATUS_KEY);
  let statuses = [];
  if (raw) { try { statuses = JSON.parse(raw); } catch (e) {} }
  statuses.unshift(newStatus);
  if (statuses.length > 15) statuses.pop();
  localStorage.setItem(INSTANT_STATUS_KEY, JSON.stringify(statuses));

  renderInstantStatuses();
  textInput.value = "";

  // Close modal
  const modalEl = document.getElementById("instantStatusModal");
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  showToast("Instant Status updated! ⚡", "success");
  if (window.completeQuest) completeQuest("instantStatus", 30, "Current State");
}

// -------------------------------------------------------------
// 7. Stories System (Carousel & Fullscreen Viewer)
// -------------------------------------------------------------
const STORIES_KEY = "circlo_stories_v1";
let communityStories = [];

function initStories() {
  const raw = localStorage.getItem(STORIES_KEY);
  if (raw) {
    try { communityStories = JSON.parse(raw); } catch (e) {}
  }

  if (communityStories.length === 0) {
    communityStories = [
      {
        id: "story_1",
        authorName: "CircloBot",
        authorAvatar: "https://api.dicebear.com/7.x/bottts/svg?seed=CircloGuideBot&backgroundColor=4f46e5",
        caption: "Welcome to Circlo Global Stories! Connect and share your moments 🌐✨",
        bg: "linear-gradient(135deg, #4f46e5, #7c3aed)",
        timeAgo: "1h ago"
      },
      {
        id: "story_2",
        authorName: "Nova-7",
        authorAvatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Nova7Cyber&backgroundColor=06b6d4",
        caption: "Sunset over Neo-Tokyo looks electric tonight 🌆⚡",
        bg: "linear-gradient(135deg, #06b6d4, #3b82f6)",
        timeAgo: "2h ago"
      },
      {
        id: "story_3",
        authorName: "Luna",
        authorAvatar: "https://api.dicebear.com/7.x/bottts/svg?seed=LunaAnime&backgroundColor=ec4899",
        caption: "Remember: You are capable of amazing things today! (≧▽≦)💖",
        bg: "linear-gradient(135deg, #ec4899, #f43f5e)",
        timeAgo: "3h ago"
      }
    ];
  }

  renderStoriesTray();
}

function renderStoriesTray() {
  const container = document.getElementById("stories-tray-container");
  if (!container) return;

  container.innerHTML = `
    <!-- Add Story Button -->
    <div class="story-item text-center flex-shrink-0 cursor-pointer" onclick="openCreateStoryModal()" style="width: 72px;">
      <div class="story-ring story-ring-add rounded-circle p-1 mb-1 d-inline-block position-relative">
        <img src="${currentUser?.photoURL || 'https://api.dicebear.com/7.x/initials/svg?seed=Me'}" class="rounded-circle" width="56" height="56" style="object-fit:cover;">
        <span class="position-absolute bottom-0 end-0 bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style="width: 20px; height: 20px; font-size: 12px; border: 2px solid white;">+</span>
      </div>
      <div class="small text-truncate" style="font-size: 0.72rem;">Add Story</div>
    </div>
  ` + communityStories.map((story, idx) => `
    <div class="story-item text-center flex-shrink-0 cursor-pointer" onclick="viewStory(${idx})" style="width: 72px;">
      <div class="story-ring story-ring-active rounded-circle p-1 mb-1 d-inline-block">
        <img src="${story.authorAvatar}" class="rounded-circle" width="56" height="56" style="object-fit: cover;">
      </div>
      <div class="small text-truncate" style="font-size: 0.72rem;">${escapeHtml(story.authorName)}</div>
    </div>
  `).join("");
}

function viewStory(index) {
  currentStoryIndex = index;
  const story = communityStories[index];
  if (!story) return;

  const modalEl = document.getElementById("storyViewerModal");
  const authorEl = document.getElementById("story-viewer-author");
  const avatarEl = document.getElementById("story-viewer-avatar");
  const captionEl = document.getElementById("story-viewer-caption");
  const bgEl = document.getElementById("story-viewer-canvas");
  const timeEl = document.getElementById("story-viewer-time");

  if (authorEl) authorEl.textContent = story.authorName;
  if (avatarEl) avatarEl.src = story.authorAvatar;
  if (captionEl) captionEl.textContent = story.caption;
  if (bgEl) bgEl.style.background = story.bg;
  if (timeEl) timeEl.textContent = story.timeAgo || "Just now";

  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function handleCreateStory(e) {
  e.preventDefault();
  if (!assertNotGuest("create a story")) return;

  const captionInput = document.getElementById("story-caption-input");
  const bgSelect = document.getElementById("story-gradient-select");

  const caption = captionInput.value.trim();
  const bg = bgSelect ? bgSelect.value : "linear-gradient(135deg, #4f46e5, #7c3aed)";
  if (!caption) return;

  const newStory = {
    id: "story_" + Date.now(),
    authorName: currentUser.displayName || "Global User",
    authorAvatar: currentUser.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=User`,
    caption,
    bg,
    timeAgo: "Just now"
  };

  communityStories.unshift(newStory);
  localStorage.setItem(STORIES_KEY, JSON.stringify(communityStories));
  renderStoriesTray();

  const modalEl = document.getElementById("createStoryModal");
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  showToast("Story shared with the world! ✨", "success");
}

// -------------------------------------------------------------
// 8. AI Mode & Roleplay Lounge
// -------------------------------------------------------------
let selectedAiPersona = "gandalf";

function openAiModeModal() {
  switchAiPersona(selectedAiPersona);
  const modalEl = document.getElementById("aiModeModal");
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function switchAiPersona(personaId) {
  selectedAiPersona = personaId;
  const persona = window.AI_PERSONAS ? window.AI_PERSONAS[personaId] : null;
  if (!persona) return;

  // Update header info
  const nameEl = document.getElementById("ai-persona-name");
  const titleEl = document.getElementById("ai-persona-title");
  const avatarEl = document.getElementById("ai-persona-avatar");
  if (nameEl) nameEl.textContent = persona.name;
  if (titleEl) titleEl.textContent = persona.title;
  if (avatarEl) avatarEl.src = persona.avatar;

  // Highlight pill
  document.querySelectorAll(".ai-persona-pill").forEach(p => {
    if (p.dataset.persona === personaId) {
      p.classList.add("active", "border-primary");
    } else {
      p.classList.remove("active", "border-primary");
    }
  });

  // Render chat history
  renderAiPersonaChat();
}

function renderAiPersonaChat() {
  const container = document.getElementById("ai-persona-messages");
  if (!container) return;

  const history = (window.personaChatHistories && window.personaChatHistories[selectedAiPersona]) || [];
  const persona = window.AI_PERSONAS[selectedAiPersona];

  if (history.length === 0) {
    container.innerHTML = `
      <div class="d-flex gap-2 mb-3">
        <img src="${persona.avatar}" class="rounded-circle border" width="36" height="36" alt="${persona.name}">
        <div class="bg-body-tertiary p-3 rounded-4 shadow-sm" style="max-width: 80%;">
          <div class="fw-bold small text-primary mb-1">${persona.name}</div>
          <div class="text-body">${persona.greeting}</div>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = history.map(item => {
    const isMe = item.sender === "user";
    return `
      <div class="d-flex gap-2 mb-3 ${isMe ? 'justify-content-end' : ''}">
        ${!isMe ? `<img src="${persona.avatar}" class="rounded-circle border" width="36" height="36" alt="${persona.name}">` : ''}
        <div class="p-3 rounded-4 shadow-sm ${isMe ? 'bg-primary text-white' : 'bg-body-tertiary text-body'}" style="max-width: 80%;">
          ${!isMe ? `<div class="fw-bold small text-primary mb-1">${persona.name}</div>` : ''}
          <div>${escapeHtml(item.text)}</div>
        </div>
        ${isMe ? `<img src="${currentUser?.photoURL || 'https://api.dicebear.com/7.x/initials/svg?seed=Me'}" class="rounded-circle border" width="36" height="36" alt="Me">` : ''}
      </div>
    `;
  }).join("");

  container.scrollTop = container.scrollHeight;
}

async function handleSendAiPersonaMessage(e) {
  e.preventDefault();
  const input = document.getElementById("ai-persona-input");
  const text = input ? input.value.trim() : "";
  if (!text) return;

  input.value = "";

  // Append user message to view
  const container = document.getElementById("ai-persona-messages");
  if (container) {
    container.insertAdjacentHTML("beforeend", `
      <div class="d-flex gap-2 mb-3 justify-content-end">
        <div class="bg-primary text-white p-3 rounded-4 shadow-sm" style="max-width: 80%;">
          ${escapeHtml(text)}
        </div>
        <img src="${currentUser?.photoURL || 'https://api.dicebear.com/7.x/initials/svg?seed=Me'}" class="rounded-circle border" width="36" height="36" alt="Me">
      </div>
    `);
    container.scrollTop = container.scrollHeight;
  }

  // Generate Persona Response
  if (window.generatePersonaResponse) {
    const reply = await window.generatePersonaResponse(selectedAiPersona, text);
    renderAiPersonaChat();
    if (window.completeQuest) completeQuest("aiChat", 60, "Mind Meld");
  }
}

// -------------------------------------------------------------
// 9. Decentralized Votekick Feature (24-Hour Suspension)
// -------------------------------------------------------------
const ACTIVE_VOTEKICK_KEY = "circlo_active_votekick_state";
const VOTEKICK_THRESHOLD = 3;

function initVotekickSystem() {
  const raw = localStorage.getItem(ACTIVE_VOTEKICK_KEY);
  if (raw) {
    try {
      activeVotekick = JSON.parse(raw);
      if (Date.now() > activeVotekick.expiresAt) {
        activeVotekick = null;
        localStorage.removeItem(ACTIVE_VOTEKICK_KEY);
      }
    } catch (e) {}
  }
  renderActiveVotekickBanner();
}

function openVotekickModal(targetUid, targetName) {
  if (!assertNotGuest("participate in community votekick")) return;

  const targetIdInput = document.getElementById("votekick-target-id");
  const targetNameEl = document.getElementById("votekick-target-name");
  if (targetIdInput) targetIdInput.value = targetUid;
  if (targetNameEl) targetNameEl.textContent = `@${targetName}`;

  const modalEl = document.getElementById("votekickModal");
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function handleInitiateVotekick(e) {
  e.preventDefault();
  if (!assertNotGuest("start a votekick")) return;

  const targetId = document.getElementById("votekick-target-id").value;
  const reasonSelect = document.getElementById("votekick-reason-select");
  const reason = reasonSelect ? reasonSelect.value : "Inappropriate behavior";

  activeVotekick = {
    targetUid: targetId,
    targetName: document.getElementById("votekick-target-name").textContent,
    reason: reason,
    initiator: currentUser.displayName || "Member",
    kickVotes: [currentUser.uid],
    pardonVotes: [],
    expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes to vote
  };

  localStorage.setItem(ACTIVE_VOTEKICK_KEY, JSON.stringify(activeVotekick));
  renderActiveVotekickBanner();

  const modalEl = document.getElementById("votekickModal");
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  showToast(`🛡️ Votekick initiated for ${activeVotekick.targetName}. Needs ${VOTEKICK_THRESHOLD} votes to kick.`, "warning");
}

function castVotekickVote(type) {
  if (!assertNotGuest("vote in votekick")) return;
  if (!activeVotekick) return;

  const uid = currentUser.uid;
  if (activeVotekick.kickVotes.includes(uid) || activeVotekick.pardonVotes.includes(uid)) {
    showToast("You have already voted on this votekick!", "info");
    return;
  }

  if (type === "kick") {
    activeVotekick.kickVotes.push(uid);
  } else {
    activeVotekick.pardonVotes.push(uid);
  }

  // Check threshold
  if (activeVotekick.kickVotes.length >= VOTEKICK_THRESHOLD) {
    executeKick(activeVotekick.targetUid, activeVotekick.targetName);
    activeVotekick = null;
    localStorage.removeItem(ACTIVE_VOTEKICK_KEY);
    renderActiveVotekickBanner();
    return;
  }

  localStorage.setItem(ACTIVE_VOTEKICK_KEY, JSON.stringify(activeVotekick));
  renderActiveVotekickBanner();
  showToast("Your vote has been counted! 🗳️", "success");
}

function executeKick(targetUid, targetName) {
  const KICKED_KEY = "circlo_kicked_users_v1";
  const raw = localStorage.getItem(KICKED_KEY);
  let kicked = {};
  if (raw) { try { kicked = JSON.parse(raw); } catch (e) {} }

  kicked[targetUid] = {
    targetName,
    kickedAt: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000 // 24 hours
  };
  localStorage.setItem(KICKED_KEY, JSON.stringify(kicked));

  showToast(`🚨 ${targetName} was suspended for 24 hours by community vote!`, "danger");
}

function renderActiveVotekickBanner() {
  const banner = document.getElementById("active-votekick-banner");
  if (!banner) return;

  if (!activeVotekick) {
    banner.classList.add("d-none");
    return;
  }

  banner.classList.remove("d-none");
  banner.innerHTML = `
    <div class="alert alert-warning border-warning shadow-sm rounded-4 mb-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
      <div class="d-flex align-items-center gap-3">
        <div class="fs-2 text-warning"><i class="bi bi-shield-exclamation"></i></div>
        <div>
          <strong class="d-block">Decentralized Votekick Active</strong>
          <span class="small text-muted">Target: <strong>${activeVotekick.targetName}</strong> • Reason: <em>${activeVotekick.reason}</em></span>
          <div class="small mt-1">Votes: <span class="badge bg-danger">${activeVotekick.kickVotes.length} Kick</span> vs <span class="badge bg-secondary">${activeVotekick.pardonVotes.length} Pardon</span> (Target: ${VOTEKICK_THRESHOLD})</div>
        </div>
      </div>
      <div class="d-flex gap-2">
        <button class="btn btn-sm btn-danger rounded-pill px-3" onclick="castVotekickVote('kick')">
          <i class="bi bi-hand-thumbs-down me-1"></i> Vote Kick
        </button>
        <button class="btn btn-sm btn-outline-secondary rounded-pill px-3" onclick="castVotekickVote('pardon')">
          <i class="bi bi-hand-thumbs-up me-1"></i> Pardon
        </button>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// 10. Admin Moderation Capabilities (Password: "circlo")
// -------------------------------------------------------------
function adminBanUser(uid, name) {
  if (!isAdmin) return;
  if (!confirm(`[ADMIN] Immediately ban ${name} from Circlo?`)) return;

  executeKick(uid, name);
  showToast(`👑 [ADMIN] User ${name} has been banned for 24 hours.`, "danger");
}

function adminBroadcastAlert() {
  if (!isAdmin) return;
  const text = prompt("[ADMIN] Enter global announcement text:");
  if (!text) return;

  showToast(`📢 GLOBAL ANNOUNCEMENT: ${text}`, "warning");
  if (db) {
    db.collection("messages").add({
      text: `📢 [GLOBAL ALERT]: ${text}`,
      authorId: "admin",
      authorName: "👑 Circlo Administrator",
      authorPhoto: "https://api.dicebear.com/7.x/bottts/svg?seed=AdminCrown&backgroundColor=ef4444",
      isBot: false,
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
}

// -------------------------------------------------------------
// 11. Utility Helpers & Exports
// -------------------------------------------------------------
function openCreatePostModal(preselectedCommunityId) {
  if (!assertNotGuest("publish a post")) return;

  if (preselectedCommunityId) {
    const select = document.getElementById("post-community-select");
    if (select) select.value = preselectedCommunityId;
  }
  const modalEl = document.getElementById("createPostModal");
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function openCreateCommunityModal() {
  if (!assertNotGuest("create a new community")) return;

  const modalEl = document.getElementById("createCommunityModal");
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function openCreateStoryModal() {
  if (!assertNotGuest("share a story")) return;

  const modalEl = document.getElementById("createStoryModal");
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function openMinigamesModal() {
  if (window.initRiddleGame) window.initRiddleGame();
  const modalEl = document.getElementById("minigamesModal");
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function openEditProfileModal() {
  if (!assertNotGuest("design your profile")) return;

  const modalEl = document.getElementById("editProfileModal");
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

function filterPosts(searchTerm) {
  if (!searchTerm) {
    renderPosts(allPostsList);
    return;
  }
  const filtered = allPostsList.filter(p => {
    const title = (p.title || "").toLowerCase();
    const content = (p.content || "").toLowerCase();
    const author = (p.authorName || "").toLowerCase();
    const comm = (p.communityName || "").toLowerCase();
    return title.includes(searchTerm) || content.includes(searchTerm) || author.includes(searchTerm) || comm.includes(searchTerm);
  });
  renderPosts(filtered);
}

function copyPostLink(postId) {
  const url = `${window.location.origin}${window.location.pathname}#post-${postId}`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => {
      showToast("Link copied to clipboard!", "info");
    });
  } else {
    showToast("Post link: " + url, "info");
  }
}

function formatTimestamp(timestamp) {
  if (!timestamp) return "Just now";
  let date;
  if (timestamp.toDate) {
    date = timestamp.toDate();
  } else if (timestamp.seconds) {
    date = new Date(timestamp.seconds * 1000);
  } else {
    date = new Date(timestamp);
  }

  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return "Just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showToast(message, type = "info") {
  const toastContainer = document.getElementById("toast-container");
  if (!toastContainer) return;

  const toastId = "toast-" + Date.now();
  const bgClass = type === "success" ? "bg-success text-white" 
                : type === "danger" ? "bg-danger text-white"
                : type === "warning" ? "bg-warning text-dark"
                : "bg-dark text-white";

  const toastHtml = `
    <div id="${toastId}" class="toast align-items-center ${bgClass} border-0 shadow" role="alert" aria-live="assertive" aria-atomic="true">
      <div class="d-flex">
        <div class="toast-body fw-medium">
          ${message}
        </div>
        <button type="button" class="btn-close ${type !== 'warning' ? 'btn-close-white' : ''} me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
    </div>
  `;

  toastContainer.insertAdjacentHTML("beforeend", toastHtml);
  const toastEl = document.getElementById(toastId);
  if (toastEl) {
    const bsToast = new bootstrap.Toast(toastEl, { delay: 3500 });
    bsToast.show();
    toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
  }
}

// Global scope exports
window.initAppFeed = initAppFeed;
window.switchCommunity = switchCommunity;
window.openCreatePostModal = openCreatePostModal;
window.openCreateCommunityModal = openCreateCommunityModal;
window.openCreateStoryModal = openCreateStoryModal;
window.openMinigamesModal = openMinigamesModal;
window.openAiModeModal = openAiModeModal;
window.openEditProfileModal = openEditProfileModal;
window.openVotekickModal = openVotekickModal;
window.castVotekickVote = castVotekickVote;
window.adminBanUser = adminBanUser;
window.adminBroadcastAlert = adminBroadcastAlert;
window.toggleLikePost = toggleLikePost;
window.togglePostComments = togglePostComments;
window.handleSendComment = handleSendComment;
window.deletePost = deletePost;
window.toggleJoinCommunity = toggleJoinCommunity;
window.copyPostLink = copyPostLink;
window.showToast = showToast;
window.switchAiPersona = switchAiPersona;
window.viewStory = viewStory;
