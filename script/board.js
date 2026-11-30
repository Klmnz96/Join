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

/**
 * Loads tasks and contacts from Firebase and renders the board.
 */
async function initBoard() {
  tasks = (await loadData("tasks")) || {};
  contacts = (await loadData("contacts")) || {};
  renderBoard();
}

/**
 * Renders all four columns of the board.
 */
function renderBoard() {
  for (let status of COLUMNS) {
    renderColumn(status);
  }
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
    if (task.status === status) html += getTaskCardHtml(id, task);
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
  let labelClass = getLabelClass(task.category);
  let progressHtml = getSubtaskProgressHtml(task.subtasks);
  let avatarsHtml = getAvatarsHtml(task.assignedTo);
  let prioIcon = PRIO_ICONS[task.prio] || PRIO_ICONS.medium;
  return getTaskCardTemplate(
    id,
    task,
    labelClass,
    progressHtml,
    avatarsHtml,
    prioIcon,
  );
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
 * Returns the avatars of all assigned contacts.
 * @param {Object} assignedTo - Contact ids, e.g. { "-P7JQ...": true }.
 * @returns {string} HTML of all avatars.
 */
function getAvatarsHtml(assignedTo) {
  let html = "";
  for (let contactId of Object.keys(assignedTo || {})) {
    let contact = contacts[contactId];
    if (contact)
      html += getAvatarTemplate(getInitials(contact.name), contact.color);
  }
  return html;
}

/**
 * Returns the initials of a name, e.g. "Anna Becker" -> "AB".
 * @param {string} name - Full name of the contact.
 * @returns {string} One or two capital letters.
 */
function getInitials(name) {
  let parts = name.trim().split(" ");
  let first = parts[0][0];
  let last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}
