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
const PRIO_LABELS = {
  urgent: "Urgent",
  medium: "Medium",
  low: "Low",
};

let tasks = {};
let contacts = {};
let currentDraggedId = null;
let searchTerm = "";
let taskToDeleteId = null;

/**
 * Loads tasks and contacts from Firebase and renders the board.
 */
async function initBoard() {
  tasks = (await loadData("tasks")) || {};
  contacts = (await loadData("contacts")) || {};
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
    html += getAvatarTemplate(getInitials(contact.name), contact.color);
  }
  return html;
}

/**
 * Opens the detail overlay for a task.
 * @param {string} id - Firebase id of the task.
 */
function openTaskDetail(id) {
  let dialog = document.getElementById("taskDialog");
  dialog.innerHTML = getTaskDetailHtml(id, tasks[id]);
  dialog.showModal();
}

/**
 * Closes the task detail overlay.
 */
function closeTaskDetail() {
  document.getElementById("taskDialog").close();
}

/**
 * Opens the task detail when Enter is pressed on a focused card.
 * @param {KeyboardEvent} event - The keydown event.
 * @param {string} id - Firebase id of the task.
 */
function handleCardKeydown(event, id) {
  if (event.target !== event.currentTarget) return;
  if (event.key === "Enter") {
    event.preventDefault();
    openTaskDetail(id);
  }
}

/**
 * Collects all values the detail overlay needs and returns its HTML.
 * @param {string} id - Firebase id of the task.
 * @param {Object} task - The task data.
 * @returns {string} HTML of the overlay content.
 */
function getTaskDetailHtml(id, task) {
  let view = {
    labelClass: getLabelClass(task.category),
    dueDate: formatDate(task.dueDate),
    prioLabel: PRIO_LABELS[task.prio] || PRIO_LABELS.medium,
    prioIcon: PRIO_ICONS[task.prio] || PRIO_ICONS.medium,
    peopleHtml: getDetailPeopleHtml(task.assignedTo),
    subtasksHtml: getDetailSubtasksHtml(id, task.subtasks),
  };
  return getTaskDetailTemplate(id, task, view);
}

/**
 * Turns "2026-12-10" into "10/12/2026".
 * @param {string} dateString - Date in the format YYYY-MM-DD.
 * @returns {string} Date in the format DD/MM/YYYY.
 */
