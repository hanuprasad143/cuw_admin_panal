// ====================================
// AUTH GUARD
// Every admin page requires a signed-in user. The page stays hidden until
// profile_api.php confirms the PHP session; otherwise the visitor is sent to
// signin.html. On signin.html an already signed-in user goes to the dashboard.
// ====================================

// Pages that can be opened without signing in
const PUBLIC_PAGES = [
  "signin",
  "signup",
  "reset-password",
  "two-step-verification",
  "404",
  "500",
  "503",
  "coming-soon",
  "maintenance",
  "success",
];

const SIGNIN_PAGE = "signin.html";
const DASHBOARD_PAGE = "index.html";

// dev server / Netlify: same-origin proxy -> PHP backend
// hosted next to the PHP files: relative paths
const IS_DEV =
  (window.location.port !== "" && window.location.port !== "80") ||
  !/(^|\.)cuftw\.org$/i.test(window.location.hostname);
const ME_URL = IS_DEV
  ? "/cuw-api/profile_api.php?action=me"
  : "../profile_api.php?action=me";

const pageName = () => {
  const last = window.location.pathname.split("/").pop() || "index";
  return last.replace(/\.html$/i, "") || "index";
};

const isSignedIn = async () => {
  try {
    const response = await fetch(ME_URL, {
      credentials: "include",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
    if (!response.ok) return false;
    const result = await response.json().catch(() => null);
    return Boolean(result && result.success);
  } catch (error) {
    console.error("AUTH CHECK ERROR:", error);
    return false;
  }
};

const authGuard = () => {
  const page = pageName();

  if (page === "signin") {
    // Already signed in? Skip the form.
    isSignedIn().then((ok) => {
      if (ok) window.location.replace(DASHBOARD_PAGE);
    });
    return;
  }

  if (PUBLIC_PAGES.includes(page)) return;

  // Protected page: keep it hidden until the session is confirmed
  const root = document.documentElement;
  root.style.visibility = "hidden";

  isSignedIn().then((ok) => {
    if (ok) {
      root.style.visibility = "";
    } else {
      try {
        sessionStorage.removeItem("cuwHeaderUser");
      } catch (e) {}
      window.location.replace(SIGNIN_PAGE);
    }
  });
};

authGuard();

export default authGuard;
