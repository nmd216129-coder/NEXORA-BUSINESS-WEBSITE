// contact.js — saves the website contact form into Firestore (collection: "contacts").
// Use on any page (for example index.html) with this markup, then add:
//   <script type="module" src="contact.js"></script>
//
// <form id="contactForm" novalidate>
//   <input id="contactName"    placeholder="Your name"      maxlength="100" required>
//   <input id="contactEmail"   placeholder="Email address"  maxlength="254" type="email" required>
//   <input id="contactPhone"   placeholder="Phone (optional)" maxlength="20">
//   <textarea id="contactMessage" placeholder="Your message" maxlength="2000" required></textarea>
//   <input id="contactWebsite" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
//   <button type="submit">Send Message</button>
//   <p id="contactStatus" role="status"></p>
// </form>

import { db } from "./firebase.js";
import {
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const form = document.getElementById("contactForm");

if (form) {
  const status = document.getElementById("contactStatus");
  const button = form.querySelector("button[type=submit]");
  const $ = (id) => document.getElementById(id);

  const show = (text, ok) => {
    if (!status) return;
    status.textContent = text;
    status.style.color = ok ? "#1b7a46" : "#b3261e";
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Hidden honeypot field: bots fill it, people never see it.
    if ($("contactWebsite") && $("contactWebsite").value) {
      form.reset();
      show("Thank you! Your message has been sent.", true);
      return;
    }

    const name = $("contactName").value.trim();
    const email = $("contactEmail").value.trim();
    const phone = $("contactPhone") ? $("contactPhone").value.trim() : "";
    const message = $("contactMessage").value.trim();

    if (!name || name.length > 100) return show("Please enter your name (up to 100 characters).", false);
    if (!/^.+@.+\..+$/.test(email) || email.length > 254) return show("Please enter a valid email address.", false);
    if (phone.length > 20) return show("Phone number is too long (20 characters max).", false);
    if (!message || message.length > 2000) return show("Please write a message (up to 2000 characters).", false);

    // Simple spam guard: one message every 30 seconds per browser.
    const last = Number(localStorage.getItem("nexora_contact_last") || 0);
    if (Date.now() - last < 30000) return show("Please wait a few seconds before sending another message.", false);

    const data = { name, email, message, status: "New", createdAt: serverTimestamp() };
    if (phone) data.phone = phone;

    button.disabled = true;
    show("Sending…", true);

    try {
      await addDoc(collection(db, "contacts"), data);
      localStorage.setItem("nexora_contact_last", String(Date.now()));
      form.reset();
      show("Thank you! Your message has been sent. We will reply soon.", true);
    } catch (error) {
      console.error(error);
      show(
        error.code === "permission-denied"
          ? "Could not send. Please try again later."
          : "Something went wrong. Please try again.",
        false
      );
    } finally {
      button.disabled = false;
    }
  });
}
