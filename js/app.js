/**
 * Circlo Community - Real-time Core App Engine
 * Real-time Firestore synchronizer for Global Communities, Posts, Likes, Comments, and Live Chat
 */

let activeCommunityId = "all";
let communitiesList = [];
let allPostsList = [];
let unsubscribePosts = null;
let unsubscribeCommunities = null;
let unsubscribeChat = null;
const postCommentsUnsubscribes = {};

// Initialize Feed once user is authenticated
function initAppFeed(user) {
  setupUIEventListeners();
  subscribeToCommunities();
  subscribeToPosts();
  subscribeToGlobalChat();
}

// Set up UI Event Listeners
function setupUIEventListeners() {
  // Create Post Modal form
  const createPostForm = document.getElementById("create-post-form");
  if (createPostForm && !createPostForm.dataset.initialized) {
    createPostForm.addEventListener("submit", handleCreatePost);
    createPostForm.dataset.initialized = "true";
  }

  // Create Community Modal form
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
// 1. Communities Management (Real-time Firestore)
// -------------------------------------------------------------
function subscribeToCommunities() {
  if (!db) return;

  if (unsubscribeCommunities) unsubscribeCommunities();

  unsubscribeCommunities = db.collection("communities")
    .orderBy("memberCount", "desc")
    .onSnapshot(async (snapshot) => {
      // If collection is empty, auto-seed default global spaces
      if (snapshot.empty) {
        await seedDefaultCommunities();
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

// Seed default initial global communities if Firestore is completely fresh
async function seedDefaultCommunities() {
  if (!db) return;
  const initialCommunities = [
    {
      id: "worldwide-hub",
      name: "Worldwide Hub",
      description: "The global gathering spot for users everywhere to meet, chat, and share ideas.",
      icon: "🌍",
      memberCount: 1,
      members: [currentUser?.uid || "system"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "tech-innovations",
      name: "Tech & Innovations",
      description: "Code, web apps, artificial intelligence, and latest developer news.",
      icon: "💻",
      memberCount: 1,
      members: [currentUser?.uid || "system"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "design-creatives",
      name: "Design & Creators",
      description: "Showcase UI/UX, illustrations, digital products, and creative work.",
      icon: "🎨",
      memberCount: 1,
      members: [currentUser?.uid || "system"],
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    },
    {
      id: "startups-builders",
      name: "Startups & Builders",
      description: "Building products in public, sharing launches, and feedback.",
      icon: "🚀",
      memberCount: 1,
      members: [currentUser?.uid || "system"],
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
    console.warn("Default communities seeding note:", err);
  }
}

// Render Sidebar Communities
function renderCommunitiesNav(communities) {
  const container = document.getElementById("sidebar-communities-list");
  if (!container) return;

  if (communities.length === 0) {
    container.innerHTML = `<div class="text-muted small px-3 py-2">No communities yet</div>`;
    return;
  }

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

// Populate dropdown in Create Post modal
function renderCommunitySelectDropdown(communities) {
  const select = document.getElementById("post-community-select");
  if (!select) return;

  select.innerHTML = communities.map(c => `
    <option value="${c.id}" ${activeCommunityId === c.id ? 'selected' : ''}>
      ${c.icon || '🌐'} ${escapeHtml(c.name)}
    </option>
  `).join("");
}

// Switch active community filter
function switchCommunity(communityId) {
  activeCommunityId = communityId;
  
  // Highlight active sidebar item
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

// Update banner at top of feed based on selected community
function updateActiveCommunityBanner() {
  const banner = document.getElementById("community-header-banner");
  if (!banner) return;

  if (activeCommunityId === "all") {
    banner.innerHTML = `
      <div class="card border-0 welcome-banner text-white p-4 rounded-4 mb-4 shadow-sm">
        <div class="d-flex justify-content-between align-items-start">
          <div>
            <span class="badge bg-light text-primary fw-semibold px-3 py-1 mb-2 rounded-pill">
              <i class="bi bi-globe me-1"></i> WORLDWIDE NETWORK
            </span>
            <h2 class="fw-bold mb-2">Find your people. Start a conversation.</h2>
            <p class="text-white-50 mb-3 max-w-lg">
              Discover active communities, share discoveries, and connect in real-time with people around the world.
            </p>
            <button class="btn btn-light fw-semibold text-primary px-4 rounded-pill shadow-sm" onclick="openCreatePostModal()">
              <i class="bi bi-pencil-square me-2"></i>Create New Post
            </button>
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
    <div class="card border-0 bg-white p-4 rounded-4 mb-4 shadow-sm border border-light">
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
            <i class="bi ${isMember ? 'bi-box-arrow-right' : 'bi-person-plus-fill'} me-1"></i> ${isMember ? 'Leave' : 'Join Community'}
          </button>
          <button class="btn btn-outline-primary rounded-pill px-3" onclick="openCreatePostModal('${community.id}')">
            <i class="bi bi-plus-lg"></i> Post
          </button>
        </div>
      </div>
    </div>
  `;
}

// Join or leave a community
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
    console.error("Error toggling join status:", err);
    showToast("Failed to update membership: " + err.message, "danger");
  }
}

// Create a new Community
async function handleCreateCommunity(e) {
  e.preventDefault();
  if (!currentUser) return;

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
      showToast("A community with this name already exists. Pick another name!", "warning");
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

    // Close modal
    const modalEl = document.getElementById("createCommunityModal");
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
    e.target.reset();

    showToast(`Community "${name}" launched worldwide!`, "success");
    switchCommunity(slug);
  } catch (error) {
    console.error("Create community error:", error);
    showToast("Failed to create community: " + error.message, "danger");
  }
}

// -------------------------------------------------------------
// 2. Real-time Global Posts (No dummy messages)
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
    console.warn("Posts subscription notice (handling composite index or network):", error);
    // Graceful fallback: If index is needed for where+orderBy, fetch without where and filter locally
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

// Render Posts list
function renderPosts(posts) {
  const container = document.getElementById("posts-feed-container");
  if (!container) return;

  if (posts.length === 0) {
    container.innerHTML = `
      <div class="card border-0 bg-white rounded-4 p-5 text-center shadow-sm my-3">
        <div class="display-3 mb-3 text-muted">💬</div>
        <h4 class="fw-bold text-dark">No posts here yet</h4>
        <p class="text-muted max-w-sm mx-auto mb-4">
          ${activeCommunityId === 'all' 
            ? "Be the first person in the world to start a conversation!" 
            : "No one has posted in this community yet. Share your thoughts with the circle!"}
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

    return `
      <article class="card border-0 bg-white rounded-4 mb-3 shadow-sm post-card transition-all" id="post-${post.id}">
        <div class="card-body p-4">
          <!-- Post Author Header -->
          <div class="d-flex align-items-center justify-content-between mb-3">
            <div class="d-flex align-items-center gap-2">
              <img src="${authorAvatar}" alt="${escapeHtml(post.authorName || 'Author')}" class="rounded-circle border" width="42" height="42" style="object-fit: cover;">
              <div>
                <div class="d-flex align-items-center gap-2">
                  <span class="fw-bold text-dark">${escapeHtml(post.authorName || 'Global User')}</span>
                  <button class="badge bg-primary-subtle text-primary border-0 rounded-pill text-decoration-none px-2 py-1" onclick="switchCommunity('${post.communityId}')">
                    ${post.communityIcon || '🌐'} ${escapeHtml(post.communityName || 'Global')}
                  </button>
                </div>
                <small class="text-muted">${formattedDate}</small>
              </div>
            </div>

            <!-- Post Author Controls -->
            ${isAuthor ? `
              <div class="dropdown">
                <button class="btn btn-light btn-sm rounded-circle" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                  <i class="bi bi-three-dots"></i>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm border-0">
                  <li>
                    <button class="dropdown-item text-danger d-flex align-items-center gap-2" onclick="deletePost('${post.id}')">
                      <i class="bi bi-trash"></i> Delete Post
                    </button>
                  </li>
                </ul>
              </div>
            ` : ''}
          </div>

          <!-- Post Content -->
          <h5 class="fw-bold text-dark mb-2">${escapeHtml(post.title || '')}</h5>
          <p class="text-secondary mb-3 post-content-body" style="white-space: pre-line; line-height: 1.6;">${escapeHtml(post.content || '')}</p>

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
                class="form-control rounded-pill bg-light border-0 px-3" 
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

// Create a new Post
async function handleCreatePost(e) {
  e.preventDefault();
  if (!currentUser || !db) return;

  const titleInput = document.getElementById("post-title-input");
  const contentInput = document.getElementById("post-content-input");
  const communitySelect = document.getElementById("post-community-select");

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const communityId = communitySelect.value;
  const community = communitiesList.find(c => c.id === communityId) || {
    name: "General",
    icon: "🌍"
  };

  if (!title || !content) return;

  const submitBtn = document.getElementById("create-post-submit-btn");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Posting...`;
  }

  try {
    await db.collection("posts").add({
      title: title,
      content: content,
      communityId: communityId,
      communityName: community.name,
      communityIcon: community.icon || "🌐",
      authorId: currentUser.uid,
      authorName: currentUser.displayName || currentUser.email.split("@")[0] || "Global User",
      authorEmail: currentUser.email || "",
      authorPhoto: currentUser.photoURL || "",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      likes: 0,
      likedBy: [],
      commentsCount: 0
    });

    // Close modal
    const modalEl = document.getElementById("createPostModal");
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();
    e.target.reset();

    showToast("Post published worldwide!", "success");
  } catch (error) {
    console.error("Create post error:", error);
    showToast("Failed to create post: " + error.message, "danger");
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `Publish Post`;
    }
  }
}

// Like / Unlike Post
async function toggleLikePost(postId) {
  if (!currentUser) {
    showToast("Please sign in to like posts.", "warning");
    return;
  }
  if (!db) return;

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
    console.error("Error toggling like:", err);
  }
}

// Delete Post
async function deletePost(postId) {
  if (!confirm("Are you sure you want to delete this post?")) return;
  if (!db) return;

  try {
    await db.collection("posts").doc(postId).delete();
    showToast("Post deleted.", "info");
  } catch (err) {
    console.error("Delete post error:", err);
    showToast("Failed to delete post: " + err.message, "danger");
  }
}

// -------------------------------------------------------------
// 3. Post Comments System (Real-time subcollections)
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
          <div class="d-flex align-items-start gap-2 mb-2 p-2 bg-light rounded-3">
            <img src="${avatar}" alt="${escapeHtml(c.authorName)}" class="rounded-circle" width="28" height="28">
            <div class="flex-grow-1">
              <div class="d-flex justify-content-between align-items-center">
                <span class="fw-bold small text-dark">${escapeHtml(c.authorName || 'User')}</span>
                <span class="text-muted" style="font-size: 0.75rem;">${formatTimestamp(c.createdAt)}</span>
              </div>
              <p class="mb-0 small text-secondary">${escapeHtml(c.text || '')}</p>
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
  if (!currentUser || !db) {
    showToast("Sign in to comment.", "warning");
    return;
  }

  const input = document.getElementById(`comment-input-${postId}`);
  const text = input ? input.value.trim() : "";
  if (!text) return;

  try {
    input.value = "";
    await db.collection("posts").doc(postId).collection("comments").add({
      text: text,
      authorId: currentUser.uid,
      authorName: currentUser.displayName || currentUser.email.split("@")[0] || "User",
      authorPhoto: currentUser.photoURL || "",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });

    // Increment commentsCount on parent post
    await db.collection("posts").doc(postId).update({
      commentsCount: firebase.firestore.FieldValue.increment(1)
    });
  } catch (err) {
    console.error("Send comment error:", err);
    showToast("Failed to post comment: " + err.message, "danger");
  }
}

// -------------------------------------------------------------
// 4. Global Live Chat Room (Worldwide Real-time Connection)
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
          const avatar = msg.authorPhoto || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(msg.authorName || 'User')}`;
          
          return `
            <div class="d-flex gap-2 mb-3 ${isMine ? 'justify-content-end' : ''}">
              ${!isMine ? `<img src="${avatar}" class="rounded-circle mt-1" width="30" height="30" alt="${escapeHtml(msg.authorName)}">` : ''}
              <div style="max-width: 80%;">
                <div class="d-flex align-items-center gap-2 mb-1 ${isMine ? 'justify-content-end' : ''}">
                  <span class="small fw-semibold text-secondary">${escapeHtml(msg.authorName || 'Global User')}</span>
                  <span class="text-muted" style="font-size: 0.7rem;">${formatTimestamp(msg.createdAt)}</span>
                </div>
                <div class="p-2 px-3 rounded-4 ${isMine ? 'bg-primary text-white' : 'bg-light text-dark shadow-sm'}" style="word-break: break-word;">
                  ${escapeHtml(msg.text || '')}
                </div>
              </div>
              ${isMine ? `<img src="${avatar}" class="rounded-circle mt-1" width="30" height="30" alt="Me">` : ''}
            </div>
          `;
        }).join("");

        // Auto-scroll to bottom of chat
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
  if (!currentUser || !db) {
    showToast("Please sign in to send messages.", "warning");
    return;
  }

  const input = document.getElementById(inputId);
  const text = input ? input.value.trim() : "";
  if (!text) return;

  input.value = "";

  try {
    await db.collection("messages").add({
      text: text,
      authorId: currentUser.uid,
      authorName: currentUser.displayName || currentUser.email.split("@")[0] || "Global User",
      authorPhoto: currentUser.photoURL || "",
      createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
  } catch (error) {
    console.error("Send chat message error:", error);
    showToast("Failed to send message: " + error.message, "danger");
  }
}

// -------------------------------------------------------------
// 5. Utility Helpers & Filters
// -------------------------------------------------------------
function openCreatePostModal(preselectedCommunityId) {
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
  const modalEl = document.getElementById("createCommunityModal");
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
window.toggleLikePost = toggleLikePost;
window.togglePostComments = togglePostComments;
window.handleSendComment = handleSendComment;
window.deletePost = deletePost;
window.toggleJoinCommunity = toggleJoinCommunity;
window.copyPostLink = copyPostLink;
window.showToast = showToast;
