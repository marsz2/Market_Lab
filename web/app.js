// Phase 1.2

// Market Lab login (Supabase).
// 1. Fill in the two values below from Supabase > Project Settings > API.
// 2. Run supabase/login.sql once in the Supabase SQL Editor.
const SUPABASE_URL = "https://fqmpcasmjnjgasujrvti.supabase.co/";
const SUPABASE_KEY = "sb_publishable__rK07zggTFxZj-iJge9htg_nO2GnlOs";

// How long a login lasts on this browser before asking again.
const SESSION_HOURS = 12;
const SESSION_KEY = "ml-login";
const LOGIN_PAGE = "/login.html";

const Auth = {
  session() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
      if (s && s.exp > Date.now()) return s;
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
    return null;
  },

  isLoggedIn() {
    return !!this.session();
  },

  client() {
    if (!window.supabase) throw new Error("Supabase library did not load. Check your internet connection.");
    if (SUPABASE_URL.startsWith("YOUR_") || SUPABASE_KEY.startsWith("YOUR_"))
      throw new Error("Supabase is not set up yet: fill in SUPABASE_URL and SUPABASE_KEY in web/app.js.");
    if (!this._client) this._client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {auth: {persistSession: false}});
    return this._client;
  },

  // Asks Supabase whether the ID and password match. The password is checked inside the database
  // by the app_login function; this page never reads the stored password.
  async login(id, pass) {
    const {data, error} = await this.client().rpc("app_login", {p_id: id, p_pass: pass});
    if (error) throw new Error(error.message || "Could not reach Supabase.");
    if (data !== true) return false;
    localStorage.setItem(SESSION_KEY, JSON.stringify({id: id.trim().toLowerCase(), exp: Date.now() + SESSION_HOURS * 3600e3}));
    return true;
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
    location.replace(LOGIN_PAGE);
  },

  // Sends anyone who is not logged in to the login page, then back to where they were going.
  guard() {
    if (location.pathname === LOGIN_PAGE) return;
    if (!this.isLoggedIn()) {
      document.documentElement.style.visibility = "hidden";
      location.replace(LOGIN_PAGE + "?next=" + encodeURIComponent(location.pathname + location.search));
      return;
    }
    if (window.top === window) document.addEventListener("DOMContentLoaded", () => this.addLogoutButton());
  },

  addLogoutButton() {
    if (document.getElementById("ml-logout")) return;
    const b = document.createElement("button");
    b.id = "ml-logout";
    b.type = "button";
    b.textContent = "Log out";
    b.title = "Logged in as " + (this.session() || {}).id;
    b.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:100;font:600 12.5px Inter,system-ui,sans-serif;color:#141a26;" +
      "background:#fff;border:1px solid #d9dee6;border-radius:22px;padding:8px 14px;cursor:pointer;box-shadow:0 8px 24px -10px rgba(20,26,38,.45)";
    b.onclick = () => this.logout();
    document.body.appendChild(b);
  },
};

window.MarketLabAuth = Auth;
Auth.guard();
