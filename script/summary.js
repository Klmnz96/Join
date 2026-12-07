/**
 * fills the task cards with the numbers from Firebase.
 */
async function initSummary() {
  await initLayout();
  renderGreeting();
  showGreetingIntro();
  await loadSummary();
}

/**
 * Loads all tasks from Firebase and shows the counts.
 * If loading fails, a message is shown instead of the deadline.
 */
async function loadSummary() {
  try {
    let tasks = Object.values((await loadData("tasks")) || {});
    renderSummary(countTasks(tasks));
  } catch (error) {
    setText("summaryUpcomingDeadline", "Tasks could not be loaded");
  }
}

/**
 * Counts the tasks per status and the urgent open tasks,
 * and finds the earliest due date of all open tasks.
 * @param {Object[]} tasks - All tasks as array.
 * @returns {Object} The counts and the earliest deadline (YYYY-MM-DD or null).
 */
function countTasks(tasks) {
  let counts = { toDo: 0, inProgress: 0, awaitFeedback: 0, done: 0, urgent: 0, total: tasks.length, deadline: null };
  for (let task of tasks) {
    if (task.status in counts) counts[task.status]++;
    if (task.status === "done") continue;
    if (task.prio === "urgent") counts.urgent++;
    if (isEarlier(task.dueDate, counts.deadline)) counts.deadline = task.dueDate;
  }
  return counts;
}

/**
 * Checks whether a date is earlier than the current earliest date.
 * @param {string} date - Date in the format YYYY-MM-DD (can be empty).
 * @param {string|null} earliest - The earliest date so far, or null.
 * @returns {boolean} True if date is set and earlier than earliest.
 */
function isEarlier(date, earliest) {
  if (!date) return false;
  return earliest === null || date < earliest;
}

/**
 * Writes all counts into the summary cards.
 * @param {Object} counts - Result of countTasks().
 */
function renderSummary(counts) {
  setText("summaryTodoCount", counts.toDo);
  setText("summaryDoneCount", counts.done);
  setText("summaryUrgentCount", counts.urgent);
  setText("summaryBoardCount", counts.total);
  setText("summaryInProgressCount", counts.inProgress);
  setText("summaryAwaitFeedbackCount", counts.awaitFeedback);
  renderDeadline(counts.deadline);
}

/**
 * Shows the earliest open deadline. A date in the past is marked as overdue.
 * @param {string|null} deadline - Date in the format YYYY-MM-DD, or null.
 */
function renderDeadline(deadline) {
  let isOverdue = deadline !== null && deadline < getTodayString();
  setText("summaryUpcomingDeadline", deadline ? formatLongDate(deadline) : "No deadline");
  setText("summaryDeadlineLabel", isOverdue ? "Overdue Deadline" : "Upcoming Deadline");
}

/**
 * Returns today's local date, e.g. "2026-12-02".
 * @returns {string} Date in the format YYYY-MM-DD.
 */
function getTodayString() {
  let today = new Date();
  let month = String(today.getMonth() + 1).padStart(2, "0");
  let day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

/**
 * Turns "2026-12-10" into "December 10, 2026".
 * @param {string} dateString - Date in the format YYYY-MM-DD.
 * @returns {string} The long English date.
 */
function formatLongDate(dateString) {
  let [year, month, day] = dateString.split("-").map(Number);
  let date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

/**
 * Shows the greeting for the time of day and the name of the user.
 * Without a saved name (guest) only the greeting with "!" is shown.
 */
function renderGreeting() {
  let name = sessionStorage.getItem("userName");
  let greeting = getDayTimeGreeting();
  setText("greetingMessage", name ? `${greeting},` : `${greeting}!`);
  setText("greetingName", name || "");
}

/**
 * Returns the greeting that matches the current hour.
 * @returns {string} "Good morning", "Good afternoon" or "Good evening".
 */
function getDayTimeGreeting() {
  let hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

/**
 * Shows the greeting intro on mobile only once per session (after login).
 * The animation itself is defined in summary.css (.summary-greeting-intro).
 */
function showGreetingIntro() {
  let greeting = document.querySelector(".summary-greeting");
  if (!greeting || sessionStorage.getItem("greetingShown")) return;
  greeting.classList.add("summary-greeting-intro");
  sessionStorage.setItem("greetingShown", "true");
}

/**
 * Sets the text of an element, if the element exists.
 * @param {string} id - The id of the element.
 * @param {string|number} value - The new text.
 */
function setText(id, value) {
  let element = document.getElementById(id);
  if (element) element.textContent = value;
}
