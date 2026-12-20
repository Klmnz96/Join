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
    const data = await loadData("contacts");
    const contacts = sortContactsByName(toContactArray(data));
    contactList = contacts;
    showContacts(container, contacts);
    if (contacts.length) {
      const nextSelectedId = contacts.some((contact) => contact.id === selectedContactId)
        ? selectedContactId
        : contacts[0].id;
      showContactDetails(nextSelectedId);
    } else {
      selectedContactId = null;
      clearContactDetails();
    }
  } catch (error) {
    console.error("Kontakte konnten nicht geladen werden:", error);
    showLoadError(container);
  }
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
  card.onclick = () => showContactDetails(contact.id);
  card.append(createAvatar(contact), info);
  return card;
}

/** Zeigt die Detailansicht für einen ausgewählten Kontakt. */
function showContactDetails(id) {
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return;
  selectedContactId = id;

  document.querySelectorAll(".contact-card").forEach((card) => {
    card.classList.toggle("contact-card-active", card.dataset.id === id);
  });

  const details = document.getElementById("contact-details-container");
  const header = details.querySelector(".contact-details-header");
  details.querySelectorAll(".contact-detail-content").forEach((element) => element.remove());

  const content = document.createElement("div");
  content.className = "contact-detail-content";

  const profile = document.createElement("div");
  profile.className = "contact-detail-profile";

  const avatar = createAvatar(contact);
  avatar.className = "contact-detail-avatar";

  const nameBlock = document.createElement("div");
  nameBlock.className = "contact-detail-name-block";
  nameBlock.append(createTextElement("h2", contact.name));

  const actions = document.createElement("div");
  actions.className = "contact-detail-actions";

  actions.innerHTML = `
    <button type="button" class="contact-detail-action" onclick="openEditContactDialog('${id}')">
      <img src="../../assets/icons/edit.svg" alt="" />
      <span>Edit</span>
    </button>
    <button type="button" class="contact-detail-action" onclick="deleteContact('${id}')">
      <img src="../../assets/icons/delete.svg" alt="" />
      <span>Delete</span>
    </button>
  `;

  nameBlock.append(actions);
  profile.append(avatar, nameBlock);

  const information = document.createElement("h3");
  information.className = "contact-detail-information";
  information.textContent = "Contact Information";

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

  content.append(profile, information, data);
  header.after(content);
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
  try {
    await deleteData("contacts/" + id);
    if (document.getElementById("overlay-edit-contact").open) {
      closeEditContactDialog();
    }
    await renderContacts();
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
 * @param {string} prefix - "add" oder "edit", passend zu den Input-IDs.
 */
function getContactFormData(prefix) {
  return {
    name: document.getElementById(prefix + "ContactName").value.trim(),
    email: document.getElementById(prefix + "ContactEmail").value.trim(),
    phone: document.getElementById(prefix + "ContactPhone").value.trim(),
  };
}

/* ---------- Dialog "Add contact" ---------- */

/** Öffnet den Dialog "Add contact" mit leerem Formular. */
function openAddContactDialog() {
  document.getElementById("addContactForm").reset();
  document.getElementById("overlay-add-contact").showModal();
}

/** Schließt den Dialog "Add contact". */
function closeAddContactDialog() {
  document.getElementById("overlay-add-contact").close();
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
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return;
  editingContactId = id;
  document.getElementById("editContactName").value = contact.name ?? "";
  document.getElementById("editContactEmail").value = contact.email ?? "";
  document.getElementById("editContactPhone").value = contact.phone ?? "";
  const avatar = document.getElementById("editContactAvatar");
  avatar.textContent = getInitials(contact.name);
  avatar.style.backgroundColor = getFirebaseAvatarColor(contact.color);
  document.getElementById("overlay-edit-contact").showModal();
}

/** Schließt den Dialog "Edit contact". */
function closeEditContactDialog() {
  editingContactId = null;
  document.getElementById("overlay-edit-contact").close();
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
    await renderContacts();
  } catch (error) {
    console.error("Kontakt konnte nicht geändert werden:", error);
  }
}
