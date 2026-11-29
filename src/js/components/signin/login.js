const login = () => {
  const signinBtn = document.querySelector("#signinBtn");

  if (!signinBtn) return;

  // ====================================
  // URLS
  // dev server (port 8080): goes through the webpack proxy -> XAMPP
  // hosted next to login.php: relative paths
  // ====================================
  //   const IS_DEV = window.location.port === "8080";
  const IS_DEV =
    (window.location.port !== "" && window.location.port !== "80") ||
    !/(^|\.)cuftw\.org$/i.test(window.location.hostname);

  const LOGIN_URL = IS_DEV ? "/cuw-api/login.php" : "../login.php";

  const DASHBOARD_URL = IS_DEV ? "index.html" : "../dashboard.php";

  const registerLink = document.querySelector("#registerLink");
  if (registerLink && IS_DEV) {
    registerLink.href = "https://cuftw.org/cuwapp/register.php";
  }

  const doLogin = async () => {
    const username = document.querySelector("#username")?.value.trim();
    const password = document.querySelector("#password")?.value;

    if (!username || !password) {
      alert("Username or email and Password are required");
      return;
    }

    const originalText = signinBtn.textContent;
    signinBtn.disabled = true;
    signinBtn.textContent = "Signing in...";

    try {
      console.log("Trying Login...");

      // login.php expects form fields: login + password
      const response = await fetch(LOGIN_URL, {
        method: "POST",
        credentials: "include", // keeps the PHP session cookie
        redirect: "manual", // login.php redirects to dashboard.php on success
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          login: username,
          password,
        }),
      });

      console.log("Login Status:", response.status, response.type);

      // ====================================
      // LOGIN SUCCESS
      // PHP answered with header("Location: dashboard.php")
      // ====================================
      if (response.type === "opaqueredirect" || response.redirected) {
        console.log("Login success, redirecting...");
        window.location.replace(DASHBOARD_URL);
        return;
      }

      // ====================================
      // LOGIN FAILED
      // PHP re-rendered its page with <p class='error'>...</p>
      // ====================================
      const html = await response.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const message = doc.querySelector(".error")?.textContent.trim();

      console.log("Login Error Message:", message);

      alert(message || "Invalid Username or Password");
    } catch (error) {
      console.error("FULL LOGIN ERROR:", error);

      alert("Unable to connect to server.\nCheck browser console (F12).");
    } finally {
      signinBtn.disabled = false;
      signinBtn.textContent = originalText;
    }
  };

  signinBtn.addEventListener("click", (e) => {
    e.preventDefault();
    doLogin();
  });

  // Enter key submits too
  document.querySelectorAll("#username, #password").forEach((input) => {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        doLogin();
      }
    });
  });
};

export default login;
