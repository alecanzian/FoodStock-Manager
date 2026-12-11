import { supabase } from "./supabaseClient.js";
import { signIn, signOut } from "./api.js";

const loginCard = document.getElementById("login_card");
const loginForm = document.getElementById("login_form");
const loginError = document.getElementById("login_error");
const appMain = document.getElementById("app_main");
const signoutBtn = document.getElementById("signout");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";

  const email = document.getElementById("login_email").value.trim();
  const password = document.getElementById("login_password").value;

  try {
    await signIn(email, password);
    loginForm.reset();
  } catch (err) {
    loginError.textContent = err.message;
  }
});

signoutBtn.addEventListener("click", async () => {
  await signOut();
});

// Fires once on page load with the current session, and again on sign-in or sign-out.
supabase.auth.onAuthStateChange((_event, session) => {
  const signedIn = Boolean(session);
  loginCard.hidden = signedIn;
  appMain.hidden = !signedIn;
  signoutBtn.hidden = !signedIn;
});