/**
 * Opens the add task form in edit mode, filled with the data of a task.
 * @param {string} id - Firebase id of the task.
 */
async function openEditTask(id) {
  closeTaskDetail();
  await initAddTask("addTaskFormContainer", tasks[id].status);
  fillEditForm(tasks[id]);
  setEditMode(id);
  document.getElementById("addTaskDialog").showModal();
}

/**
 * Writes title, description and due date of the task into the form.
 * The old due date may stay, even if it is in the past.
 * @param {Object} task - The task data.
 */
function fillEditForm(task) {
  document.getElementById("taskTitle").value = task.title || "";
  document.getElementById("taskDescription").value = task.description || "";
  let dueDate = task.dueDate ? formatDate(task.dueDate) : "";
  document.getElementById("taskDueDate").value = dueDate;
  allowedPastDate = dueDate;
  fillEditSelections(task);
}

/**
 * Selects priority, category, contacts and subtasks of the task.
 * @param {Object} task - The task data.
 */
function fillEditSelections(task) {
  selectPrio(task.prio || "medium");
  if (task.category) selectCategory(task.category);
  selectedContacts = Object.keys(task.assignedTo || {});
  renderAssignedList();
  renderAssignedAvatars();
  addTaskSubtasks = Object.values(task.subtasks || {}).map((subtask) => ({
    title: subtask.title,
    done: Boolean(subtask.done),
  }));
  renderSubtasks();
}

/**
 * Switches the form footer to edit mode: no Clear, "Ok" saves the task.
 * @param {string} id - Firebase id of the task.
 */
function setEditMode(id) {
  let button = document.getElementById("createTaskButton");
  button.innerHTML = getEditOkButtonTemplate();
  button.onclick = () => saveEditedTask(id);
  document.getElementById("addTaskFormContainer").classList.add("edit-mode");
}

/**
 * Validates the form, overwrites the task and shows the updated detail.
 * @param {string} id - Firebase id of the task.
 */
async function saveEditedTask(id) {
  if (!validateTaskForm()) return;
  let button = document.getElementById("createTaskButton");
  button.disabled = true;
  try {
    await putData("tasks/" + id, collectTask());
  } catch (error) {
    showErrorToast("Task could not be saved", error);
    return;
  } finally {
    button.disabled = false;
  }
  closeAddTaskDialog();
  await initBoard();
  openTaskDetail(id);
}
