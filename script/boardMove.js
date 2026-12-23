let currentDraggedId = null;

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
 * Used by drag and drop and by the move menu. If saving fails, the task moves back.
 * @param {string} id - Firebase id of the task.
 * @param {string} status - Column id of the target column.
 */
async function moveTask(id, status) {
  let task = tasks[id];
  if (!task || task.status === status) return;
  let oldStatus = task.status;
  task.status = status;
  renderBoard();
  try {
    await putData(`tasks/${id}/status`, status);
  } catch (error) {
    task.status = oldStatus;
    renderBoard();
    showErrorToast("Task could not be moved", error);
  }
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
 * Closes the move menu of a card and puts the focus back on its button.
 * @param {string} id - Firebase id of the task.
 */
function closeMoveMenu(id) {
  let menu = document.getElementById("moveMenu-" + id);
  if (menu.hidden) return;
  let button = menu.closest(".task-card").querySelector(".move-button");
  menu.hidden = true;
  button.setAttribute("aria-expanded", "false");
  button.focus();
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
