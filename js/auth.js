/**
 * Circlo Community - Enhanced Authentication & Permissions
 * Supports: Google Sign-In, Admin Mode (password: "circlo"), Guest Protections, and Profile Customization
 */

let currentUser = null;
let currentUserProfile = null;
let isAdmin = false;

// Kicked & Banned Users storage key
const KICKED_USERS_KEY = "circlo_kicked_users_v1";

function initAuth() {
  if (!auth) {
    showAuthError("Firebase Auth is not available.");
    return;
  }

  // Check if current user was kicked/suspended
  checkSuspensionStatus();

  // Check file:// environment
  checkEnvironment();

  // Load saved Admin state if any
  if (sessionStorage.getItem("circlo_admin_session") === "true") {
    isAdmin = true;
    updateAdminBadge();
  }

  // Listen for Firebase Auth changes
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUser = user;
      currentUser.isGuest = user.isAnonymous || false;
      await syncUserProfile(user);
      renderUserUI(user);
      showAppScreen();
      if (window.initAppFeed) {
        window.initAppFeed(user);
      }
    } else if (currentUser && currentUser.isGuest) {
      // Kept in simulated guest session
      renderUserUI(currentUser);
      showAppScreen();
    } else {
      currentUser = null;
      currentUserProfile = null;
      showLoginScreen();
    }
  });

  // Event bindings
  const googleLoginBtn = document.getElementById("google-login-btn");
  if (googleLoginBtn) {
    googleLoginBtn.addEventListener("click", handleGoogleLogin);
  }

  const emailAuthForm = document.getElementById("email-auth-form");
  if (emailAuthForm) {
    emailAuthForm.addEventListener("submit", handleEmailAuth);
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", handleLogout);
  }

  const guestLoginBtn = document.getElementById("guest-login-btn");
  if (guestLoginBtn) {
    guestLoginBtn.addEventListener("click", handleGuestLogin);
  }

  // Admin login trigger
  const adminLoginBtn = document.getElementById("admin-login-submit-btn");
  if (adminLoginBtn) {
    adminLoginBtn.addEventListener("click", handleAdminLogin);
  }

  // Profile Customizer Form
  const profileForm = document.getElementById("edit-profile-form");
  if (profileForm) {
    profileForm.addEventListener("submit", handleSaveProfile);
  }
}

// Check protocol for user notice
function checkEnvironment() {
  const isLocalFile = window.location.protocol === "file:";
  const fileWarning = document.getElementById("file-protocol-warning");
  if (fileWarning) {
    if (isLocalFile) {
      fileWarning.classList.remove("d-none");
    } else {
      fileWarning.classList.add("d-none");
    }
  }
}

// Handle Google / Gmail Login
async function handleGoogleLogin() {
  clearAuthMessages();
  setAuthLoading(true, "Connecting with Google...");

  try {
    if (window.location.protocol === "file:") {
      throw new Error("FILE_PROTOCOL_RESTRICTION");
    }

    const result = await auth.signInWithPopup(googleProvider);
    const user = result.user;
    currentUser = user;
    currentUser.isGuest = false;
    showToast(`Welcome back, ${user.displayName || "friend"}!`, "success");
  } catch (error) {
    console.error("Google Auth error:", error);
    if (error.message === "FILE_PROTOCOL_RESTRICTION" || error.code === "auth/operation-not-supported-in-this-environment") {
      showAuthError(
        "<strong>Note for local file:</strong> Google Sign-In requires an HTTP/HTTPS domain (like your Vercel deploy or localhost) due to browser security restrictions on <code>file:///</code>.<br>" +
        "You can click <strong>'Guest / Demo Access'</strong> below to test right now, or deploy to Vercel where Gmail login runs instantly!"
      );
    } else if (error.code === "auth/popup-closed-by-user") {
      showAuthError("Google Sign-In was closed.");
    } else if (error.code === "auth/unauthorized-domain") {
      showAuthError("Domain not yet whitelisted in Firebase Console. Add it under Firebase Auth -> Authorized Domains.");
    } else {
      showAuthError(error.message || "Failed to sign in with Google.");
    }
  } finally {
    setAuthLoading(false);
  }
}

