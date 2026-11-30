/**
 * Returns the HTML for one task card.
 * @param {string} id - Firebase id of the task.
 * @param {Object} task - The task data.
 * @param {string} labelClass - CSS class for the category label.
 * @param {string} progressHtml - HTML of the subtask progress, or "".
 * @param {string} avatarsHtml - HTML of the assigned contacts.
 * @param {string} prioIcon - File name of the priority icon.
 * @returns {string} HTML of the card.
 */
function getTaskCardTemplate(
  id,
  task,
  labelClass,
  progressHtml,
  avatarsHtml,
  prioIcon,
) {
  return `
    <article class="task-card" draggable="true" tabindex="0" data-id="${id}">
    <span class="task-label ${labelClass}">${escapeHtml(task.category)}</span>
    <div class="task-card-text">
    <h3 class="task-card-title">${escapeHtml(task.title)}</h3>
    <p class="task-card-description">${escapeHtml(task.description)}</p>
    </div>
    ${progressHtml}
    <div class="task-card-footer">
    <div class="avatar-group">${avatarsHtml}</div>
    <img class="task-prio" src="../../assets/icons/${prioIcon}" alt="Priority ${escapeHtml(task.prio)}" />
    </div>
    </article>
    `;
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
  return `<span class="avatar" style="background-color: ${escapeHtml(color)}">${escapeHtml(initials)}</span>`;
}

/**
 * Returns the HTML shown in an empty column.
 * @param {string} columnName - Visible name of the column, e.g. "To do".
 * @returns {string} HTML of the empty message.
 */
function getEmptyColumnTemplate(columnName) {
  return `<div class="column-empty">No tasks ${columnName}</div>`;
}
