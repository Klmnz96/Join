let selectedPrio = "medium";
let selectedCategory = "";
let selectedContacts = [];
let selectedStatus = "toDo";
let addTaskContacts = [];
let onTaskCreated = null;

/**
 * Starts the Add Task page: first the layout, then the form.
 */
async function initAddTaskPage() {
  await initLayout();
  await initAddTask("addTaskPage");
}

/**
 * Loads the form template into a container and prepares it.
 * Also used by the board dialog.
 * @param {string} containerId - ID of the element that receives the form.
 * @param {string} status - Column status for the new task, e.g. "inProgress".
 * @param {Function|null} onDone - Called after saving (board dialog). Without it, the page goes to the board.
 */
async function initAddTask(containerId, status = "toDo", onDone = null) {
  selectedStatus = status;
  onTaskCreated = onDone;
  let response = await fetch("../templates/addTaskForm.html");
  document.getElementById(containerId).innerHTML = await response.text();
  resetState();
  addTaskContacts = await loadContacts();
  renderAssignedList();
  document.addEventListener("click", closeDropdownsOnOutsideClick);
}

/**
 * Resets all stored selections to their defaults.
 */
function resetState() {
  selectedPrio = "medium";
  selectedCategory = "";
  selectedContacts = [];
  addTaskSubtasks = [];
  editingSubtask = -1;
  allowedPastDate = "";
}

/**
 * Loads all contacts from the database.
 * @returns {Promise<Array>} List of contacts with their ID.
 */
async function loadContacts() {
  let data = await loadData("contacts");
  if (!data) return [];
  return Object.entries(data)
    .filter(([, contact]) => contact)
    .map(([id, contact]) => ({ ...contact, id: id }));
}

/**
 * Saves a task in the database.
 * @param {Object} task - The task to save.
 */
async function saveTask(task) {
  await postData("tasks", task);
}

/**
 * Selects a priority and marks its button.
 * @param {string} prio - "urgent", "medium" or "low".
 */
function selectPrio(prio) {
  selectedPrio = prio;
  document.querySelectorAll(".prio-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.prio === prio);
  });
}

/**
 * Opens or closes the category dropdown.
 */
function toggleCategoryDropdown() {
  let list = document.getElementById("categoryList");
  list.hidden = !list.hidden;
}

/**
 * Sets the category and closes the dropdown.
 * @param {string} category - Category name.
 */
function selectCategory(category) {
  selectedCategory = category;
  document.getElementById("categoryLabel").textContent = category;
  document.getElementById("categoryList").hidden = true;
  clearFieldError("taskCategory");
}

/**
 * Opens or closes the assigned-to dropdown.
 */
function toggleAssignedDropdown() {
  let list = document.getElementById("assignedList");
  list.hidden = !list.hidden;
}

/**
 * Renders the contact list inside the assigned-to dropdown.
 */
function renderAssignedList() {
  let list = document.getElementById("assignedList");
  let html = addTaskContacts.map(getContactItemHtml).join("");
  list.innerHTML = html || `<li class="dropdown-empty">No contacts yet</li>`;
}

/**
 * Builds the HTML for one contact entry.
 * @param {Object} contact - The contact.
 * @returns {string} HTML string.
 */
function getContactItemHtml(contact) {
  let selected = selectedContacts.includes(contact.id) ? "selected" : "";
  return `
    <li class="dropdown-item ${selected}" onclick="toggleContact('${contact.id}')">
      <span class="avatar" style="background-color: ${contact.color}">${getInitials(contact.name)}</span>
      ${escapeHtml(contact.name)}
    </li>`;
}

/**
 * Adds or removes a contact from the selection.
 * @param {string} id - Contact ID.
 */
function toggleContact(id) {
  let index = selectedContacts.indexOf(id);
  if (index === -1) selectedContacts.push(id);
  else selectedContacts.splice(index, 1);
  renderAssignedList();
  renderAssignedAvatars();
}

/**
 * Shows avatars of all selected contacts below the dropdown.
 */
function renderAssignedAvatars() {
  let box = document.getElementById("assignedAvatars");
  let chosen = addTaskContacts.filter((c) => selectedContacts.includes(c.id));
  box.innerHTML = chosen
    .map(
      (c) =>
        `<span class="avatar" style="background-color: ${c.color}">${getInitials(c.name)}</span>`,
    )
    .join("");
}

/**
 * Closes both dropdowns when the user clicks outside of them.
 * @param {MouseEvent} event - The click event.
 */
function closeDropdownsOnOutsideClick(event) {
  if (event.target.closest(".dropdown")) return;
  document
    .querySelectorAll(".dropdown-list")
    .forEach((list) => (list.hidden = true));
}

/**
 * Converts "dd/mm/yyyy" to "yyyy-mm-dd" for the database.
 * @param {string} text - Date as typed by the user (already validated).
 * @returns {string} ISO date.
 */
function toIsoDate(text) {
  let [day, month, year] = text.trim().split("/");
  return `${year}-${month}-${day}`;
}

/**
 * Converts the selected contact IDs to { "contactId": true }.
 * @returns {Object} Assigned contacts.
 */
function getAssignedObject() {
  let result = {};
  selectedContacts.forEach((id) => (result[id] = true));
  return result;
}

/**
 * Collects all form values in one task object.
 * @returns {Object} The task.
 */
function collectTask() {
  return {
    title: document.getElementById("taskTitle").value.trim(),
    description: document.getElementById("taskDescription").value.trim(),
    dueDate: toIsoDate(document.getElementById("taskDueDate").value),
    prio: selectedPrio,
    category: selectedCategory,
    assignedTo: getAssignedObject(),
    subtasks: getSubtasksObject(),
    status: selectedStatus,
  };
}

/**
 * Validates and saves the task. The button is disabled while saving.
 */
async function createTask() {
  if (!validateTaskForm()) return;
  let button = document.getElementById("createTaskButton");
  button.disabled = true;
  await saveTask(collectTask());
  showToast("Task added to board");
  clearTaskForm();
  button.disabled = false;
  finishCreateTask();
}

/**
 * Board dialog: calls the callback. Page: goes to the board.
 */
function finishCreateTask() {
  if (onTaskCreated) return onTaskCreated();
  setTimeout(() => (window.location.href = "board.html"), 1200);
}

/**
 * Resets the form and all stored selections.
 */
function clearTaskForm() {
  resetState();
  ["taskTitle", "taskDescription", "taskDueDate", "subtaskInput"].forEach(
    (id) => {
      document.getElementById(id).value = "";
    },
  );
  ["taskTitle", "taskDueDate", "taskCategory"].forEach(clearFieldError);
  document.getElementById("categoryLabel").textContent = "Select task category";
  selectPrio("medium");
  renderSubtasks();
  renderAssignedList();
  renderAssignedAvatars();
}

/**
 * Shows a short message at the bottom of the screen.
 * @param {string} text - Message text.
 */
function showToast(text) {
  let toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = text;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2000);
}
