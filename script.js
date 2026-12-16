// Touchline front-end interactions.
// This demo stores a single account in this browser only. It is not secure production authentication.

const screens = {
  welcome: document.getElementById("welcomeScreen"),
  login: document.getElementById("loginScreen"),
  signup: document.getElementById("signupScreen"),
  home: document.getElementById("homeScreen")
};

const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function showScreen(name) {
  Object.values(screens).forEach(screen => screen.classList.remove("active"));
  screens[name].classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-go]").forEach(button => {
  button.addEventListener("click", () => showScreen(button.dataset.go));
});

document.querySelectorAll("[data-toggle]").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.toggle);
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    button.textContent = isPassword ? "Hide" : "Show";
  });
});

function getSavedAccount() {
  try { return JSON.parse(localStorage.getItem("touchlineAccount")); }
  catch { return null; }
}

function saveAccount(account) {
  localStorage.setItem("touchlineAccount", JSON.stringify(account));
}

function enterHome(account) {
  document.getElementById("profileName").textContent = account.name;
  document.getElementById("profileEmail").textContent = account.email;
  document.getElementById("profileInitial").textContent = account.name.trim().charAt(0).toUpperCase();
  showScreen("home");
  showTab("home");
  showToast(`Welcome to Touchline, ${account.name.split(" ")[0]}!`);
}

document.getElementById("signupForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const termsAccepted = document.getElementById("agreeTerms").checked;

  if (!name || !email || password.length < 8 || !termsAccepted) {
    showToast("Please complete every field and accept the terms.");
    return;
  }
  const account = { name, email, password };
  saveAccount(account);
  document.getElementById("signupForm").reset();
  enterHome(account);
});

document.getElementById("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const account = getSavedAccount();

  if (!account) {
    showToast("No local account found. Please create an account first.");
    return;
  }
  if (email !== account.email || password !== account.password) {
    showToast("Email or password is incorrect.");
    return;
  }
  document.getElementById("loginForm").reset();
  enterHome(account);
});

document.getElementById("forgotPassword").addEventListener("click", () => {
  showToast("Password reset needs a real email service in a production app.");
});

document.querySelectorAll("[data-google]").forEach(button => {
  button.addEventListener("click", () => {
    showToast("Google sign-in is a demo button. Connect Google OAuth to enable it.");
  });
});

function showTab(tab) {
  const dashboard = document.getElementById("dashboardView");
  const panels = {
    matches: document.getElementById("matchesPanel"),
    news: document.getElementById("newsPanel"),
    community: document.getElementById("communityPanel"),
    about: document.getElementById("aboutPanel"),
    profile: document.getElementById("profilePanel")
  };

  dashboard.classList.toggle("hidden", tab !== "home");
  Object.entries(panels).forEach(([name, panel]) => {
    panel.classList.toggle("hidden", name !== tab);
  });

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.toggle("selected", item.dataset.tab === tab);
  });

  // Keep the dashboard view at the top when changing sections.
  document.querySelector(".home-content").scrollTop = 0;
}


document.querySelectorAll("[data-tab]").forEach(button => {
  button.addEventListener("click", () => showTab(button.dataset.tab));
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  showScreen("welcome");
  showToast("You have logged out.");
});


document.getElementById("communityPostBtn")?.addEventListener("click", () => {
  postDialog.showModal();
});

document.getElementById("searchBtn")?.addEventListener("click", () => {
  const term = window.prompt("Search Touchline stories and discussions:");
  if (!term || !term.trim()) return;
  const query = term.trim().toLowerCase();
  const cards = [...document.querySelectorAll(".news-card, .feed-card, .simple-panel")];
  let matches = 0;
  cards.forEach(card => {
    const found = card.textContent.toLowerCase().includes(query);
    card.classList.toggle("search-dimmed", !found);
    if (found) matches++;
  });
  showTab("news");
  showToast(matches ? `${matches} matching item(s) highlighted.` : "No matching stories found in this demo content.");
  setTimeout(() => document.querySelectorAll(".search-dimmed").forEach(card => card.classList.remove("search-dimmed")), 3500);
});

const postDialog = document.getElementById("postDialog");
document.getElementById("newPostBtn").addEventListener("click", () => postDialog.showModal());

document.getElementById("postForm").addEventListener("submit", event => {
  event.preventDefault();
  const text = document.getElementById("postText").value.trim();
  if (!text) return;
  const card = document.createElement("article");
  card.className = "feed-card";
  const icon = document.createElement("div");
  icon.className = "feed-icon";
  icon.textContent = "💬";
  const content = document.createElement("div");
  const heading = document.createElement("h3");
  heading.textContent = "A Touchline fan shared a thought";
  const paragraph = document.createElement("p");
  paragraph.textContent = text;
  const small = document.createElement("small");
  small.textContent = "Just now · 0 comments";
  content.append(heading, paragraph, small);
  card.append(icon, content);
  document.getElementById("feedList").prepend(card);
  document.getElementById("postForm").reset();
  postDialog.close();
  showTab("home");
  showToast("Your post has been published on this demo feed.");
});

document.getElementById("dateLine").textContent =
  new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date()).toUpperCase();
