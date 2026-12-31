/* Helpers for the separate contact detail page (mobile) and its action menu. */

/**
 * Moves the actions into the mobile action menu, if the page has one.
 * @param {HTMLElement} content - The detail content.
 */
function moveContactActionsToMenu(content) {
  const menu = document.getElementById("contact-detail-action-menu");
  const actions = content.querySelector(".contact-detail-actions");
  if (menu && actions) menu.replaceChildren(actions);
}

/**
 * Loads the requested contact for the separate detail page (mobile).
 */
async function renderContactDetailsPage() {
  const id = new URLSearchParams(window.location.search).get("id");
  try {
    await loadContactDetails(id);
  } catch (error) {
    showContactDetailsMessage("Contact could not be loaded.");
  }
}

/**
 * Loads the contact and shows its details or a message.
 * @param {string} id - Firebase id of the contact.
 */
async function loadContactDetails(id) {
  const data = await loadData("contacts");
  contactList = sortContactsByName(toContactArray(data));
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return showContactDetailsMessage("Contact not found.");
  showContactDetails(contact.id);
}

/**
 * Shows a message in the detail area.
 * @param {string} message - The message.
 */
function showContactDetailsMessage(message) {
  const details = document.getElementById("contact-details-container");
  details.querySelectorAll(".contact-detail-content, .contact-detail-message")
    .forEach((element) => element.remove());
  const notice = createTextElement("p", message);
  notice.className = "contact-detail-message";
  details.querySelector(".contact-details-header").after(notice);
  closeContactActions();
}

/**
 * Opens or closes the action menu of the separate detail page.
 */
function toggleContactActions() {
  const menu = document.getElementById("contact-detail-action-menu");
  const button = document.getElementById("contact-detail-action-toggle");
  menu.hidden = !menu.hidden;
  button.setAttribute("aria-expanded", String(!menu.hidden));
}

/**
 * Closes the mobile action menu, if the page has one.
 */
function closeContactActions() {
  const menu = document.getElementById("contact-detail-action-menu");
  const button = document.getElementById("contact-detail-action-toggle");
  if (!menu || !button) return;
  menu.hidden = true;
  button.setAttribute("aria-expanded", "false");
}
