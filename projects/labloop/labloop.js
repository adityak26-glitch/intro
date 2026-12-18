const storageKey = "labloop-demo-v1";
const $ = selector => document.querySelector(selector);
const dialog = $("#form-dialog");
const form = $("#entry-form");
let mode = "";
let selectedId = "";
let state;

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}
function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return localDate(date);
}
function formatDate(date) {
  if (!date) return "";
  const parsed = new Date(date + "T12:00:00");
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}
function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}
function sampleState() {
  return {
    items: [
      { id: "scope", name: "Digital oscilloscope", category: "Test equipment", loan: null },
      { id: "meter", name: "Digital multimeter", category: "Measurement", loan: { borrower: "Sample borrower A", due: daysFromNow(2), condition: "Working" } },
      { id: "supply", name: "Bench power supply", category: "Power", loan: { borrower: "Sample borrower B", due: daysFromNow(-1), condition: "Working" } },
      { id: "kit", name: "Microcontroller kit", category: "Development", loan: null }
    ],
    history: []
  };
}
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
  state = saved && Array.isArray(saved.items) && Array.isArray(saved.history) ? saved : sampleState();
} catch {
  state = sampleState();
  $("#storage-notice").textContent = "Browser storage is unavailable. Changes will last only until this page is closed or refreshed.";
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    $("#storage-notice").textContent = "Browser storage is unavailable. Changes will last only until this page is closed or refreshed.";
  }
}
function status(item) {
  if (!item.loan) return "available";
  return item.loan.due < localDate() ? "overdue" : "out";
}
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function render() {
  const counts = { available: 0, out: 0, overdue: 0 };
  state.items.forEach(item => counts[status(item)]++);
  $("#count-available").textContent = counts.available;
  $("#count-out").textContent = counts.out + counts.overdue;
  $("#count-overdue").textContent = counts.overdue;
  const query = $("#search").value.trim().toLowerCase();
  const filter = $("#filter").value;
  const visible = state.items.filter(item => {
    const match = (item.name + " " + item.category).toLowerCase().includes(query);
    const current = status(item);
    return match && (filter === "all" || filter === current || (filter === "out" && current === "overdue"));
  });
  const container = $("#items");
  container.replaceChildren();
  if (!visible.length) container.append(el("p", "empty", "No equipment matches this view."));
  visible.forEach(item => {
    const current = status(item);
    const card = el("article", "item");
    const top = el("div", "item-top");
    top.append(el("h3", "", item.name), el("span", "badge " + current, { available: "Available", out: "Checked out", overdue: "Overdue" }[current]));
    card.append(top, el("p", "category", item.category));
    const detail = item.loan
      ? item.loan.borrower + " · Due " + formatDate(item.loan.due) + " · " + item.loan.condition
      : "Ready for checkout" + (item.lastCondition ? " · " + item.lastCondition : "");
    card.append(el("p", "item-detail", detail));
    const action = el("button", "item-action", item.loan ? "Record return" : "Check out");
    action.type = "button";
    action.addEventListener("click", () => openForm(item.loan ? "return" : "checkout", item.id));
    card.append(action);
    container.append(card);
  });
  const history = $("#history-list");
  history.replaceChildren();
  if (!state.history.length) history.append(el("p", "event", "New checkouts and returns will appear here."));
  state.history.slice(0, 12).forEach(entry => {
    const row = el("div", "event");
    row.append(el("strong", "", entry.name + " · " + entry.action), document.createTextNode(" — " + entry.detail + " · " + new Date(entry.time).toLocaleString()));
    history.append(row);
  });
}
function field(labelText, name, type, options = {}) {
  const label = el("label", "", labelText);
  const input = el(type === "textarea" ? "textarea" : "input");
  if (type !== "textarea") input.type = type;
  input.name = name;
  input.required = options.required !== false;
  if (options.maxLength) input.maxLength = options.maxLength;
  if (options.min) input.min = options.min;
  if (options.placeholder) input.placeholder = options.placeholder;
  if (options.value) input.value = options.value;
  label.append(input);
  $("#form-fields").append(label);
}
function openForm(action, id = "") {
  mode = action;
  selectedId = id;
  const item = state.items.find(entry => entry.id === id);
  $("#form-fields").replaceChildren();
  $("#form-error").textContent = "";
  $("#form-title").textContent = action === "add" ? "Add equipment" : action === "checkout" ? "Check out " + item.name : "Return " + item.name;
  if (action === "add") {
    field("Equipment name", "name", "text", { maxLength: 70, placeholder: "e.g. Signal generator" });
    field("Category", "category", "text", { maxLength: 50, placeholder: "e.g. Test equipment" });
  } else if (action === "checkout") {
    field("Borrower name", "borrower", "text", { maxLength: 60 });
    field("Return date", "due", "date", { min: localDate(), value: daysFromNow(1) });
    field("Condition at checkout", "condition", "text", { maxLength: 100, value: "Working" });
  } else {
    field("Condition on return", "condition", "text", { maxLength: 100, placeholder: "e.g. Working, probe replaced" });
    field("Additional notes", "notes", "textarea", { maxLength: 300, required: false });
  }
  dialog.showModal();
}
function record(name, action, detail) {
  state.history.unshift({ name, action, detail, time: new Date().toISOString() });
  state.history = state.history.slice(0, 50);
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const value = key => String(data.get(key) || "").trim();
  const item = state.items.find(entry => entry.id === selectedId);
  if (mode === "add") {
    if (!value("name") || !value("category")) {
      $("#form-error").textContent = "Enter an equipment name and category.";
      return;
    }
    state.items.push({ id: makeId(), name: value("name"), category: value("category"), loan: null });
    record(value("name"), "Added", value("category"));
  } else if (mode === "checkout" && item && !item.loan) {
    if (!value("borrower") || !value("condition") || value("due") < localDate()) {
      $("#form-error").textContent = "Enter a borrower, condition and a return date from today onward.";
      return;
    }
    item.loan = { borrower: value("borrower"), due: value("due"), condition: value("condition") };
    record(item.name, "Checked out", item.loan.borrower + ", due " + formatDate(item.loan.due));
  } else if (mode === "return" && item && item.loan) {
    if (!value("condition")) {
      $("#form-error").textContent = "Enter the condition on return.";
      return;
    }
    const borrower = item.loan.borrower;
    item.lastCondition = value("condition");
    item.loan = null;
    record(item.name, "Returned", borrower + " · " + item.lastCondition + (value("notes") ? " · " + value("notes") : ""));
  } else {
    $("#form-error").textContent = "This equipment is no longer in the expected state. Close the dialog and try again.";
    return;
  }
  save();
  dialog.close();
  render();
});
$("#add-item").addEventListener("click", () => openForm("add"));
$("#close-dialog").addEventListener("click", () => dialog.close());
$("#cancel").addEventListener("click", () => dialog.close());
$("#search").addEventListener("input", render);
$("#filter").addEventListener("change", render);
render();
