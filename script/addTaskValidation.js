let allowedPastDate = "";

/**
 * Shows an error below a field and marks the input.
 * @param {string} id - Base ID of the field.
 * @param {string} message - Error text.
 */
function showFieldError(id, message) {
  let input = document.getElementById(id);
  if (input) input.classList.add("error");
  document.getElementById(id + "Error").textContent = message;
}

/**
 * Removes the error of a field.
 * @param {string} id - Base ID of the field.
 */
function clearFieldError(id) {
  let input = document.getElementById(id);
  if (input) input.classList.remove("error");
  document.getElementById(id + "Error").textContent = "";
}

/**
 * Shows an error and returns false, for short validation code.
 * @param {string} id - Base ID of the field.
 * @param {string} message - Error text.
 * @returns {boolean} Always false.
 */
function failField(id, message) {
  showFieldError(id, message);
  return false;
}

/**
 * Checks the title. Spaces only count as empty.
 * @returns {boolean} True if valid.
 */
function validateTitle() {
  let value = document.getElementById("taskTitle").value.trim();
  return value ? true : failField("taskTitle", "This field is required");
}

/**
 * Parses "dd/mm/yyyy" into a Date or returns null.
 * @param {string} text - Input text.
 * @returns {Date|null} The date or null.
 */
function parseDate(text) {
  let match = text.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) return null;
  let date = new Date(match[3], match[2] - 1, match[1]);
  let valid =
    date.getDate() === Number(match[1]) && date.getMonth() === match[2] - 1;
  return valid ? date : null;
}

/**
 * Checks the due date: required, valid and not in the past.
 * When editing, the unchanged old date is allowed (allowedPastDate).
 * @returns {boolean} True if valid.
 */
function validateDueDate() {
  let text = document.getElementById("taskDueDate").value;
  let date = parseDate(text);
  let today = new Date();
  today.setHours(0, 0, 0, 0);
  if (!text.trim()) return failField("taskDueDate", "This field is required");
  if (!date) return failField("taskDueDate", "Use the format dd/mm/yyyy");
  if (date < today && text.trim() !== allowedPastDate)
    return failField("taskDueDate", "Date must not be in the past");
  return true;
}

/**
 * Checks that a category is selected.
 * @returns {boolean} True if valid.
 */
function validateCategory() {
  if (selectedCategory) return true;
  return failField("taskCategory", "This field is required");
}

/**
 * Validates all required fields at once so every error is shown.
 * @returns {boolean} True if the whole form is valid.
 */
function validateTaskForm() {
  let results = [validateTitle(), validateDueDate(), validateCategory()];
  return results.every(Boolean);
}
