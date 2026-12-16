/**
 * Returns the HTML for one task card.
 * @param {string} id - Firebase id of the task.
 * @param {Object} task - The task data.
 * @param {Object} view - Prepared values: labelClass, progressHtml, avatarsHtml, prioIcon, moveOptionsHtml.
 * @returns {string} HTML of the card.
 */
function getTaskCardTemplate(id, task, view) {
  return `
    <article class="task-card" draggable="true" tabindex="0" data-id="${id}" onclick="openTaskDetail('${id}')" onkeydown="handleCardKeydown(event, '${id}')" ondragstart="startDragging(event, '${id}')" ondragend="endDragging(event)">
    <div class="task-card-head">
    <span class="task-label ${view.labelClass}">${escapeHtml(task.category)}</span>
    <button class="move-button" type="button" aria-label="Move task to another column" aria-expanded="false" aria-controls="moveMenu-${id}" onclick="toggleMoveMenu(event, '${id}')">
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M8 13V5.8L5.4 8.4 4 7l5-5 5 5-1.4 1.4L10 5.8V13H8Zm7 9-5-5 1.4-1.4 2.6 2.6V11h2v7.2l2.6-2.6L20 17l-5 5Z"/></svg>
    </button>
    </div>
    <div id="moveMenu-${id}" class="move-menu" hidden>
    <span class="move-menu-title">Move to</span>
    ${view.moveOptionsHtml}
    </div>
    <div class="task-card-text">
    <h3 class="task-card-title">${escapeHtml(task.title)}</h3>
    <p class="task-card-description">${escapeHtml(task.description)}</p>
    </div>
    ${view.progressHtml}
    <div class="task-card-footer">
    <div class="avatar-group">${view.avatarsHtml}</div>
    <img class="task-prio" src="../../assets/icons/${view.prioIcon}" alt="Priority ${escapeHtml(task.prio)}" />
    </div>
    </article>
    `;
}

/**
 * Returns one button of the move menu.
 * @param {string} id - Firebase id of the task.
 * @param {string} status - Column id of the target column.
 * @param {string} columnName - Visible name of the column, e.g. "In progress".
 * @returns {string} HTML of the menu button.
 */
function getMoveOptionTemplate(id, status, columnName) {
  return `<button class="move-menu-option" type="button" onclick="selectMoveTarget(event, '${id}', '${status}')">${columnName}</button>`;
}

/**
 * Returns the HTML for the subtask progress bar.
 * @param {number} done - Number of finished subtasks.
 * @param {number} total - Number of all subtasks.
 * @param {number} percent - Progress in percent.
 * @returns {string} HTML of the progress bar.
 */
function getProgressTemplate(done, total, percent) {
  return `
    <div class="task-progress">
    <div class="progress-bar">
    <div class="progress-fill" style="width: ${percent}%"></div>
    </div>
    <span class="progress-text">${done}/${total} Subtasks</span>
    </div>
    `;
}

/**
 * Returns the HTML for one contact avatar.
 * @param {string} initials - Initials of the contact, e.g. "AB".
 * @param {string} color - Background color, e.g. "#ff7a00".
 * @returns {string} HTML of the avatar.
 */
function getAvatarTemplate(initials, color) {
  return `<span class="avatar" style="background-color: ${escapeHtml(color)}; color: ${getTextColor(color)}">${escapeHtml(initials)}</span>`;
}

/**
 * Returns the HTML shown in an empty column.
 * @param {string} columnName - Visible name of the column, e.g. "To do".
 * @returns {string} HTML of the empty message.
 */
function getEmptyColumnTemplate(columnName) {
  return `<div class="column-empty">No tasks ${columnName}</div>`;
}

/**
 * Returns the HTML for the task detail overlay.
 * @param {string} id - Firebase id of the task.
 * @param {Object} task - The task data.
 * @param {Object} view - Prepared values: labelClass, dueDate, prioLabel, prioIcon, peopleHtml, subtasksHtml.
 * @returns {string} HTML of the overlay content.
 */
function getTaskDetailTemplate(id, task, view) {
  return `
    <div class="task-detail-head">
      <span class="task-label ${view.labelClass}">${escapeHtml(task.category)}</span>
      <button class="dialog-close" type="button" aria-label="Close task details" onclick="closeTaskDetail()">
        <img class="icon-adapt" src="../../assets/icons/close.svg" alt="" width="24" height="24" />
      </button>
    </div>
    <h2 id="taskDetailTitle" class="task-detail-title">${escapeHtml(task.title)}</h2>
    <p class="task-detail-description">${escapeHtml(task.description)}</p>
    <dl class="task-detail-info">
      <dt>Due date:</dt>
      <dd>${escapeHtml(view.dueDate)}</dd>
      <dt>Priority:</dt>
      <dd class="task-detail-prio">${view.prioLabel} <img src="../../assets/icons/${view.prioIcon}" alt="" /></dd>
    </dl>
    <div class="task-detail-section">
      <h3 class="task-detail-subtitle">Assigned To:</h3>
      <ul class="task-detail-people">${view.peopleHtml}</ul>
    </div>
    <div class="task-detail-section">
      <h3 class="task-detail-subtitle">Subtasks</h3>
      <ul class="task-detail-subtasks">${view.subtasksHtml}</ul>
    </div>
    <div class="task-detail-actions">
      <button class="text-button" type="button" aria-label="Delete task" onclick="openDeleteConfirm('${id}')">
        <img class="icon-adapt" src="../../assets/icons/delete.svg" alt="" width="24" height="24" />Delete
      </button>
      <span class="task-detail-divider"></span>
      <button class="text-button" type="button" aria-label="Edit task" onclick="openEditTask('${id}')">
        <img class="icon-adapt" src="../../assets/icons/edit.svg" alt="" width="24" height="24" />Edit
      </button>
    </div>
  `;
}

/**
 * Returns the HTML for one assigned person in the detail overlay.
 * @param {string} initials - Initials of the contact, e.g. "AB".
 * @param {Object} contact - The contact data (name, color).
 * @returns {string} HTML of the list item.
 */
function getDetailPersonTemplate(initials, contact) {
  return `
    <li>
      <span class="avatar avatar--large" style="background-color: ${escapeHtml(contact.color)}; color: ${getTextColor(contact.color)}">${escapeHtml(initials)}</span>${escapeHtml(contact.name)}
    </li>
  `;
}

/**
 * Returns the HTML for one subtask with checkbox in the detail overlay.
 * @param {string} taskId - Firebase id of the task.
 * @param {string} subtaskId - Id of the subtask.
 * @param {string} title - Title of the subtask.
 * @param {string} checked - "checked" if the subtask is done, otherwise "".
 * @returns {string} HTML of the list item.
 */
function getDetailSubtaskTemplate(taskId, subtaskId, title, checked) {
  return `
    <li>
      <label class="subtask-check">
        <input type="checkbox" ${checked} onchange="toggleSubtask('${taskId}', '${subtaskId}')" />
        <span>${escapeHtml(title)}</span>
      </label>
    </li>
  `;
}

/**
 * Returns a list item with a short message, e.g. "No subtasks".
 * @param {string} text - The message.
 * @returns {string} HTML of the list item.
 */
function getDetailEmptyTemplate(text) {
  return `<li>${text}</li>`;
}

/**
 * Returns the content of the save button in edit mode.
 * @returns {string} HTML of the button text and icon.
 */
function getEditOkButtonTemplate() {
  return `Ok <img src="../../assets/icons/checkWhite.svg" alt="" width="24" height="24" />`;
}
