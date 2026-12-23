const PRIO_LABELS = {
  urgent: "Urgent",
  medium: "Medium",
  low: "Low",
};

let taskToDeleteId = null;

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
 * Escape closes the move menu of the card.
 * @param {KeyboardEvent} event - The keydown event.
 * @param {string} id - Firebase id of the task.
 */
function handleCardKeydown(event, id) {
  if (event.key === "Escape") closeMoveMenu(id);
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
    dueDate: task.dueDate ? formatDate(task.dueDate) : "No due date",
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
    html += getDetailPersonTemplate(contact);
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
 * If saving fails, the checkbox goes back to its old state.
 * @param {string} taskId - Firebase id of the task.
 * @param {string} subtaskId - Id of the subtask.
 */
async function toggleSubtask(taskId, subtaskId) {
  let subtask = tasks[taskId].subtasks[subtaskId];
  subtask.done = !subtask.done;
  try {
    await putData(`tasks/${taskId}/subtasks/${subtaskId}/done`, subtask.done);
  } catch (error) {
    subtask.done = !subtask.done;
    document.getElementById("taskDialog").innerHTML = getTaskDetailHtml(taskId, tasks[taskId]);
    showErrorToast("Subtask could not be saved", error);
  }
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
  try {
    await deleteData("tasks/" + id);
  } catch (error) {
    showErrorToast("Task could not be deleted", error);
    return;
  }
  delete tasks[id];
  closeTaskDetail();
  renderBoard();
}
