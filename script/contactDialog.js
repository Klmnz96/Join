/** Names of the avatar colors --avatar-1 to --avatar-15 from variables.css (for screen readers). */
const AVATAR_COLOR_NAMES = [
  "Orange", "Pink", "Violet", "Purple", "Sky blue",
  "Turquoise", "Salmon", "Apricot", "Magenta", "Gold",
  "Blue", "Lime", "Yellow", "Red", "Amber",
];

/** Phone number: digits, spaces, +, /, - and brackets, at least 6 characters. */
const phoneRegex = /^\+?[0-9][0-9 ()/-]{5,}$/;

/** Id of the contact that should be deleted after the confirmation. */
let contactToDeleteId = null;

/**
 * Reads the form values of a dialog. Spaces at the edges are removed,
 * the email is saved in lowercase.
 * @param {string} prefix - Prefix of the field ids ("add" or "edit").
 * @returns {{name: string, email: string, phone: string}} The values.
 */
function getContactFormData(prefix) {
  return {
    name: getContactInput(prefix + "ContactName").value.trim().replace(/\s+/g, " "),
    email: getContactInput(prefix + "ContactEmail").value.trim().toLowerCase(),
    phone: getContactInput(prefix + "ContactPhone").value.trim(),
  };
}

/**
 * Checks all fields of a contact form and shows every error at once.
 * @param {string} prefix - Prefix of the field ids ("add" or "edit").
 * @returns {boolean} True if all fields are valid.
 */
function isContactFormValid(prefix) {
  const values = getContactFormData(prefix);
  const results = [
    checkContactField(prefix + "ContactName", values.name, () => true, ""),
    checkContactField(prefix + "ContactEmail", values.email, isEmailValid, "Please enter a valid email"),
    checkContactField(prefix + "ContactPhone", values.phone, (value) => phoneRegex.test(value), "Please enter a valid phone number"),
  ];
  return results.every(Boolean);
}

/**
 * Checks one field: it must be filled and pass the given test.
 * @param {string} id - Id of the input.
 * @param {string} value - Trimmed value of the input.
 * @param {Function} isValid - Test for the format, returns true or false.
 * @param {string} formatText - Error text for a wrong format.
 * @returns {boolean} True if the field is valid.
 */
function checkContactField(id, value, isValid, formatText) {
  if (!value) return showContactError(id, "This field is required");
  if (!isValid(value)) return showContactError(id, formatText);
  clearContactError(id);
  return true;
}

/**
 * Marks a field as invalid and shows the error text below it.
 * @param {string} id - Id of the input.
 * @param {string} text - The error text.
 * @returns {boolean} Always false, for short validation code.
 */
function showContactError(id, text) {
  const input = getContactInput(id);
  input.closest("label").classList.add("contact-field-error");
  input.setAttribute("aria-invalid", "true");
  document.getElementById(id + "Error").textContent = text;
  return false;
}

/**
 * Removes the error of one field.
 * @param {string} id - Id of the input.
 */
function clearContactError(id) {
  const input = getContactInput(id);
  input.closest("label").classList.remove("contact-field-error");
  input.removeAttribute("aria-invalid");
  document.getElementById(id + "Error").textContent = "";
}

/**
 * Removes the errors of all fields of a dialog.
 * @param {string} prefix - Prefix of the field ids ("add" or "edit").
 */
function clearContactErrors(prefix) {
  ["Name", "Email", "Phone"].forEach((field) => clearContactError(prefix + "Contact" + field));
}

/**
 * Creates the color selection of a contact dialog once.
 * @param {string} prefix - Prefix of the ids ("add" or "edit").
 */
function renderAvatarColorOptions(prefix) {
  const container = document.getElementById(prefix + "ContactColors");
  if (container.children.length) return;
  const styles = getComputedStyle(document.documentElement);
  AVATAR_COLOR_NAMES.forEach((name, index) => {
    const color = styles.getPropertyValue("--avatar-" + (index + 1)).trim();
    container.append(createAvatarColorOption(name, color));
  });
}

