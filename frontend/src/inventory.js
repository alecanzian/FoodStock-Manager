import { supabase } from "./supabaseClient.js";
import { apiFetch } from "./api.js";

const output = document.getElementById("output");
const itemsList = document.getElementById("items");
const API_BASE = window.APP_CONFIG.API_URL;


document.getElementById("check").addEventListener("click", async () => {
  try {
    const health = await fetch(`${API_BASE}/health`).then((r) => r.json());
    output.textContent = JSON.stringify({ health }, null, 2);
  } catch (err) {
    output.textContent = `Request failed: ${err}`;
  }
});

async function adjustFromList(barcode, action) {
  try {
    await apiFetch(`/items/${encodeURIComponent(barcode)}/${action}`, { method: "POST" });
    output.textContent = "";
    await loadItems();
  } catch (err) {
    output.textContent = `Failed to ${action} barcode ${barcode}: ${err.message}`;
  }
}

export async function loadItems() {
  try {
    const items = await apiFetch(`/items`);
    itemsList.innerHTML = "";
    for (const item of items) {
      const li = document.createElement("li");

      const name = document.createElement("span");
      name.className = "item-name";
      name.textContent = item.name + " (" + item.barcode + ")";

      const qty = document.createElement("span");
      qty.className = "item-qty";
      qty.textContent = item.quantity;

      const addBtn = document.createElement("button");
      addBtn.textContent = "Add";
      addBtn.addEventListener("click", () => adjustFromList(item.barcode, "add"));

      const subBtn = document.createElement("button");
      subBtn.textContent = "Subtract";
      subBtn.addEventListener("click", () => adjustFromList(item.barcode, "subtract"));

      li.append(name, qty, addBtn, subBtn);
      itemsList.appendChild(li);
    }
  } catch (err) {
    output.textContent = `Failed to load items: ${err}`;
  }
}

supabase.auth.onAuthStateChange((_event, session) => {
  if (session) {
    loadItems();
  } else {
    itemsList.innerHTML = "";
    output.textContent = "Please sign in.";
  }
});