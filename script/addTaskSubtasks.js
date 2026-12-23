let addTaskSubtasks = [];
let editingSubtask = -1;

/**
 * Adds a subtask when Enter is pressed. No main task is created.
 * @param {KeyboardEvent} event - The key event.
 */
function handleSubtaskKey(event) {
  if (event.key !== "Enter") return;
  event.preventDefault();
  addSubtask();
}

/**
 * Adds the text of the subtask input to the list.
 */
function addSubtask() {
  let input = document.getElementById("subtaskInput");
  let title = input.value.trim();
  if (!title) return;
  addTaskSubtasks.push({ title: title, done: false });
  input.value = "";
  renderSubtasks();
}

/**
 * Clears the subtask input without adding anything.
 */
function clearSubtaskInput() {
  document.getElementById("subtaskInput").value = "";
}

/**
 * Converts the subtask list to { "subtask1": { title, done } }.
 * @returns {Object} Subtasks for the database.
 */
function getSubtasksObject() {
  let result = {};
  addTaskSubtasks.forEach((subtask, index) => {
    result["subtask" + (index + 1)] = {
      title: subtask.title,
      done: subtask.done,
    };
  });
  return result;
}

/**
 * Renders the subtask list.
 */
function renderSubtasks() {
  let list = document.getElementById("subtaskList");
  list.innerHTML = addTaskSubtasks.map(getSubtaskHtml).join("");
}

/**
 * Builds the HTML for one subtask (normal or edit mode).
 * @param {Object} subtask - The subtask.
 * @param {number} index - Position in the list.
 * @returns {string} HTML string.
 */
function getSubtaskHtml(subtask, index) {
  if (index === editingSubtask) return getSubtaskEditHtml(subtask, index);
  return `
    <li class="subtask-item">
      <span>&bull; ${escapeHtml(subtask.title)}</span>
      <span class="subtask-actions">
        <button type="button" aria-label="Edit subtask" onclick="editSubtask(${index})">&#9998;</button>
        <button type="button" aria-label="Delete subtask" onclick="deleteSubtask(${index})">&times;</button>
      </span>
    </li>`;
}

/**
 * Builds the HTML for a subtask in edit mode.
 * @param {Object} subtask - The subtask.
 * @param {number} index - Position in the list.
 * @returns {string} HTML string.
 */
function getSubtaskEditHtml(subtask, index) {
  return `
    <li class="subtask-item">
      <input id="subtaskEditInput" class="subtask-edit-input" type="text"
             value="${escapeHtml(subtask.title)}" onkeydown="handleSubtaskEditKey(event, ${index})">
      <span class="subtask-actions" style="display:flex">
        <button type="button" aria-label="Delete subtask" onclick="deleteSubtask(${index})">&times;</button>
        <button type="button" aria-label="Save subtask" onclick="saveSubtaskEdit(${index})">&#10003;</button>
      </span>
    </li>`;
}

/**
 * Switches a subtask to edit mode.
 * @param {number} index - Position in the list.
 */
function editSubtask(index) {
  editingSubtask = index;
  renderSubtasks();
  document.getElementById("subtaskEditInput").focus();
}

/**
 * Saves with Enter, cancels with Escape while editing a subtask.
 * @param {KeyboardEvent} event - The key event.
 * @param {number} index - Position in the list.
 */
function handleSubtaskEditKey(event, index) {
  if (event.key === "Enter") {
    event.preventDefault();
    saveSubtaskEdit(index);
  }
  if (event.key === "Escape") {
    event.preventDefault(); // Otherwise Escape also closes the board dialog
    editingSubtask = -1;
    renderSubtasks();
  }
}

/**
 * Saves the edited title. An empty title keeps the old one.
 * @param {number} index - Position in the list.
 */
function saveSubtaskEdit(index) {
  let title = document.getElementById("subtaskEditInput").value.trim();
  if (title) addTaskSubtasks[index].title = title;
  editingSubtask = -1;
  renderSubtasks();
}

/**
 * Deletes a subtask.
 * @param {number} index - Position in the list.
 */
function deleteSubtask(index) {
  addTaskSubtasks.splice(index, 1);
  editingSubtask = -1;
  renderSubtasks();
}
