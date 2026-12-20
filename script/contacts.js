/** Zuletzt geladene Kontakte, damit der Edit-Dialog sie per ID findet. */
let contactList = [];

/** ID des Kontakts, der gerade im Edit-Dialog bearbeitet wird. */
let editingContactId = null;

/** ID des Kontakts, dessen Detailansicht gerade angezeigt wird. */
let selectedContactId = null;

/** Lädt die Kontakte aus Firebase und zeigt sie an. */
async function renderContacts() {
  const container = document.getElementById("contacts-list-contact");
  if (!container) return;
  try {
    await loadContactData(container);
  } catch (error) {
    console.error("Kontakte konnten nicht geladen werden:", error);
    showLoadError(container);
  }
}

/** Lädt die Kontaktdaten und aktualisiert die Kontaktliste. */
async function loadContactData(container) {
  const data = await loadData("contacts");
  contactList = sortContactsByName(toContactArray(data));
  renderContactList(container);
}

/** Rendert die Liste und synchronisiert die ausgewählte Detailansicht. */
function renderContactList(container) {
  showContacts(container, contactList);
  updateSelectedContact();
}

/** Behält die Auswahl bei oder wählt den ersten verfügbaren Kontakt. */
function updateSelectedContact() {
  if (!contactList.length) {
    selectedContactId = null;
    clearContactDetails();
    return;
  }
  const isSelected = contactList.some((contact) => contact.id === selectedContactId);
  showContactDetails(isSelected ? selectedContactId : contactList[0].id);
}

/** Wandelt die Firebase-Daten in eine Liste um (ID wird Eigenschaft). */
function toContactArray(data) {
  return Object.entries(data ?? {})
    .filter(([, value]) => value !== null)
    .map(([id, value]) => ({ id, ...value }));
}

/** Sortiert die Kontakte alphabetisch nach Name. */
function sortContactsByName(contacts) {
  return contacts.sort((a, b) =>
    (a.name ?? "").localeCompare(b.name ?? "", "de", { sensitivity: "base" })
  );
}

/** Gibt den Anfangsbuchstaben zurück ("Ärzte" ergibt "A", ohne Namen "#"). */
function getInitial(contact) {
  const first = (contact.name ?? "").trim().charAt(0);
  return first.normalize("NFD").charAt(0).toUpperCase() || "#";
}

/** Gruppiert die Kontakte nach Anfangsbuchstabe. */
function groupByInitial(contacts) {
  const groups = new Map();
  contacts.forEach((contact) => {
    const letter = getInitial(contact);
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter).push(contact);
  });
  return groups;
}

/** Bildet die Avatar-Initialen ("Benedikt Ziegler" ergibt "BZ"). */
function getInitials(name = "") {
  const parts = name.trim().split(/\s+/);
  const last = parts.length > 1 ? parts.at(-1)[0] : "";
  return ((parts[0]?.[0] ?? "") + last).toUpperCase();
}

/** Erstellt ein Element mit Text (sicher, ohne HTML). */
function createTextElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text ?? "";
  return element;
}

/** Erstellt den runden Avatar mit Initialen. */
function createAvatar(contact) {
  const avatar = createTextElement("div", getInitials(contact.name));
  avatar.className = "contact-avatar";
  avatar.style.backgroundColor = getFirebaseAvatarColor(contact.color);
  return avatar;
}

/** Liefert die gespeicherte Firebase-Farbe oder eine neutrale Ersatzfarbe. */
function getFirebaseAvatarColor(color) {
  return /^#[0-9a-f]{6}$/i.test(color ?? "") ? color : "var(--color-border)";
}

/** Erstellt die Kontaktkarte mit Avatar, Name und E-Mail. */
function createContactCard(contact) {
  const info = document.createElement("div");
  info.append(createTextElement("h3", contact.name), createTextElement("p", contact.email));
  const card = document.createElement("div");
  card.className = "contact-card";
  card.dataset.id = contact.id;
  card.onclick = () => handleContactCardClick(contact.id);
  card.append(createAvatar(contact), info);
  return card;
}

/** Öffnet Kontaktdetails mobil als eigene Seite, sonst im Detailbereich. */
function handleContactCardClick(id) {
  if (window.matchMedia("(max-width: 800px)").matches) {
    window.location.href = `contactDetails.html?id=${encodeURIComponent(id)}`;
    return;
  }
  showContactDetails(id);
}

/** Zeigt die Detailansicht für einen ausgewählten Kontakt. */
function showContactDetails(id) {
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return;
  selectedContactId = id;
  updateActiveContactCard(id);
  renderContactDetails(contact);
}

/** Markiert die aktuell ausgewählte Kontaktkarte. */
function updateActiveContactCard(id) {
  const cards = /** @type {NodeListOf<HTMLElement>} */ (
    document.querySelectorAll(".contact-card")
  );
  cards.forEach((card) => {
    card.classList.toggle("contact-card-active", card.dataset.id === id);
  });
}

