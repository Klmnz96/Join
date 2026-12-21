const logInInputIds = ["email", "password"];
const logInButtons = [".log_in_button", ".guest_log_in_button"];
const summaryPage = "src/htmls/summary.html";

/**
 * Skips the start animation and fades the page
 */
function skipStartAnimationIfComingBack() {
  if (sessionStorage.getItem("skipStartAnimation") !== "true") return;
  sessionStorage.removeItem("skipStartAnimation");
  document.documentElement.classList.add(
    "start_animation_skipped",
    "page_fade_in",
  );
}

skipStartAnimationIfComingBack();

/**
 * Registers the event listeners of the login form.
 */
function initLogIn() {
  document.querySelector(".log_in_button").addEventListener("click", logIn);
  document
    .querySelector(".guest_log_in_button")
    .addEventListener("click", guestLogIn);
  for (let inputId of logInInputIds) {
    let input = document.getElementById(inputId);
    input.addEventListener("input", () => resetInputError(inputId));
    input.addEventListener("keydown", (event) => runOnEnter(event, logIn));
  }
}

/**
 * Checks the inputs, looks up the user and logs in if email and password match.
 * @returns {Promise<void>}
 */
async function logIn() {
  resetInputErrors(logInInputIds);
  let email = document.getElementById("email").value.trim().toLowerCase();
  let password = document.getElementById("password").value;
  if (!checkIfLogInInputsAreValid(email, password)) return;
  setButtonsDisabled(logInButtons, true);
  try {
    let user = await findUserByEmail(email);
    handleLogInResult(user, password);
  } catch (error) {
    showInputError("password", connectionErrorText);
  } finally {
    setButtonsDisabled(logInButtons, false);
  }
}

/**
 * Logs in the user if the password matches. Shows an error otherwise.
 * @param {Object|null} user - The found user, or null if no user has this email.
 * @param {string} password - The entered password.
 */
function handleLogInResult(user, password) {
  if (!user || user.password !== password) {
    document.getElementById("email").classList.add("input_error");
    showInputError(
      "password",
      "Check your email and password. Please try again.",
    );
    return;
  }
  startSession(user.name);
}

/**
 * Logs in as guest. The summary greets a guest without a name.
 */
function guestLogIn() {
  startSession(null);
}

/**
 * Saves the user name for this browser tab and opens the summary.
 * @param {string|null} name - The name of the user, or null for a guest.
 */
function startSession(name) {
  sessionStorage.clear();
  sessionStorage.setItem("loggedIn", "true");
  if (name) sessionStorage.setItem("userName", name);
  location.href = summaryPage;
}

/**
 * Checks the email and the password and shows the errors of both inputs.
 * @param {string} email - The entered email.
 * @param {string} password - The entered password.
 * @returns {boolean} True if both inputs are valid.
 */
function checkIfLogInInputsAreValid(email, password) {
  let isEmailOk = checkIfLogInEmailIsValid(email);
  let isPasswordFilled = checkIfLogInPasswordIsFilled(password);
  return isEmailOk && isPasswordFilled;
}

/**
 * Checks that the email is filled and has a valid format.
 * @param {string} email - The entered email.
 * @returns {boolean} True if the email is valid.
 */
function checkIfLogInEmailIsValid(email) {
  if (email === "") {
    showInputError("email", "Please enter your email");
    return false;
  }
  if (!isEmailValid(email)) {
    showInputError("email", "Please enter a valid email");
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
    showInputError("password", "Please enter your password");
    return false;
  }
  return true;
}

document.addEventListener("DOMContentLoaded", initLogIn);
