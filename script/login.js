const logInEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Skips the start animation and fades the page 
 */
function skipStartAnimationIfComingBack() {
  if (sessionStorage.getItem("skipStartAnimation") !== "true") return;
  sessionStorage.removeItem("skipStartAnimation");
  document.documentElement.classList.add("start_animation_skipped", "page_fade_in");
}

skipStartAnimationIfComingBack();

/**
 * Registers the event listeners of the login form.
 */
function initLogIn() {
  document.querySelector(".log_in_button").addEventListener("click", logIn);
  for (let inputId of ["email", "password"]) {
    let input = document.getElementById(inputId);
    input.addEventListener("input", () => resetLogInError(inputId));
    input.addEventListener("keydown", handleLogInEnterKey);
  }
}

/**
 * Starts the login when Enter is pressed in an input.
 * @param {KeyboardEvent} event - The keydown event.
 */
function handleLogInEnterKey(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    logIn();
  }
}

/**
 * Checks the inputs when the user clicks "Log In" and shows the errors.
 */
function logIn() {
  resetLogInErrors();
  let email = document.getElementById("email").value.trim().toLowerCase();
  let password = document.getElementById("password").value;
  if (!checkIfLogInInputsAreValid(email, password)) return;
}

/**
 * Checks the email and the password and shows the errors of both inputs.
 * @param {string} email - The entered email.
 * @param {string} password - The entered password.
 * @returns {boolean} True if both inputs are valid.
 */
function checkIfLogInInputsAreValid(email, password) {
  let isEmailValid = checkIfLogInEmailIsValid(email);
  let isPasswordFilled = checkIfLogInPasswordIsFilled(password);
  return isEmailValid && isPasswordFilled;
}

/**
 * Checks that the email is filled and has a valid format.
 * @param {string} email - The entered email.
 * @returns {boolean} True if the email is valid.
 */
function checkIfLogInEmailIsValid(email) {
  if (email === "") {
    showLogInError("email", "Please enter your email");
    return false;
  }
  if (!logInEmailRegex.test(email)) {
    showLogInError("email", "Please enter a valid email");
    return false;
  }
  return true;
}

/**
 * Checks that the password is filled.
 * @param {string} password - The entered password.
 * @returns {boolean} True if the password is filled.
 */
function checkIfLogInPasswordIsFilled(password) {
  if (password === "") {
    showLogInError("password", "Please enter your password");
    return false;
  }
  return true;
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
 * @param {string} inputId - "email" or "password".
 * @param {string} text - The error text.
 */
function showLogInError(inputId, text) {
  let input = document.getElementById(inputId);
  input.classList.add("input_error");
  input.setAttribute("aria-invalid", "true");
  document.getElementById(inputId + "ErrorText").textContent = text;
}

/**
 * Removes the error mark and the error text of one input.
 * @param {string} inputId - "email" or "password".
 */
function resetLogInError(inputId) {
  let input = document.getElementById(inputId);
  input.classList.remove("input_error");
  input.removeAttribute("aria-invalid");
  document.getElementById(inputId + "ErrorText").textContent = "";
}

/**
 * Removes the error marks and the error texts from the login form.
 */
function resetLogInErrors() {
  resetLogInError("email");
  resetLogInError("password");
}

document.addEventListener("DOMContentLoaded", initLogIn);