/** Baut den Detailbereich für den ausgewählten Kontakt auf. */
function renderContactDetails(contact) {
  const details = document.getElementById("contact-details-container");
  const header = details.querySelector(".contact-details-header");
  details.querySelectorAll(".contact-detail-content").forEach((element) => element.remove());
  const content = createContactDetails(contact);
  header.after(content);
  moveContactActionsToMenu(content);
}

/** Verschiebt die Aktionen in das mobile Aktionsmenü, wenn vorhanden. */
function moveContactActionsToMenu(content) {
  const menu = document.getElementById("contact-detail-action-menu");
  const actions = content.querySelector(".contact-detail-actions");
  if (menu && actions) menu.replaceChildren(actions);
}

/** Lädt den angefragten Kontakt für die separate Detailseite. */
async function renderContactDetailsPage() {
  const id = new URLSearchParams(window.location.search).get("id");
  try {
    await loadContactDetails(id);
  } catch (error) {
    console.error("Kontaktdetails konnten nicht geladen werden:", error);
    showContactDetailsMessage("Contact could not be loaded.");
  }
}

/** Holt den Kontakt und zeigt seine Details oder einen Hinweis an. */
async function loadContactDetails(id) {
  const data = await loadData("contacts");
  contactList = sortContactsByName(toContactArray(data));
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return showContactDetailsMessage("Contact not found.");
  showContactDetails(contact.id);
}

/** Zeigt einen Hinweis im Detailbereich an. */
function showContactDetailsMessage(message) {
  const details = document.getElementById("contact-details-container");
  details.querySelectorAll(".contact-detail-content").forEach((element) => element.remove());
  details.querySelectorAll(".contact-detail-message").forEach((element) => element.remove());
  const notice = createTextElement("p", message);
  notice.className = "contact-detail-message";
  details.querySelector(".contact-details-header").after(notice);
  closeContactActions();
}

/** Öffnet oder schließt das Aktionsmenü der separaten Detailseite. */
function toggleContactActions() {
  const menu = document.getElementById("contact-detail-action-menu");
  const button = document.getElementById("contact-detail-action-toggle");
  menu.hidden = !menu.hidden;
  button.setAttribute("aria-expanded", String(!menu.hidden));
}

/** Schließt das mobile Aktionsmenü, falls die Detailseite es enthält. */
function closeContactActions() {
  const menu = document.getElementById("contact-detail-action-menu");
  const button = document.getElementById("contact-detail-action-toggle");
  if (!menu || !button) return;
  menu.hidden = true;
  button.setAttribute("aria-expanded", "false");
}

/** Aktualisiert nach dem Speichern die aktuelle Kontaktansicht. */
async function refreshContactView() {
  if (document.getElementById("contacts-list-contact")) {
    await renderContacts();
    return;
  }
  await renderContactDetailsPage();
}

/** Erstellt den Inhalt der Kontakt-Detailansicht. */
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

/** Erstellt Avatar, Namen und Aktionen des Kontaktprofils. */
function createContactProfile(contact) {
  const profile = document.createElement("div");
  profile.className = "contact-detail-profile";
  const avatar = createAvatar(contact);
  avatar.className = "contact-detail-avatar";
  const nameBlock = document.createElement("div");
  nameBlock.className = "contact-detail-name-block";
  nameBlock.append(createTextElement("h2", contact.name));
  nameBlock.append(createContactActions(contact.id));
  profile.append(avatar, nameBlock);
  return profile;
}

/** Erstellt die Aktionen des Kontaktprofils. */
function createContactActions(id) {
  const actions = document.createElement("div");
  actions.className = "contact-detail-actions";
  actions.append(
    createContactAction("Edit", "edit.svg", () => openEditContactDialog(id)),
    createContactAction("Delete", "delete.svg", () => deleteContact(id))
  );
  return actions;
}

/** Erstellt eine Kontaktaktion mit Icon und Event-Listener. */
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

/** Erstellt die Überschrift des Kontaktinformationsbereichs. */
function createContactInformation() {
  const information = document.createElement("h3");
  information.className = "contact-detail-information";
  information.textContent = "Contact Information";
  return information;
}

/** Erstellt E-Mail- und Telefoninformationen für einen Kontakt. */
function createContactData(contact) {
  const data = document.createElement("div");
  data.className = "contact-detail-data";
  data.innerHTML = `
    <div class="contact-detail-row">
      <strong>Email</strong>
      <a href="mailto:${escapeAttribute(contact.email)}">${escapeHtml(contact.email)}</a>
    </div>
    <div class="contact-detail-row">
      <strong>Phone</strong>
      <a href="tel:${escapeAttribute(contact.phone)}">${escapeHtml(contact.phone)}</a>
    </div>
  `;
  return data;
}

/** Entfernt die Detailansicht, wenn keine Kontakte vorhanden sind. */
function clearContactDetails() {
  const details = document.getElementById("contact-details-container");
  details.querySelectorAll(".contact-detail-content").forEach((element) => element.remove());
}

