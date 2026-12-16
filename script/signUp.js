const pageFadeDuration = 200;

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