// Handle Email / Password Sign In & Sign Up
let isSignUpMode = false;
function toggleAuthMode() {
  isSignUpMode = !isSignUpMode;
  const title = document.getElementById("email-form-title");
  const submitBtn = document.getElementById("email-submit-btn");
  const toggleLink = document.getElementById("toggle-auth-link");
  const nameField = document.getElementById("name-field-container");

  if (isSignUpMode) {
    if (title) title.textContent = "Create an account with Email";
    if (submitBtn) submitBtn.textContent = "Sign Up";
    if (toggleLink) toggleLink.innerHTML = "Already have an account? <strong>Sign In</strong>";
    if (nameField) nameField.classList.remove("d-none");
  } else {
    if (title) title.textContent = "Sign in with Email";
    if (submitBtn) submitBtn.textContent = "Sign In";
    if (toggleLink) toggleLink.innerHTML = "Don't have an account? <strong>Sign Up</strong>";
    if (nameField) nameField.classList.add("d-none");
  }
}

async function handleEmailAuth(e) {
  e.preventDefault();
  clearAuthMessages();
  const emailInput = document.getElementById("auth-email");
  const passwordInput = document.getElementById("auth-password");
  const nameInput = document.getElementById("auth-name");

  const email = emailInput ? emailInput.value.trim() : "";
  const password = passwordInput ? passwordInput.value : "";
  const name = nameInput ? nameInput.value.trim() : "";

  if (!email || !password) {
    showAuthError("Please fill in both email and password.");
    return;
  }

  setAuthLoading(true, isSignUpMode ? "Creating your account..." : "Signing in...");

  try {
    if (isSignUpMode) {
      const userCred = await auth.createUserWithEmailAndPassword(email, password);
      if (name && userCred.user) {
        await userCred.user.updateProfile({ displayName: name });
      }
      currentUser = userCred.user;
      currentUser.isGuest = false;
      showToast("Account created successfully!", "success");
    } else {
      const userCred = await auth.signInWithEmailAndPassword(email, password);
      currentUser = userCred.user;
      currentUser.isGuest = false;
      showToast("Signed in successfully!", "success");
    }
  } catch (error) {
    console.error("Email auth error:", error);
    showAuthError(error.message);
  } finally {
    setAuthLoading(false);
  }
}

// Guest / Demo Login (Restricted permissions to protect other users)
async function handleGuestLogin() {
  clearAuthMessages();
  setAuthLoading(true, "Logging in as Guest...");

  try {
    const guestId = "guest_" + Math.random().toString(36).substring(2, 8);
    const guestUser = {
      uid: guestId,
      displayName: "Guest (" + guestId.substring(6) + ")",
      email: "guest@circlo.world",
      photoURL: `https://api.dicebear.com/7.x/bottts/svg?seed=${guestId}`,
      isGuest: true
    };

    currentUser = guestUser;
    renderUserUI(guestUser);
    showAppScreen();
    if (window.initAppFeed) {
      window.initAppFeed(guestUser);
    }
    showToast("Entered in Guest mode. Sign in with Google to post or chat!", "info");
  } catch (err) {
    showAuthError("Guest access error: " + err.message);
  } finally {
    setAuthLoading(false);
  }
}

// Guard: Check if action is restricted for Guests
function assertNotGuest(actionName = "this action") {
  if (currentUser && currentUser.isGuest) {
    const modalEl = document.getElementById("guestRestrictionModal");
    const actionEl = document.getElementById("guest-restricted-action-name");
    if (actionEl) actionEl.textContent = actionName;
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
    } else {
      showToast(`🔒 Guest Mode: Please sign in with Google to ${actionName}.`, "warning");
    }
    return false;
  }
  return true;
}

// -------------------------------------------------------------
// Admin Mode Authentication (Password: "circlo")
// -------------------------------------------------------------
function handleAdminLogin(e) {
  if (e) e.preventDefault();
  const input = document.getElementById("admin-password-input");
  const pwd = input ? input.value.trim() : "";
  const errEl = document.getElementById("admin-login-error");

  if (pwd === "circlo") {
    isAdmin = true;
    sessionStorage.setItem("circlo_admin_session", "true");
    if (errEl) errEl.classList.add("d-none");
    
    // Close modal
    const modalEl = document.getElementById("adminLoginModal");
    if (modalEl) {
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();
    }

    updateAdminBadge();
    showToast("👑 Admin Mode Activated! Full moderation privileges granted.", "success");
    openAdminControlModal();
  } else {
    if (errEl) {
      errEl.textContent = "Invalid Admin Password! Please try again.";
      errEl.classList.remove("d-none");
    }
  }
}

