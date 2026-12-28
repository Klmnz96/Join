const pageFadeDuration = 200;
const signUpSuccessDuration = 1500;
const minPasswordLength = 8;
const avatarColorCount = 15;
const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ]+([ '-][A-Za-zÀ-ÖØ-öø-ÿ]+)*$/;
const signUpInputIds = ["name", "email", "password", "confirmPassword", "acceptPrivacyPolicy"];

/**
 * Registers the event listeners of the sign up form.
 */
function initSignUp() {
  document.querySelector(".sign_up_submit_button").addEventListener("click", signUp);
  for (let inputId of signUpInputIds) {
    let input = document.getElementById(inputId);
    let eventName = input.type === "checkbox" ? "change" : "input";
    input.addEventListener(eventName, () => resetInputError(inputId));
    if (input.type !== "checkbox") {
      input.addEventListener("keydown", (event) => runOnEnter(event, signUp));
    }
  }
}

/**
 * Checks the form, saves the new user and shows the success dialog.
 * @returns {Promise<void>}
 */
async function signUp() {
  resetInputErrors(signUpInputIds);
  let values = getSignUpValues();
  if (!checkIfSignUpFormIsValid(values)) return;
  setButtonsDisabled([".sign_up_submit_button"], true);
  try {
    if (await registerUser(values)) {
      showSignUpSuccess();
      return;
    }
  } catch (error) {
    showInputError("acceptPrivacyPolicy", connectionErrorText);
  }
  setButtonsDisabled([".sign_up_submit_button"], false);
}

/**
 * Reads the values of the sign up form.
 * @returns {{name: string, email: string, password: string, confirmPassword: string, isAccepted: boolean}}
 */
function getSignUpValues() {
  return {
    name: document.getElementById("name").value.trim().replace(/\s+/g, " "),
    email: document.getElementById("email").value.trim().toLowerCase(),
    password: document.getElementById("password").value,
    confirmPassword: document.getElementById("confirmPassword").value,
    isAccepted: document.getElementById("acceptPrivacyPolicy").checked,
  };
}

/**
 * Saves the user if the email is not registered yet.
 * @param {{name: string, email: string, password: string}} values - The checked form values.
 * @returns {Promise<boolean>} True if the user was saved, false if the email is already in use.
 */
async function registerUser(values) {
  if (await findUserByEmail(values.email)) {
    showInputError("email", "This email is already registered");
    return false;
  }
  await addUserAsContact(values);
  await postData("users", { name: values.name, email: values.email, password: values.password });
  return true;
}

/**
 * Adds the new user to the contacts.
 * Runs before the user is saved: if saving fails, a new try does not create a second contact.
 * @param {{name: string, email: string}} values - The checked form values.
 * @returns {Promise<void>}
 */
async function addUserAsContact(values) {
  let contacts = Object.values((await loadData("contacts")) || {});
  let exists = contacts.some((contact) => contact && (contact.email || "").toLowerCase() === values.email);
  if (exists) return;
  await postData("contacts", { name: values.name, email: values.email, phone: "", color: getRandomAvatarColor() });
}

/**
 * Picks one of the avatar colors --avatar-1 to --avatar-15 from variables.css.
 * @returns {string} The color, e.g. "#ff7a00".
 */
function getRandomAvatarColor() {
  let number = Math.floor(Math.random() * avatarColorCount) + 1;
  return getComputedStyle(document.documentElement).getPropertyValue(`--avatar-${number}`).trim();
}

/**
 * Shows the success dialog and goes back to the log in page afterwards.
 */
function showSignUpSuccess() {
  document.getElementById("signUpSuccessDialog").showModal();
  setTimeout(goBackToLogIn, signUpSuccessDuration);
}

/**
 * Checks all inputs and shows every error at once.
 * @param {Object} values - The values from getSignUpValues().
 * @returns {boolean} True if the whole form is valid.
 */
function checkIfSignUpFormIsValid(values) {
  let results = [
    checkIfNameIsValid(values.name),
    checkIfSignUpEmailIsValid(values.email),
    checkIfPasswordIsValid(values.password),
    checkIfConfirmPasswordIsValid(values.password, values.confirmPassword),
    checkIfPrivacyPolicyIsAccepted(values.isAccepted),
  ];
  return results.every((isValid) => isValid);
}

/**
 * Checks that the name is filled and contains only letters, spaces, hyphens and apostrophes.
 * @param {string} name - The entered name.
 * @returns {boolean} True if the name is valid.
 */
function checkIfNameIsValid(name) {
  if (name === "") return failInput("name", "Please enter your name");
  if (name.length < 2) return failInput("name", "Your name needs at least 2 letters");
  if (!nameRegex.test(name)) return failInput("name", "Please use only letters for your name");
  return true;
}

/**
 * Checks that the email is filled and has a valid format.
 * @param {string} email - The entered email.
 * @returns {boolean} True if the email is valid.
 */
function checkIfSignUpEmailIsValid(email) {
  if (email === "") return failInput("email", "Please enter your email");
  if (!isEmailValid(email)) return failInput("email", "Please enter a valid email");
  return true;
}

/**
 * Checks that the password is filled, long enough and has no spaces.
 * @param {string} password - The entered password.
 * @returns {boolean} True if the password is valid.
 */
function checkIfPasswordIsValid(password) {
  if (password === "") return failInput("password", "Please enter a password");
  if (password.length < minPasswordLength) {
    return failInput("password", `Your password needs at least ${minPasswordLength} characters`);
  }
  if (/\s/.test(password)) return failInput("password", "Your password can't contain spaces");
  return true;
}

/**
 * Checks that the confirmation is filled and matches the password.
 * @param {string} password - The entered password.
 * @param {string} confirmPassword - The entered confirmation.
 * @returns {boolean} True if both passwords match.
 */
function checkIfConfirmPasswordIsValid(password, confirmPassword) {
  if (confirmPassword === "") return failInput("confirmPassword", "Please confirm your password");
  if (password !== confirmPassword) {
    return failInput("confirmPassword", "Your passwords don't match. Please try again.");
  }
  return true;
}

/**
 * Checks that the privacy policy checkbox is checked.
 * @param {boolean} isAccepted - True if the checkbox is checked.
 * @returns {boolean} True if the privacy policy is accepted.
 */
function checkIfPrivacyPolicyIsAccepted(isAccepted) {
  if (!isAccepted) return failInput("acceptPrivacyPolicy", "Please accept the Privacy Policy");
  return true;
}

/**
 * Shows an error at an input and returns false, so the check functions stay short.
 * @param {string} inputId - The id of the input.
 * @param {string} text - The error text.
 * @returns {false}
 */
function failInput(inputId, text) {
  showInputError(inputId, text);
  return false;
}

/**
 * Fades the page out and goes back to the log in page without the start animation.
 */
function goBackToLogIn() {
  sessionStorage.setItem("skipStartAnimation", "true");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    location.href = "../../index.html";
    return;
  }
  document.body.classList.add("page_fade_out");
  setTimeout(() => (location.href = "../../index.html"), pageFadeDuration);
}

/**
 * Removes the fade out when the page comes back from the browser cache (back button).
 * @param {PageTransitionEvent} event - The pageshow event.
 */
function resetPageFade(event) {
  if (event.persisted) document.body.classList.remove("page_fade_out");
}

window.addEventListener("pageshow", resetPageFade);
document.addEventListener("DOMContentLoaded", initSignUp);
