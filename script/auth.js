/* Shared functions for the log in and the sign up page. */

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const connectionErrorText = "Something went wrong. Please check your internet connection and try again.";

/**
 * Checks that the email has a valid format.
 * @param {string} email - The entered email.
 * @returns {boolean} True if the format is valid.
 */
function isEmailValid(email) {
  return emailRegex.test(email);
}

/**
 * Loads the user with the given email from the database.
 * @param {string} email - The email in lowercase.
 * @returns {Promise<Object|null>} The user, or null if no user has this email.
 */
async function findUserByEmail(email) {
  let users = await loadData("users");
  if (!users) return null;
  return Object.values(users).find((user) => user && user.email === email) || null;
}

/**
 * Shows or hides the password in the given input field.
 * @param {string} inputId - The id of the password input.
 * @param {HTMLButtonElement} toggleButton - The eye button that was clicked.
 */
function togglePasswordVisibility(inputId, toggleButton) {
  let input = document.getElementById(inputId);
  let isHidden = input.type === "password";
  input.type = isHidden ? "text" : "password";
  toggleButton.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
}

/**
 * Marks an input as invalid and shows the error text below it.
 * @param {string} inputId - The id of the input.
 * @param {string} text - The error text.
 */
function showInputError(inputId, text) {
  let input = document.getElementById(inputId);
  input.classList.add("input_error");
  input.setAttribute("aria-invalid", "true");
  document.getElementById(inputId + "ErrorText").textContent = text;
}

/**
 * Removes the error mark and the error text of one input.
 * @param {string} inputId - The id of the input.
 */
function resetInputError(inputId) {
  let input = document.getElementById(inputId);
  input.classList.remove("input_error");
  input.removeAttribute("aria-invalid");
  document.getElementById(inputId + "ErrorText").textContent = "";
}

/**
 * Removes the error marks and texts of all given inputs.
 * @param {string[]} inputIds - The ids of the inputs.
 */
function resetInputErrors(inputIds) {
  for (let inputId of inputIds) resetInputError(inputId);
}

/**
 * Disables or enables the given buttons, e.g. while a request is running.
 * @param {string[]} selectors - CSS selectors of the buttons.
 * @param {boolean} isDisabled - True to disable the buttons.
 */
function setButtonsDisabled(selectors, isDisabled) {
  for (let selector of selectors) {
    document.querySelector(selector).disabled = isDisabled;
  }
}

/**
 * Calls the given function when Enter is pressed in an input.
 * @param {KeyboardEvent} event - The keydown event.
 * @param {function} action - The function to call.
 */
function runOnEnter(event, action) {
  if (event.key !== "Enter") return;
  event.preventDefault();
  action();
}
