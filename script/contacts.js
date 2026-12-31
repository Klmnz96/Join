/** Last loaded contacts, so the dialogs can find a contact by its id. */
let contactList = [];

/** Id of the contact that is open in the edit dialog. */
let editingContactId = null;

/** Id of the contact whose details are shown. */
let selectedContactId = null;

/**
 * Loads the contacts from Firebase and shows them in the list.
 */
async function renderContacts() {
  const container = document.getElementById("contacts-list-contact");
  if (!container) return;
  try {
    await loadContactData(container);
  } catch (error) {
    showLoadError(container);
  }
}

/**
 * Loads the contact data and updates the contact list.
 * @param {HTMLElement} container - Element that receives the list.
 */
async function loadContactData(container) {
  const data = await loadData("contacts");
  contactList = sortContactsByName(toContactArray(data));
  renderContactList(container);
}

/**
 * Renders the list and keeps the selected contact in the detail area.
 * @param {HTMLElement} container - Element that receives the list.
 */
function renderContactList(container) {
  showContacts(container, contactList);
  updateSelectedContact();
}

/**
 * Keeps the current selection or selects the first contact.
 */
function updateSelectedContact() {
  if (!contactList.length) {
    selectedContactId = null;
    clearContactDetails();
    return;
  }
  const isSelected = contactList.some((contact) => contact.id === selectedContactId);
  showContactDetails(isSelected ? selectedContactId : contactList[0].id);
}

/**
 * Sorts the contacts alphabetically by name.
 * @param {Object[]} contacts - List of contacts.
 * @returns {Object[]} The sorted list.
 */
function sortContactsByName(contacts) {
  return contacts.sort((a, b) =>
    (a.name ?? "").localeCompare(b.name ?? "", "en", { sensitivity: "base" })
  );
}

/**
 * Returns the first letter of the name ("Ärzte" gives "A", no name gives "#").
 * @param {Object} contact - The contact.
 * @returns {string} One capital letter or "#".
 */
function getInitial(contact) {
  const first = (contact.name ?? "").trim().charAt(0);
  return first.normalize("NFD").charAt(0).toUpperCase() || "#";
}

/**
 * Groups the contacts by their first letter.
 * @param {Object[]} contacts - Sorted list of contacts.
 * @returns {Map<string, Object[]>} Letter and its contacts.
 */
function groupByInitial(contacts) {
  const groups = new Map();
  contacts.forEach((contact) => {
    const letter = getInitial(contact);
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(contact);
  });
  return groups;
}

/**
 * Creates an element with plain text (safe, no HTML).
 * @param {string} tag - Tag name, e.g. "p".
 * @param {string} text - The text.
 * @returns {HTMLElement} The new element.
 */
function createTextElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text ?? "";
  return element;
}

/**
 * Creates the round avatar with the initials.
 * @param {Object} contact - The contact (name, color).
 * @returns {HTMLElement} The avatar.
 */
function createAvatar(contact) {
  const avatar = createTextElement("div", getInitials(contact.name));
  avatar.className = "contact-avatar";
  avatar.style.backgroundColor = getAvatarColor(contact.color);
  avatar.style.color = getTextColor(contact.color);
  return avatar;
}

/**
 * Creates the contact card with avatar, name and email.
 * The card works with mouse and keyboard (Enter or Space).
 * @param {Object} contact - The contact.
 * @returns {HTMLElement} The card.
 */
function createContactCard(contact) {
  const info = document.createElement("div");
  info.append(createTextElement("h3", contact.name), createTextElement("p", contact.email));
  const card = document.createElement("div");
  card.className = "contact-card";
  card.dataset.id = contact.id;
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.onclick = () => handleContactCardClick(contact.id);
  card.onkeydown = (event) => handleContactCardKeydown(event, contact.id);
  card.append(createAvatar(contact), info);
  return card;
}

/**
 * Opens the contact when Enter or Space is pressed on a focused card.
 * @param {KeyboardEvent} event - The keydown event.
 * @param {string} id - Firebase id of the contact.
 */
function handleContactCardKeydown(event, id) {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  handleContactCardClick(id);
}

/**
 * Opens the details on mobile as an own page, otherwise in the detail area.
 * @param {string} id - Firebase id of the contact.
 */
function handleContactCardClick(id) {
  if (window.matchMedia("(max-width: 800px)").matches) {
    window.location.href = `contactDetails.html?id=${encodeURIComponent(id)}`;
    return;
  }
  showContactDetails(id);
}

/**
 * Shows the details of the selected contact.
 * @param {string} id - Firebase id of the contact.
 */
function showContactDetails(id) {
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return;
  selectedContactId = id;
  updateActiveContactCard(id);
  renderContactDetails(contact);
}

/**
 * Marks the selected contact card.
 * @param {string} id - Firebase id of the contact.
 */
function updateActiveContactCard(id) {
  document.querySelectorAll(".contact-card").forEach((card) => {
    card.classList.toggle("contact-card-active", card.dataset.id === id);
  });
}