/** Maskiert Text für sichere HTML-Ausgabe. */
function escapeHtml(value = "") {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

/** Maskiert Werte für HTML-Attribute. */
function escapeAttribute(value = "") {
  return escapeHtml(value).replaceAll('"', "&quot;");
}

/** Löscht einen Kontakt und aktualisiert Liste und Detailansicht. */
async function deleteContact(id) {
  closeContactActions();
  try {
    await deleteData("contacts/" + id);
    if (getContactDialog("overlay-edit-contact").open) {
      closeEditContactDialog();
    }
    if (document.getElementById("contacts-list-contact")) {
      await renderContacts();
      return;
    }
    window.location.href = "contacts.html";
  } catch (error) {
    console.error("Kontakt konnte nicht gelöscht werden:", error);
  }
}

/** Erstellt einen Buchstaben-Abschnitt mit seinen Kontakten. */
function createContactGroup(letter, contacts) {
  const group = document.createElement("section");
  group.className = "contact-group";
  group.append(createTextElement("h2", letter), createTextElement("hr"), ...contacts.map(createContactCard));
  return group;
}

/** Zeigt die gruppierten Kontakte oder einen Hinweis, wenn keine da sind. */
function showContacts(container, contacts) {
  if (!contacts.length) {
    container.textContent = "Keine Kontakte vorhanden.";
    return;
  }
  const groups = [...groupByInitial(contacts)];
  container.replaceChildren(...groups.map(([letter, list]) => createContactGroup(letter, list)));
}

/** Zeigt eine Fehlermeldung statt der Kontaktliste. */
function showLoadError(container) {
  container.textContent = "Fehler beim Laden der Daten.";
}

/**
 * Liest die Formularwerte eines Dialogs aus.
 * @param {string} prefix - Präfix der Feld-IDs (z. B. "add" oder "edit").
 * @returns {{name: string, email: string, phone: string}}
 */
function getContactFormData(prefix) {
  return {
    name: getContactInput(prefix + "ContactName").value.trim(),
    email: getContactInput(prefix + "ContactEmail").value.trim(),
    phone: getContactInput(prefix + "ContactPhone").value.trim(),
  };
}

/** Gibt ein Kontaktformular als typisiertes HTML-Formularelement zurück. */
function getContactForm(id) {
  return /** @type {HTMLFormElement} */ (document.getElementById(id));
}

/** Gibt einen Kontaktdialog als typisiertes Dialogelement zurück. */
function getContactDialog(id) {
  return /** @type {HTMLDialogElement} */ (document.getElementById(id));
}

/** Gibt ein Kontakteingabefeld als typisiertes Eingabeelement zurück. */
function getContactInput(id) {
  return /** @type {HTMLInputElement} */ (document.getElementById(id));
}

/* ---------- Dialog "Add contact" ---------- */

/** Öffnet den Dialog "Add contact" mit leerem Formular. */
function openAddContactDialog() {
  getContactForm("addContactForm").reset();
  getContactDialog("overlay-add-contact").showModal();
}

/** Schließt den Dialog "Add contact". */
function closeAddContactDialog() {
  getContactDialog("overlay-add-contact").close();
}

/** Speichert den neuen Kontakt in Firebase und lädt die Liste neu. */
async function addContact(event) {
  event.preventDefault();
  try {
    await postData("contacts", getContactFormData("add"));
    closeAddContactDialog();
    await renderContacts();
  } catch (error) {
    console.error("Kontakt konnte nicht gespeichert werden:", error);
  }
}

/* ---------- Dialog "Edit contact" ---------- */

/**
 * Öffnet den Dialog "Edit contact" mit den Daten des Kontakts.
 * @param {string} id - ID des Kontakts aus Firebase.
 */
function openEditContactDialog(id) {
  closeContactActions();
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return;
  editingContactId = id;
  getContactInput("editContactName").value = contact.name ?? "";
  getContactInput("editContactEmail").value = contact.email ?? "";
  getContactInput("editContactPhone").value = contact.phone ?? "";
  const avatar = document.getElementById("editContactAvatar");
  avatar.textContent = getInitials(contact.name);
  avatar.style.backgroundColor = getFirebaseAvatarColor(contact.color);
  getContactDialog("overlay-edit-contact").showModal();
}

/** Schließt den Dialog "Edit contact". */
function closeEditContactDialog() {
  editingContactId = null;
  getContactDialog("overlay-edit-contact").close();
}

/** Speichert die Änderungen am Kontakt und lädt die Liste neu. */
async function editContact(event) {
  event.preventDefault();
  const contact = contactList.find((entry) => entry.id === editingContactId);
  if (!contact) return;
  const { id, ...oldData } = contact;
  try {
    await putData("contacts/" + id, { ...oldData, ...getContactFormData("edit") });
    closeEditContactDialog();
    await refreshContactView();
  } catch (error) {
    console.error("Kontakt konnte nicht geändert werden:", error);
  }
}