function updateAdminBadge() {
  const adminBadges = document.querySelectorAll(".admin-status-indicator");
  adminBadges.forEach(b => {
    if (isAdmin) {
      b.classList.remove("d-none");
    } else {
      b.classList.add("d-none");
    }
  });
}

function openAdminControlModal() {
  const modalEl = document.getElementById("adminDashboardModal");
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

// Sign Out
async function handleLogout() {
  try {
    isAdmin = false;
    sessionStorage.removeItem("circlo_admin_session");
    updateAdminBadge();
    if (auth && auth.currentUser) {
      await auth.signOut();
    }
    currentUser = null;
    showLoginScreen();
    showToast("You have been signed out.", "info");
  } catch (error) {
    console.error("Sign out error:", error);
    showToast("Error signing out: " + error.message, "danger");
  }
}

// Sync user profile to Firestore
async function syncUserProfile(user) {
  if (!db || !user) return;
  try {
    const userRef = db.collection("users").doc(user.uid);
    const doc = await userRef.get();
    
    const profileData = {
      uid: user.uid,
      displayName: user.displayName || user.email?.split("@")[0] || "Global User",
      email: user.email || "",
      photoURL: user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.displayName || "User")}`,
      lastActive: firebase.firestore.FieldValue.serverTimestamp()
    };

    if (!doc.exists) {
      profileData.createdAt = firebase.firestore.FieldValue.serverTimestamp();
      profileData.bio = "Connecting to communities around the world.";
      profileData.bannerColor = "linear-gradient(135deg, #4f46e5, #7c3aed)";
      profileData.badge = "🚀 Explorer";
      await userRef.set(profileData);
      currentUserProfile = profileData;
    } else {
      await userRef.update({
        lastActive: profileData.lastActive
      });
      currentUserProfile = { ...doc.data() };
    }
  } catch (error) {
    console.warn("User profile sync notice:", error);
    currentUserProfile = {
      uid: user.uid,
      displayName: user.displayName || user.email?.split("@")[0] || "Global User",
      email: user.email || "",
      photoURL: user.photoURL || ""
    };
  }
}

// Handle Profile Customization Save
async function handleSaveProfile(e) {
  e.preventDefault();
  if (!currentUser) return;
  if (!assertNotGuest("design your profile")) return;

  const nameInput = document.getElementById("profile-name-input");
  const bioInput = document.getElementById("profile-bio-input");
  const avatarSelect = document.getElementById("profile-avatar-style");
  const badgeSelect = document.getElementById("profile-badge-input");
  const bannerSelect = document.getElementById("profile-banner-input");

  const displayName = nameInput ? nameInput.value.trim() : currentUser.displayName;
  const bio = bioInput ? bioInput.value.trim() : "";
  const badge = badgeSelect ? badgeSelect.value : "🚀 Explorer";
  const bannerColor = bannerSelect ? bannerSelect.value : "linear-gradient(135deg, #4f46e5, #7c3aed)";

  let photoURL = currentUser.photoURL;
  if (avatarSelect && avatarSelect.value !== "keep") {
    photoURL = `https://api.dicebear.com/7.x/${avatarSelect.value}/svg?seed=${encodeURIComponent(displayName || currentUser.uid)}`;
  }

  try {
    if (db && !currentUser.isGuest) {
      await db.collection("users").doc(currentUser.uid).update({
        displayName,
        bio,
        badge,
        bannerColor,
        photoURL
      });
    }

    if (auth.currentUser) {
      await auth.currentUser.updateProfile({
        displayName,
        photoURL
      });
    }

    currentUser.displayName = displayName;
    currentUser.photoURL = photoURL;
    currentUserProfile = {
      ...currentUserProfile,
      displayName,
      bio,
      badge,
      bannerColor,
      photoURL
    };

    renderUserUI(currentUser);

    // Close modal
    const modalEl = document.getElementById("editProfileModal");
    if (modalEl) {
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();
    }

    showToast("Profile customized successfully! ✨", "success");
  } catch (err) {
    console.error("Save profile error:", err);
    showToast("Failed to save profile: " + err.message, "danger");
  }
}