/**
 * Builds the detail area for the selected contact.
 * @param {Object} contact - The contact.
 */
function renderContactDetails(contact) {
  const details = document.getElementById("contact-details-container");
  const header = details.querySelector(".contact-details-header");
  details.querySelectorAll(".contact-detail-content").forEach((element) => element.remove());
  const content = createContactDetails(contact);
  header.after(content);
  moveContactActionsToMenu(content);
}

/**
 * Reloads the current contact view after saving.
 */
async function refreshContactView() {
  if (document.getElementById("contacts-list-contact")) {
    await renderContacts();
    return;
  }
  await renderContactDetailsPage();
}

/**
 * Creates the content of the contact details.
 * @param {Object} contact - The contact.
 * @returns {HTMLElement} The detail content.
 */
function createContactDetails(contact) {
  const content = document.createElement("div");
  content.className = "contact-detail-content";
  content.append(
    createContactProfile(contact),
    createContactInformation(),
    createContactData(contact)
  );
  return content;
}

/**
 * Creates avatar, name and actions of the contact profile.
 * @param {Object} contact - The contact.
 * @returns {HTMLElement} The profile.
 */
function createContactProfile(contact) {
  const profile = document.createElement("div");
  profile.className = "contact-detail-profile";
  const avatar = createAvatar(contact);
  avatar.className = "contact-detail-avatar";
  const nameBlock = document.createElement("div");
  nameBlock.className = "contact-detail-name-block";
  nameBlock.append(createTextElement("h2", contact.name), createContactActions(contact.id));
  profile.append(avatar, nameBlock);
  return profile;
}

/**
 * Creates the Edit and Delete buttons of the profile.
 * @param {string} id - Firebase id of the contact.
 * @returns {HTMLElement} The actions.
 */
function createContactActions(id) {
  const actions = document.createElement("div");
  actions.className = "contact-detail-actions";
  actions.append(
    createContactAction("Edit", "edit.svg", () => openEditContactDialog(id)),
    createContactAction("Delete", "delete.svg", () => openDeleteContactConfirm(id))
  );
  return actions;
}

/**
 * Creates one action button with icon.
 * @param {string} label - Visible text, e.g. "Edit".
 * @param {string} icon - File name of the icon.
 * @param {Function} onClick - Called on click.
 * @returns {HTMLButtonElement} The button.
 */
function createContactAction(label, icon, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "contact-detail-action";
  const image = document.createElement("img");
  image.src = `../../assets/icons/${icon}`;
  image.alt = "";
  button.append(image, createTextElement("span", label));
  button.addEventListener("click", onClick);
  return button;
}

/**
 * Creates the heading of the contact information.
 * @returns {HTMLElement} The heading.
 */
function createContactInformation() {
  const information = createTextElement("h3", "Contact Information");
  information.className = "contact-detail-information";
  return information;
}

/**
 * Creates email and phone of a contact.
 * @param {Object} contact - The contact.
 * @returns {HTMLElement} The data block.
 */
function createContactData(contact) {
  const data = document.createElement("div");
  data.className = "contact-detail-data";
  data.innerHTML = getContactDataTemplate(contact);
  return data;
}

/**
 * Returns the HTML for email and phone.
 * @param {Object} contact - The contact.
 * @returns {string} HTML string.
 */
function getContactDataTemplate(contact) {
  return `
    <div class="contact-detail-row">
      <strong>Email</strong>
      <a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>
    </div>
    <div class="contact-detail-row">
      <strong>Phone</strong>
      <a href="tel:${escapeHtml(contact.phone)}">${escapeHtml(contact.phone || "-")}</a>
    </div>
  `;
}

/**
 * Removes the details when there are no contacts.
 */
function clearContactDetails() {
  const details = document.getElementById("contact-details-container");
  details.querySelectorAll(".contact-detail-content").forEach((element) => element.remove());
}

/**
 * Creates one letter section with its contacts.
 * @param {string} letter - The first letter.
 * @param {Object[]} contacts - Contacts of this letter.
 * @returns {HTMLElement} The section.
 */
function createContactGroup(letter, contacts) {
  const group = document.createElement("section");
  group.className = "contact-group";
  group.append(createTextElement("h2", letter), createTextElement("hr"), ...contacts.map(createContactCard));
  return group;
}

/**
 * Shows the grouped contacts, or a message if there are none.
 * @param {HTMLElement} container - Element that receives the list.
 * @param {Object[]} contacts - Sorted list of contacts.
 */
function showContacts(container, contacts) {
  if (!contacts.length) {
    container.textContent = "No contacts yet.";
    return;
  }
  const groups = [...groupByInitial(contacts)];
  container.replaceChildren(...groups.map(([letter, list]) => createContactGroup(letter, list)));
}

/**
 * Shows an error message instead of the contact list.
 * @param {HTMLElement} container - Element that receives the message.
 */
function showLoadError(container) {
  container.textContent = "Contacts could not be loaded. Please try again.";
}
