/** Pages that can be opened without logging in. "" is the start page (index.html). */
const publicPages = ["", "index", "signUpPage", "legalNotice", "privacyPolicy"];

/**
 * Email check for all forms: one @, no spaces, no empty or double dots in the domain,
 * and an ending with at least 2 letters (e.g. ".de").
 */
const emailRegex = /^[^\s@]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

/**
 * Loads header and sidebar, marks the active menu link and shows the user initials.
 * Without login, only the legal pages are reachable and get a reduced layout.
 */
async function initLayout() {
  await includeHTML();
  setActiveLink();
  renderUserInitials();
  if (!isLoggedIn()) showLoggedOutLayout();
}

/**
 * Checks whether a user or a guest is logged in in this browser tab.
 * @returns {boolean} True if somebody is logged in.
 */
function isLoggedIn() {
  return sessionStorage.getItem("loggedIn") === "true";
}

/**
 * Sends the user to the log in page if the current page needs a login.
 * Runs in the head, before the page is shown.
 */
function protectPage() {
  if (isLoggedIn() || publicPages.includes(getCurrentPage())) return;
  window.location.replace("../../index.html");
}

/**
 * Shows the initials of the logged in user in the header. A guest gets "G".
 */
function renderUserInitials() {
  let element = document.getElementById("userInitials");
  if (!element) return;
  let name = sessionStorage.getItem("userName");
  element.textContent = name ? getInitials(name) : "G";
}

/**
 * Hides the app menu, help and profile, and lets the logos lead to the log in page.
 * Used on the legal pages when nobody is logged in.
 */
function showLoggedOutLayout() {
  document.body.classList.add("logged-out");
  for (let logo of document.querySelectorAll(".header-logo, .sidebar-logo")) {
    logo.href = "../../index.html";
    logo.setAttribute("aria-label", "Go to log in");
  }
}

/**
 * Loads every element with a w3-include-html attribute from its template file.
 */
async function includeHTML() {
  let elements = document.querySelectorAll("[w3-include-html]");
  for (let element of elements) {
    let file = element.getAttribute("w3-include-html");
    let response = await fetch(file);
    element.innerHTML = response.ok ? await response.text() : "Page not found";
  }
}

/**
 * Returns the name of the current page without ".html", e.g. "board".
 * @returns {string} The page name.
 */
function getCurrentPage() {
  let fileName = window.location.pathname.split("/").pop();
  return fileName.replace(".html", "");
}

/**
 * Adds the class "active" to every menu link that belongs to the current page.
 */
function setActiveLink() {
  let page = getCurrentPage();
  if (page === "contactDetails") page = "contacts";
  let links = document.querySelectorAll(`[data-page="${page}"]`);
  for (let link of links) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
}

/**
 * Applies the saved color theme, so every page opens in the same mode.
 */
function applySavedTheme() {
  let theme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", theme);
}

/**
 * Switches between light and dark mode and saves the choice.
 */
function toggleTheme() {
  let isDark = document.documentElement.getAttribute("data-theme") === "dark";
  let newTheme = isDark ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
}

/**
 * Opens or closes the user menu in the header.
 */
function toggleUserMenu() {
  let menu = document.getElementById("userMenu");
  let button = document.querySelector(".header-profile");
  menu.hidden = !menu.hidden;
  button.setAttribute("aria-expanded", !menu.hidden);
}

/**
 * Closes the user menu when the user clicks somewhere else on the page.
 * @param {MouseEvent} event - The click event.
 */
function closeUserMenuOnOutsideClick(event) {
  let menu = document.getElementById("userMenu");
  if (!menu || menu.hidden || event.target.closest(".header-actions")) return;
  menu.hidden = true;
  document
    .querySelector(".header-profile")
    .setAttribute("aria-expanded", "false");
}

/**
 * Logs the user out: clears all session data (user, greeting) and goes back to the login page.
 */
function logout() {
  sessionStorage.clear();
  window.location.href = "../../index.html";
}

