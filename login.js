const authForm = document.getElementById("auth-form");
const authMessage = document.getElementById("auth-message");
const authModes = {
  signin: {
    title: "Welcome back!",
    description: "Sign in and pick up right where you left off.",
    icon: "✦",
    button: "Sign in",
    showName: false,
    showPassword: true,
    showRole: true,
    showForgot: true
  },
  signup: {
    title: "Make it yours!",
    description: "Create your campus profile and find your place.",
    icon: "✿",
    button: "Create account",
    showName: true,
    showPassword: true,
    showRole: true,
    showForgot: false
  },
  reset: {
    title: "Let’s get you back in.",
    description: "Enter your campus email to see the next step.",
    icon: "↗",
    button: "Continue",
    showName: false,
    showPassword: false,
    showRole: false,
    showForgot: false
  }
};

let currentMode = "signin";

function setMode(mode) {
  currentMode = authModes[mode] ? mode : "signin";
  const settings = authModes[currentMode];
  document.getElementById("auth-title").textContent = settings.title;
  document.getElementById("auth-description").textContent = settings.description;
  document.getElementById("auth-heading-icon").textContent = settings.icon;
  document.getElementById("auth-submit").firstChild.textContent = `${settings.button} `;
  document.getElementById("name-field").hidden = !settings.showName;
  document.getElementById("password-field").hidden = !settings.showPassword;
  document.getElementById("role-field").hidden = !settings.showRole;
  document.getElementById("forgot-row").hidden = !settings.showForgot;
  document.getElementById("create-account-button").hidden = currentMode !== "signin";
  document.getElementById("back-signin-button").hidden = currentMode === "signin";
  document.getElementById("auth-password").required = settings.showPassword;
  document.getElementById("auth-name").required = settings.showName;
  document.getElementById("auth-password").autocomplete = currentMode === "signup" ? "new-password" : "current-password";
  authMessage.textContent = "";
  authMessage.replaceChildren();
}

document.querySelectorAll("[data-auth-mode]").forEach(button => {
  button.addEventListener("click", () => setMode(button.dataset.authMode));
});

document.getElementById("password-toggle").addEventListener("click", event => {
  const password = document.getElementById("auth-password");
  const visible = password.type === "password";
  password.type = visible ? "text" : "password";
  event.currentTarget.textContent = visible ? "Hide" : "Show";
  event.currentTarget.setAttribute("aria-label", visible ? "Hide password" : "Show password");
});

authForm.addEventListener("submit", event => {
  event.preventDefault();
  authMessage.replaceChildren();

  if (!authForm.reportValidity()) return;

  if (currentMode === "reset") {
    authMessage.textContent = "This is a demo page, so no reset email was sent.";
    return;
  }

  const role = document.getElementById("auth-role").value;
  localStorage.setItem("campusRole", role);
  if (currentMode === "signup") {
    localStorage.setItem("campusName", document.getElementById("auth-name").value.trim());
  } else {
    localStorage.removeItem("campusName");
  }

  authMessage.append("Demo only: no password was checked. ");
  const continueLink = document.createElement("a");
  continueLink.href = "index.html";
  continueLink.className = "auth-continue-link";
  continueLink.textContent = "Continue to dashboard →";
  authMessage.appendChild(continueLink);
});

setMode("signin");
