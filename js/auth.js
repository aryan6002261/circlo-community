/**
 * Circlo Community - Authentication System
 * Handles Gmail / Google Sign-In, Email Sign-In, and User Profile sync with Firestore
 */

let currentUser = null;
let currentUserProfile = null;

// Initialize Auth listeners and bindings
function initAuth() {
  if (!auth) {
    showAuthError("Firebase Auth is not available.");
    return;
  }

  // Check if opened from file:// protocol
  checkEnvironment();

  // Listen for Auth changes
  auth.onAuthStateChanged(async (user) => {
    if (user) {
      currentUser = user;
      await syncUserProfile(user);
      renderUserUI(user);
      showAppScreen();
      if (window.initAppFeed) {
        window.initAppFeed(user);
      }
    } else {
      currentUser = null;
      currentUserProfile = null;
      showLoginScreen();
    }
  });

  // Attach event listeners to buttons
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
    showToast(`Welcome back, ${user.displayName || "friend"}!`, "success");
  } catch (error) {
    console.error("Google Auth error:", error);
    if (error.message === "FILE_PROTOCOL_RESTRICTION" || error.code === "auth/operation-not-supported-in-this-environment") {
      showAuthError(
        "<strong>Note for local file:</strong> Google Sign-In requires an HTTP/HTTPS address (like localhost or your live Vercel deploy) due to browser security restrictions on <code>file:///</code>.<br>" +
        "You can click <strong>'Guest / Demo Mode'</strong> below to test immediately, or deploy to Vercel where Gmail login works seamlessly!"
      );
    } else if (error.code === "auth/popup-closed-by-user") {
      showAuthError("Google Sign-In was cancelled.");
    } else if (error.code === "auth/unauthorized-domain") {
      showAuthError("This domain is not yet whitelisted in Firebase Console. You can add it in Firebase Auth Settings -> Authorized Domains.");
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
      showToast("Account created successfully!", "success");
    } else {
      await auth.signInWithEmailAndPassword(email, password);
      showToast("Signed in successfully!", "success");
    }
  } catch (error) {
    console.error("Email auth error:", error);
    showAuthError(error.message);
  } finally {
    setAuthLoading(false);
  }
}

// Guest / Demo Login (Instant local preview without credentials)
async function handleGuestLogin() {
  clearAuthMessages();
  setAuthLoading(true, "Logging in as Guest...");

  try {
    // Attempt anonymous login if supported by Firebase
    try {
      await auth.signInAnonymously();
      showToast("Signed in as Guest Explorer!", "info");
      return;
    } catch (anonErr) {
      console.warn("Anonymous auth not enabled in Firebase, using simulated local session:", anonErr);
    }

    // Fallback: Local simulated session for file:/// testing
    const guestUid = "guest_" + Math.random().toString(36).substring(2, 9);
    const guestUser = {
      uid: guestUid,
      displayName: "World Explorer (" + guestUid.substring(6) + ")",
      email: "guest@circlo.world",
      photoURL: "https://api.dicebear.com/7.x/bottts/svg?seed=" + guestUid,
      isAnonymous: true
    };

    currentUser = guestUser;
    renderUserUI(guestUser);
    showAppScreen();
    if (window.initAppFeed) {
      window.initAppFeed(guestUser);
    }
    showToast("Entered in Guest mode. Connect, post, and explore!", "info");
  } catch (err) {
    showAuthError("Guest access error: " + err.message);
  } finally {
    setAuthLoading(false);
  }
}

// Sign Out
async function handleLogout() {
  try {
    if (auth && auth.currentUser) {
      await auth.signOut();
    } else {
      currentUser = null;
      showLoginScreen();
    }
    showToast("You have been signed out.", "info");
  } catch (error) {
    console.error("Sign out error:", error);
    showToast("Error signing out: " + error.message, "danger");
  }
}

// Synchronize or create user profile document in Firestore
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
      await userRef.set(profileData);
      currentUserProfile = profileData;
    } else {
      await userRef.update({
        displayName: profileData.displayName,
        photoURL: profileData.photoURL,
        lastActive: profileData.lastActive
      });
      currentUserProfile = { ...doc.data(), ...profileData };
    }
  } catch (error) {
    console.warn("User profile sync notice (may be offline or permissions):", error);
    currentUserProfile = {
      uid: user.uid,
      displayName: user.displayName || user.email?.split("@")[0] || "Global User",
      email: user.email || "",
      photoURL: user.photoURL || ""
    };
  }
}

// Render User details across Navbar & Modals
function renderUserUI(user) {
  const displayName = user.displayName || user.email?.split("@")[0] || "Explorer";
  const userEmail = user.email || "No email";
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

// Export functions to global scope
window.initAuth = initAuth;
window.toggleAuthMode = toggleAuthMode;

