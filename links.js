// When clicking on HTML card
document.querySelector(".card-html").onclick = function () {
  // Redirect to main quiz page with type=html
  window.location.href = "main.html?type=html";
};

// When clicking on CSS card
document.querySelector(".card-css").onclick = function () {
  // Redirect to CSS quiz page with type=css
  window.location.href = "css.html?type=css";
};

// When clicking on JavaScript card
document.querySelector(".card-js").onclick = function () {
  // Redirect to JS quiz page with type=js
  window.location.href = "js.html?type=js";
};

// When clicking on React card
document.querySelector(".card-react").onclick = function () {
  // Redirect to Framework quiz page with type=react
  window.location.href = "framework.html?type=react";
};