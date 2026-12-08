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
 * @param {string} inputId - "email" or "password".
 * @param {string} text - The error text.
 */
function showLogInError(inputId, text) {
  document.getElementById(inputId).classList.add("input_error");
  document.getElementById(inputId + "ErrorText").textContent = text;
}

/**
 * Removes the error marks
 */
function resetLogInErrors() {
  for (let inputId of ["email", "password"]) {
    document.getElementById(inputId).classList.remove("input_error");
    document.getElementById(inputId + "ErrorText").textContent = "";
  }
}