applySavedTheme();
protectPage();
document.addEventListener("click", closeUserMenuOnOutsideClick);

/**
 * Checks that the email has a valid format. Trim the value before calling this.
 * @param {string} email - The entered email.
 * @returns {boolean} True if the format is valid.
 */
function isEmailValid(email) {
  return emailRegex.test(email);
}

/**
 * Escapes special HTML characters, so text from the database is shown as text
 * and never runs as HTML or JavaScript (protection against XSS).
 * @param {string} text - Text from the database.
 * @returns {string} Safe text for use in templates.
 */
function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Returns the initials of a name, e.g. "Anna Becker" -> "AB".
 * @param {string} name - Full name of the contact.
 * @returns {string} One or two capital letters, or "" without a name.
 */
function getInitials(name) {
  let parts = (name ?? "").trim().split(/\s+/);
  let first = parts[0].charAt(0);
  let last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return (first + last).toUpperCase();
}

/**
 * Converts one color channel to its linear value (WCAG formula).
 * @param {string} channel - Two hex digits, e.g. "ff".
 * @returns {number} Value between 0 and 1.
 */
function getLinearChannel(channel) {
  let value = parseInt(channel, 16) / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

/**
 * Returns black or white, whichever is easier to read on the given color.
 * @param {string} color - Background color, e.g. "#ff7a00".
 * @returns {string} Text color, or "inherit" if the color is missing or invalid.
 */
function getTextColor(color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) return "inherit";
  let red = getLinearChannel(color.slice(1, 3));
  let green = getLinearChannel(color.slice(3, 5));
  let blue = getLinearChannel(color.slice(5, 7));
  let luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  return luminance > 0.179 ? "#000000" : "#ffffff";
}

/**
 * Returns the saved contact color, or a neutral color if it is missing or invalid.
 * @param {string} color - Saved color, e.g. "#ff7a00".
 * @returns {string} Safe CSS color.
 */
function getAvatarColor(color) {
  return /^#[0-9a-f]{6}$/i.test(color) ? color : "var(--color-border)";
}

/**
 * Returns the HTML for one contact avatar.
 * @param {Object} contact - The contact data (name, color).
 * @param {string} extraClass - Additional CSS class, e.g. "avatar--large".
 * @returns {string} HTML of the avatar.
 */
function getAvatarTemplate(contact, extraClass = "") {
  let style = `background-color: ${getAvatarColor(contact.color)}; color: ${getTextColor(contact.color)}`;
  return `<span class="avatar ${extraClass}" style="${style}">${escapeHtml(getInitials(contact.name))}</span>`;
}

/**
 * Turns the contacts from Firebase into a list. The id becomes a property.
 * @param {Object|null} data - Contacts from the database.
 * @returns {Object[]} List of contacts with their id.
 */
function toContactArray(data) {
  return Object.entries(data ?? {})
    .filter(([, contact]) => contact)
    .map(([id, contact]) => ({ ...contact, id: id }));
}

/**
 * Shows a short message in the middle of the screen.
 * @param {string} text - Message text.
 * @param {HTMLElement} parent - Element that receives the message.
 */
function showToast(text, parent = document.body) {
  let toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = text;
  parent.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}

/**
 * Shows an error message. An open dialog covers the page,
 * so the message is placed inside the dialog.
 * @param {string} text - Message text.
 */
function showErrorToast(text) {
  let dialogs = document.querySelectorAll("dialog[open]");
  showToast(text, dialogs[dialogs.length - 1] || document.body);
}

/**
 * Closes a dialog when the user clicks on the dark backdrop outside of it.
 * Clicks inside the dialog and keyboard clicks are ignored.
 * @param {MouseEvent} event - The click event on the dialog.
 */
function closeDialogOnBackdropClick(event) {
  let dialog = event.currentTarget;
  if (event.target !== dialog) return;
  let rect = dialog.getBoundingClientRect();
  let isOutside =
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom;
  if (isOutside) dialog.close();
}
