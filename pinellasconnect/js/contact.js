/* =========================================================
   contact.js
   This checks the contact form. We don't have a server, so the
   message doesn't actually get sent anywhere.
   ========================================================= */

// The form, and the thank-you box that shows up after
const form = document.getElementById("contact-form");
const successBox = document.getElementById("form-success");

// Puts an error message under a field. If the message is "", it clears it instead.
function setError(fieldId, message) {
  const field = document.getElementById(fieldId);
  document.getElementById(fieldId + "-error").textContent = message;

  if (message === "") {
    field.setAttribute("aria-invalid", "false");
  } else {
    field.setAttribute("aria-invalid", "true");
  }
}

// A basic email check: it needs an "@" and then a "." somewhere after that
function looksLikeEmail(email) {
  const at = email.indexOf("@");
  const dot = email.lastIndexOf(".");
  return at > 0 && dot > at + 1 && dot < email.length - 1 && !email.includes(" ");
}

// When someone presses Send, check every field
form.addEventListener("submit", function (event) {
  event.preventDefault(); // keeps the page from reloading

  // Grab what the person typed (trim() takes off extra spaces)
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const topic = document.getElementById("topic").value;
  const message = document.getElementById("message").value.trim();

  // Check each field one by one. If something's wrong, show a message and set valid to false.
  let valid = true;

  if (name === "") {
    setError("name", "Please enter your name.");
    valid = false;
  } else {
    setError("name", "");
  }

  if (!looksLikeEmail(email)) {
    setError("email", "Please enter a valid email address, like name@example.com.");
    valid = false;
  } else {
    setError("email", "");
  }

  if (topic === "") {
    setError("topic", "Please choose a topic.");
    valid = false;
  } else {
    setError("topic", "");
  }

  if (message.length < 10) {
    setError("message", "Please write at least 10 characters.");
    valid = false;
  } else {
    setError("message", "");
  }

  if (!valid) {
    // Jump to the first field that has a problem so it's easy to fix
    form.querySelector("[aria-invalid='true']").focus();
    return;
  }

  // Everything checks out, so show the thank-you message
  trackEvent("feedbackSent");
  form.hidden = true;
  document.getElementById("success-name").textContent = name;
  successBox.hidden = false;
  successBox.focus();
});

// The "Start Over" button clears the form so you can send another one
document.getElementById("send-another").addEventListener("click", function () {
  form.reset();
  form.hidden = false;
  successBox.hidden = true;
  document.getElementById("name").focus();
});