/**
 * Creates one round color button (radio button) for the color selection.
 * @param {string} name - Name of the color, e.g. "Orange".
 * @param {string} color - Color value, e.g. "#ff7a00".
 * @returns {HTMLLabelElement} The color option.
 */
function createAvatarColorOption(name, color) {
  const option = document.createElement("label");
  option.className = "avatar-color-option";
  option.title = name;
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "color";
  input.value = color;
  input.setAttribute("aria-label", name);
  const swatch = document.createElement("span");
  swatch.style.backgroundColor = color;
  option.append(input, swatch);
  return option;
}

/**
 * Returns all color buttons of a contact dialog.
 * @param {string} prefix - Prefix of the ids ("add" or "edit").
 * @returns {NodeListOf<HTMLInputElement>} The radio inputs.
 */
function getAvatarColorInputs(prefix) {
  return document.querySelectorAll(`#${prefix}ContactColors input`);
}

/**
 * Selects a color. Without a matching color, none is selected.
 * @param {string} prefix - Prefix of the ids ("add" or "edit").
 * @param {string} color - Color value, e.g. "#ff7a00".
 */
function selectAvatarColor(prefix, color) {
  getAvatarColorInputs(prefix).forEach((input) => {
    input.checked = input.value.toLowerCase() === (color ?? "").toLowerCase();
  });
  updateContactAvatarColor(prefix);
}

/**
 * Selects a random color, so every new contact has a color.
 * @param {string} prefix - Prefix of the ids ("add" or "edit").
 */
function selectRandomAvatarColor(prefix) {
  const inputs = getAvatarColorInputs(prefix);
  selectAvatarColor(prefix, inputs[Math.floor(Math.random() * inputs.length)].value);
}

/**
 * Returns the selected avatar color.
 * @param {string} prefix - Prefix of the ids ("add" or "edit").
 * @returns {string} Color, e.g. "#ff7a00", or "".
 */
function getSelectedAvatarColor(prefix) {
  const selected = [...getAvatarColorInputs(prefix)].find((input) => input.checked);
  return selected?.value ?? "";
}

/**
 * Shows the selected color in the avatar of the dialog.
 * @param {string} prefix - Prefix of the ids ("add" or "edit").
 */
function updateContactAvatarColor(prefix) {
  const avatar = document.getElementById(prefix + "ContactAvatar");
  const color = getSelectedAvatarColor(prefix);
  avatar.style.backgroundColor = getAvatarColor(color);
  avatar.style.color = getTextColor(color);
}

/**
 * Returns a contact input by its id.
 * @param {string} id - Id of the input.
 * @returns {HTMLInputElement} The input.
 */
function getContactInput(id) {
  return document.getElementById(id);
}

/**
 * Enables or disables the submit button of a dialog while saving.
 * @param {string} prefix - Prefix of the ids ("add" or "edit").
 * @param {boolean} isDisabled - True while the request runs.
 */
function setContactSubmitDisabled(prefix, isDisabled) {
  document.getElementById(`btn-submit-${prefix}-contact`).disabled = isDisabled;
}

/**
 * Opens the dialog "Add contact" with an empty form and a random color.
 */
function openAddContactDialog() {
  document.getElementById("addContactForm").reset();
  clearContactErrors("add");
  renderAvatarColorOptions("add");
  selectRandomAvatarColor("add");
  document.getElementById("overlay-add-contact").showModal();
}

/**
 * Closes the dialog "Add contact".
 */
function closeAddContactDialog() {
  document.getElementById("overlay-add-contact").close();
}

/**
 * Saves the new contact in Firebase and reloads the list.
 * @param {SubmitEvent} event - The submit event of the form.
 */
async function addContact(event) {
  event.preventDefault();
  if (!isContactFormValid("add")) return;
  const contact = { ...getContactFormData("add"), color: getSelectedAvatarColor("add") };
  setContactSubmitDisabled("add", true);
  try {
    await postData("contacts", contact);
    closeAddContactDialog();
    await renderContacts();
    showToast("Contact successfully created");
  } catch (error) {
    showErrorToast("Contact could not be saved");
  }
  setContactSubmitDisabled("add", false);
}