// Render User details across Navbar & UI
function renderUserUI(user) {
  const displayName = user.displayName || user.email?.split("@")[0] || "Explorer";
  const userEmail = user.email || (user.isGuest ? "Guest Mode" : "No email");
  const avatarUrl = user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`;

  const navUserName = document.getElementById("nav-user-name");
  const navUserEmail = document.getElementById("nav-user-email");
  const navUserAvatar = document.getElementById("nav-user-avatar");
  const modalAuthorAvatar = document.getElementById("post-author-avatar");
  const modalAuthorName = document.getElementById("post-author-name");

  if (navUserName) navUserName.textContent = displayName;
  if (navUserEmail) navUserEmail.textContent = userEmail;
  if (navUserAvatar) {
    navUserAvatar.src = avatarUrl;
    navUserAvatar.alt = displayName;
  }
  if (modalAuthorAvatar) modalAuthorAvatar.src = avatarUrl;
  if (modalAuthorName) modalAuthorName.textContent = displayName;

  // Guest Indicator badge in user dropdown
  const guestBadge = document.getElementById("nav-guest-indicator");
  if (guestBadge) {
    if (user.isGuest) {
      guestBadge.classList.remove("d-none");
    } else {
      guestBadge.classList.add("d-none");
    }
  }

  // Populate profile edit form values
  const nameInput = document.getElementById("profile-name-input");
  const bioInput = document.getElementById("profile-bio-input");
  if (nameInput) nameInput.value = displayName;
  if (bioInput && currentUserProfile?.bio) bioInput.value = currentUserProfile.bio;
}

// Check if user is suspended/kicked by votekick or admin
function checkSuspensionStatus() {
  const raw = localStorage.getItem(KICKED_USERS_KEY);
  if (!raw) return;

  try {
    const kicked = JSON.parse(raw);
    const now = Date.now();
    for (const id in kicked) {
      if (kicked[id].expiresAt > now) {
        // If current user matches kicked UID
        if (currentUser && currentUser.uid === id) {
          const hoursLeft = Math.ceil((kicked[id].expiresAt - now) / (1000 * 60 * 60));
          alert(`⚠️ Community Notice: You have been suspended by community votekick for ${hoursLeft} more hours.`);
        }
      }
    }
  } catch (e) {
    console.warn("Suspension check:", e);
  }
}

// UI Visibility Switches
function showLoginScreen() {
  const authScreen = document.getElementById("auth-screen");
  const appScreen = document.getElementById("app-screen");
  if (authScreen) authScreen.classList.remove("d-none");
  if (appScreen) appScreen.classList.add("d-none");
}

function showAppScreen() {
  const authScreen = document.getElementById("auth-screen");
  const appScreen = document.getElementById("app-screen");
  if (authScreen) authScreen.classList.add("d-none");
  if (appScreen) appScreen.classList.remove("d-none");
}

function showAuthError(msg) {
  const alertBox = document.getElementById("auth-error-alert");
  if (alertBox) {
    alertBox.innerHTML = `<i class="bi bi-exclamation-triangle-fill me-2"></i> ${msg}`;
    alertBox.classList.remove("d-none");
  }
}

function clearAuthMessages() {
  const alertBox = document.getElementById("auth-error-alert");
  if (alertBox) {
    alertBox.innerHTML = "";
    alertBox.classList.add("d-none");
  }
}

function setAuthLoading(isLoading, message = "Please wait...") {
  const spinner = document.getElementById("auth-spinner");
  const loginBtns = document.querySelectorAll(".auth-action-btn");
  if (spinner) {
    if (isLoading) {
      spinner.classList.remove("d-none");
      const spinnerText = spinner.querySelector(".spinner-text");
      if (spinnerText) spinnerText.textContent = message;
    } else {
      spinner.classList.add("d-none");
    }
  }
  loginBtns.forEach(btn => {
    btn.disabled = isLoading;
  });
}

// Global scope exports
window.initAuth = initAuth;
window.toggleAuthMode = toggleAuthMode;
window.assertNotGuest = assertNotGuest;
window.openAdminControlModal = openAdminControlModal;
