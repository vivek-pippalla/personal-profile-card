const root = document.documentElement;
const themeToggle = document.querySelector("#theme-toggle");
const themeLabel = themeToggle.querySelector(".theme-label");
const copyButton = document.querySelector("#copy-email");
const copyFeedback = document.querySelector("#copy-feedback");

function readSavedTheme() {
  try {
    return localStorage.getItem("profile-theme");
  } catch {
    return null;
  }
}

function saveTheme(theme) {
  try {
    localStorage.setItem("profile-theme", theme);
  } catch {
    // The toggle remains usable when browser storage is unavailable.
  }
}

function applyTheme(theme) {
  const dark = theme === "dark";
  root.dataset.theme = dark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`);
  themeLabel.textContent = dark ? "Light" : "Dark";
  document.querySelector('meta[name="theme-color"]').content = dark ? "#0b1120" : "#f8fafc";
}

const savedTheme = readSavedTheme();
const preferredTheme = window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
applyTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferredTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  saveTheme(nextTheme);
});

async function copyEmail() {
  const email = copyButton.dataset.email;
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard API unavailable");
    await navigator.clipboard.writeText(email);
  } catch {
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = email;
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.append(temporaryInput);
    temporaryInput.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    } finally {
      temporaryInput.remove();
    }
    if (!copied) {
      copyFeedback.textContent = "Could not copy. Select the email address instead.";
      return;
    }
  }
  copyFeedback.textContent = "Email copied to clipboard";
  copyButton.querySelector("span").textContent = "Copied";
  window.setTimeout(() => {
    copyButton.querySelector("span").textContent = "Copy";
    copyFeedback.textContent = "";
  }, 2500);
}

copyButton.addEventListener("click", copyEmail);
