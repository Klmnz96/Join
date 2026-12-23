const COLUMNS = ["toDo", "inProgress", "awaitFeedback", "done"];
const COLUMN_NAMES = {
  toDo: "To do",
  inProgress: "In progress",
  awaitFeedback: "Await feedback",
  done: "Done",
};
const PRIO_ICONS = {
  urgent: "prioUrgent.svg",
  medium: "prioMedium.svg",
  low: "prioLow.svg",
};

let tasks = {};
let contacts = {};
let searchTerm = "";

/**
 * Loads tasks and contacts from Firebase and renders the board.
 */
async function initBoard() {
  try {
    tasks = (await loadData("tasks")) || {};
    contacts = (await loadData("contacts")) || {};
  } catch (error) {
    showErrorToast("Board could not be loaded", error);
  }
  renderBoard();
}

/**
 * Renders all four columns and updates the search message.
 */
function renderBoard() {
  for (let status of COLUMNS) {
    renderColumn(status);
  }
  updateSearchMessage();
}

/**
 * Opens the Add Task pop-up and loads the shared form into it.
 * A new task gets the status of the column it was opened from.
 * @param {string} status - Column id, e.g. "inProgress".
 */
async function openAddTaskDialog(status) {
  await initAddTask("addTaskFormContainer", status, handleTaskCreated);
  document.getElementById("addTaskFormContainer").classList.remove("edit-mode");
  document.getElementById("addTaskDialog").showModal();
}

/**
 * Closes the Add Task pop-up.
 */
function closeAddTaskDialog() {
  document.getElementById("addTaskDialog").close();
}

/**
 * Runs after a task was saved: closes the pop-up and loads the board again,
 * so the new task is visible right away.
 */
async function handleTaskCreated() {
  closeAddTaskDialog();
  await initBoard();
}

/**
 * Renders all tasks with the given status into their column.
 * Shows a message if the column is empty.
 * @param {string} status - Column id, e.g. "toDo".
 */
function renderColumn(status) {
  let column = document.getElementById(status);
  let html = "";
  for (let [id, task] of Object.entries(tasks)) {
    if (task.status === status && matchesSearch(task))
      html += getTaskCardHtml(id, task);
  }
  column.innerHTML = html || getEmptyColumnTemplate(COLUMN_NAMES[status]);
}

/**
 * Collects all values a task card needs and returns its HTML.
 * @param {string} id - Firebase id of the task.
 * @param {Object} task - The task data.
 * @returns {string} HTML of the card.
 */
function getTaskCardHtml(id, task) {
  let view = {
    labelClass: getLabelClass(task.category),
    progressHtml: getSubtaskProgressHtml(task.subtasks),
    avatarsHtml: getAvatarsHtml(task.assignedTo),
    prioIcon: PRIO_ICONS[task.prio] || PRIO_ICONS.medium,
    moveOptionsHtml: getMoveOptionsHtml(id, task.status),
  };
  return getTaskCardTemplate(id, task, view);
}

/**
 * Returns the CSS class for the category label.
 * @param {string} category - "User Story" or "Technical Task".
 * @returns {string} CSS class name.
 */
function getLabelClass(category) {
  return category === "User Story"
    ? "task-label--user-story"
    : "task-label--technical";
}

/**
 * Returns the progress bar HTML, or "" if the task has no subtasks.
 * @param {Object} subtasks - Subtasks of the task, e.g. { subtask1: {...} }.
 * @returns {string} HTML of the progress bar or "".
 */
function getSubtaskProgressHtml(subtasks) {
  let list = Object.values(subtasks || {});
  if (list.length === 0) return "";
  let done = list.filter((subtask) => subtask.done).length;
  let percent = (done / list.length) * 100;
  return getProgressTemplate(done, list.length, percent);
}

/**
 * Returns the contact objects of all assigned contacts.
 * Ids of deleted contacts are skipped.
 * @param {Object} assignedTo - Contact ids, e.g. { "-P7JQ...": true }.
 * @returns {Object[]} List of contacts.
 */
function getAssignedContacts(assignedTo) {
  return Object.keys(assignedTo || {})
    .map((contactId) => contacts[contactId])
    .filter((contact) => contact);
}

/**
 * Returns the avatars of all assigned contacts for a task card.
 * @param {Object} assignedTo - Contact ids, e.g. { "-P7JQ...": true }.
 * @returns {string} HTML of all avatars.
 */
function getAvatarsHtml(assignedTo) {
  let html = "";
  for (let contact of getAssignedContacts(assignedTo)) {
    html += getAvatarTemplate(contact);
  }
  return html;
}

/**
 * Reads the search field and renders the board with the filter.
 */
function searchTasks() {
  let input = document.getElementById("searchInput");
  searchTerm = input.value.trim().toLowerCase();
  renderBoard();
}

/**
 * Checks if a task matches the current search term (title or description).
 * @param {Object} task - The task data.
 * @returns {boolean} True if the task should be shown.
 */
function matchesSearch(task) {
  if (!searchTerm) return true;
  let text = `${task.title} ${task.description || ""}`.toLowerCase();
  return text.includes(searchTerm);
}

/**
 * Shows "No results found" only when a search finds no task.
 */
function updateSearchMessage() {
  let hasResults = Object.values(tasks).some(matchesSearch);
  document.getElementById("searchEmptyMessage").hidden =
    hasResults || !searchTerm;
}