function formatDate(dateString) {
  let [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
}

/**
 * Returns the list of assigned people for the detail overlay.
 * @param {Object} assignedTo - Contact ids, e.g. { "-P7JQ...": true }.
 * @returns {string} HTML of all people.
 */
function getDetailPeopleHtml(assignedTo) {
  let html = "";
  for (let contact of getAssignedContacts(assignedTo)) {
    html += getDetailPersonTemplate(getInitials(contact.name), contact);
  }
  return html || getDetailEmptyTemplate("No one assigned");
}

/**
 * Returns the list of subtasks with checkboxes for the detail overlay.
 * @param {string} taskId - Firebase id of the task.
 * @param {Object} subtasks - Subtasks of the task.
 * @returns {string} HTML of all subtasks.
 */
function getDetailSubtasksHtml(taskId, subtasks) {
  let html = "";
  for (let [subtaskId, subtask] of Object.entries(subtasks || {})) {
    let checked = subtask.done ? "checked" : "";
    html += getDetailSubtaskTemplate(taskId, subtaskId, subtask.title, checked);
  }
  return html || getDetailEmptyTemplate("No subtasks");
}

/**
 * Checks or unchecks a subtask, saves it in Firebase and updates the board.
 * @param {string} taskId - Firebase id of the task.
 * @param {string} subtaskId - Id of the subtask.
 */
async function toggleSubtask(taskId, subtaskId) {
  let subtask = tasks[taskId].subtasks[subtaskId];
  subtask.done = !subtask.done;
  await putData(`tasks/${taskId}/subtasks/${subtaskId}/done`, subtask.done);
  renderBoard();
}

/**
 * Opens the confirmation pop-up before a task is deleted.
 * @param {string} id - Firebase id of the task.
 */
function openDeleteConfirm(id) {
  taskToDeleteId = id;
  document.getElementById("confirmText").textContent =
    `"${tasks[id].title}" will be deleted for the whole team.`;
  document.getElementById("confirmDialog").showModal();
}

/**
 * Closes the confirmation pop-up without deleting anything.
 */
function closeDeleteConfirm() {
  document.getElementById("confirmDialog").close();
}

/**
 * Deletes the task the user confirmed in the pop-up.
 */
async function confirmDelete() {
  closeDeleteConfirm();
  await deleteTask(taskToDeleteId);
}

/**
 * Deletes a task in Firebase, closes the overlay and updates the board.
 * @param {string} id - Firebase id of the task.
 */
async function deleteTask(id) {
  await deleteData("tasks/" + id);
  delete tasks[id];
  closeTaskDetail();
  renderBoard();
}

/**
 * Remembers which task is dragged and marks the card.
 * @param {DragEvent} event - The dragstart event.
 * @param {string} id - Firebase id of the task.
 */
function startDragging(event, id) {
  currentDraggedId = id;
  event.target.classList.add("dragging");
}

/**
 * Removes the drag style from the card when dragging ends.
 * @param {DragEvent} event - The dragend event.
 */
function endDragging(event) {
  event.target.classList.remove("dragging");
}

/**
 * Allows dropping into a column and highlights it.
 * @param {DragEvent} event - The dragover event.
 * @param {string} status - Column id, e.g. "toDo".
 */
function allowDrop(event, status) {
  event.preventDefault();
  setHighlight(status, true);
}

/**
 * Removes the highlight when the card really leaves the column.
 * @param {DragEvent} event - The dragleave event.
 * @param {string} status - Column id, e.g. "toDo".
 */
function handleDragLeave(event, status) {
  if (event.currentTarget.contains(event.relatedTarget)) return;
  setHighlight(status, false);
}

/**
 * Turns the drop highlight of a column on or off.
 * @param {string} status - Column id, e.g. "toDo".
 * @param {boolean} isActive - True to show the highlight.
 */
function setHighlight(status, isActive) {
  document.getElementById(status).classList.toggle("drag-over", isActive);
}

/**
 * Moves the dragged task into the column it was dropped on.
 * @param {string} status - Column id of the target column.
 */
async function moveTo(status) {
  setHighlight(status, false);
  await moveTask(currentDraggedId, status);
}

/**
 * Gives a task a new status, updates the board and saves it in Firebase.
 * Used by drag and drop and by the move menu.
 * @param {string} id - Firebase id of the task.
 * @param {string} status - Column id of the target column.
 */
async function moveTask(id, status) {
  let task = tasks[id];
  if (!task || task.status === status) return;
  task.status = status;
  renderBoard();
  await putData(`tasks/${id}/status`, status);
}

/**
 * Returns one menu button for every column except the current one.
 * @param {string} id - Firebase id of the task.
 * @param {string} currentStatus - Column the task is in now.
 * @returns {string} HTML of the menu buttons.
 */
function getMoveOptionsHtml(id, currentStatus) {
  let html = "";
  for (let status of COLUMNS) {
    if (status !== currentStatus) {
      html += getMoveOptionTemplate(id, status, COLUMN_NAMES[status]);
    }
  }
  return html;
}

/**
 * Opens or closes the move menu of a card without opening the task detail.
 * @param {MouseEvent} event - The click event on the move button.
 * @param {string} id - Firebase id of the task.
 */
function toggleMoveMenu(event, id) {
  event.stopPropagation();
  let menu = document.getElementById("moveMenu-" + id);
  menu.hidden = !menu.hidden;
  event.currentTarget.setAttribute("aria-expanded", !menu.hidden);
}

/**
 * Moves a task to the column chosen in the move menu.
 * @param {MouseEvent} event - The click event on the menu button.
 * @param {string} id - Firebase id of the task.
 * @param {string} status - Column id of the target column.
 */
function selectMoveTarget(event, id, status) {
  event.stopPropagation();
  moveTask(id, status);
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