/**
 * Opens the dialog "Edit contact" with the data of the contact.
 * @param {string} id - Firebase id of the contact.
 */
function openEditContactDialog(id) {
  closeContactActions();
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return;
  editingContactId = id;
  fillEditContactForm(contact);
  renderAvatarColorOptions("edit");
  selectAvatarColor("edit", contact.color);
  document.getElementById("overlay-edit-contact").showModal();
}

/**
 * Writes the data of the contact into the edit form.
 * @param {Object} contact - The contact.
 */
function fillEditContactForm(contact) {
  getContactInput("editContactName").value = contact.name ?? "";
  getContactInput("editContactEmail").value = contact.email ?? "";
  getContactInput("editContactPhone").value = contact.phone ?? "";
  document.getElementById("editContactAvatar").textContent = getInitials(contact.name);
  clearContactErrors("edit");
}

/**
 * Closes the dialog "Edit contact".
 */
function closeEditContactDialog() {
  editingContactId = null;
  document.getElementById("overlay-edit-contact").close();
}

/**
 * Saves the changes of the contact and reloads the view.
 * @param {SubmitEvent} event - The submit event of the form.
 */
async function editContact(event) {
  event.preventDefault();
  if (!isContactFormValid("edit")) return;
  const contact = contactList.find((entry) => entry.id === editingContactId);
  if (!contact) return;
  setContactSubmitDisabled("edit", true);
  try {
    await saveEditedContact(contact);
    closeEditContactDialog();
    await refreshContactView();
    showToast("Contact successfully saved");
  } catch (error) {
    showErrorToast("Contact could not be saved");
  }
  setContactSubmitDisabled("edit", false);
}

/**
 * Overwrites the contact with the new form values. Other data stays.
 * @param {Object} contact - The contact before the changes.
 */
async function saveEditedContact(contact) {
  const { id, ...oldData } = contact;
  const color = getSelectedAvatarColor("edit") || oldData.color;
  await putData("contacts/" + id, { ...oldData, ...getContactFormData("edit"), color });
}

/**
 * Opens the confirmation before a contact is deleted.
 * @param {string} id - Firebase id of the contact.
 */
function openDeleteContactConfirm(id) {
  closeContactActions();
  const contact = contactList.find((entry) => entry.id === id);
  if (!contact) return;
  contactToDeleteId = id;
  document.getElementById("deleteContactText").textContent =
    `"${contact.name}" will be deleted for the whole team.`;
  document.getElementById("deleteContactDialog").showModal();
}

/**
 * Closes the confirmation without deleting anything.
 */
function closeDeleteContactConfirm() {
  document.getElementById("deleteContactDialog").close();
}

/**
 * Deletes the contact the user confirmed.
 */
async function confirmDeleteContact() {
  closeDeleteContactConfirm();
  await deleteContact(contactToDeleteId);
}

/**
 * Deletes a contact, removes it from all tasks and updates the view.
 * @param {string} id - Firebase id of the contact.
 */
async function deleteContact(id) {
  try {
    await deleteData("contacts/" + id);
    await removeContactFromTasks(id);
    if (document.getElementById("overlay-edit-contact").open) closeEditContactDialog();
    if (!document.getElementById("contacts-list-contact")) {
      window.location.href = "contacts.html";
      return;
    }
    await renderContacts();
  } catch (error) {
    showErrorToast("Contact could not be deleted");
  }
}

/**
 * Removes a deleted contact from every task it was assigned to.
 * @param {string} id - Firebase id of the contact.
 */
async function removeContactFromTasks(id) {
  const allTasks = (await loadData("tasks")) ?? {};
  const requests = Object.entries(allTasks)
    .filter(([, task]) => task?.assignedTo?.[id])
    .map(([taskId]) => deleteData(`tasks/${taskId}/assignedTo/${id}`));
  await Promise.all(requests);
}
