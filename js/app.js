// ============================================================
// TROUBLE TICKET TRACKER — app.js
//
// All ticket data lives in localStorage under STORAGE_KEY.
// On first load, sample tickets are seeded automatically.
//
// Key functions:
//   loadTickets()         — read tickets from localStorage
//   saveTickets(tickets)  — write tickets to localStorage
//   renderDashboard()     — update the summary count cards
//   renderTickets()       — draw the filtered ticket list
//   addTicket(event)      — handle the "Add Ticket" form
//   updateTicketStatus()  — change a ticket's status in-place
//   deleteTicket()        — remove a ticket by id
//   filterTickets()       — apply search + status + priority filters
// ============================================================

const STORAGE_KEY = "troubleTickets";

// ---- Sample tickets shown on first load ----
const SAMPLE_TICKETS = [
  {
    id: "ticket-1",
    title: "Cannot connect to VPN",
    description: "Several users in the remote office are unable to establish a VPN connection since this morning.",
    priority: "High",
    status: "Open",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString() // 4 hours ago
  },
  {
    id: "ticket-2",
    title: "Printer not responding",
    description: "The shared printer on the 2nd floor is offline. Print jobs are queuing but nothing is printing.",
    priority: "Medium",
    status: "In Progress",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
  },
  {
    id: "ticket-3",
    title: "Password reset request",
    description: "User locked out of their account after too many failed login attempts.",
    priority: "Low",
    status: "Resolved",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3 days ago
  },
  {
    id: "ticket-4",
    title: "Email outage for accounting team",
    description: "The entire accounting department cannot send or receive email. Affects 12 users. Revenue impact.",
    priority: "Critical",
    status: "Open",
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() // 1 hour ago
  },
  {
    id: "ticket-5",
    title: "New laptop setup",
    description: "New hire Sarah Chen needs her laptop imaged and configured with standard software.",
    priority: "Medium",
    status: "Closed",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() // 5 days ago
  }
];

// ============================================================
// STORAGE HELPERS
// ============================================================

// Read the ticket array from localStorage.
// Returns an empty array if nothing has been saved yet.
function loadTickets() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return [];
  }
  return JSON.parse(stored);
}

// Write the ticket array to localStorage.
function saveTickets(tickets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

// If localStorage is empty, populate it with sample tickets.
function seedTicketsIfEmpty() {
  const existing = loadTickets();
  if (existing.length === 0) {
    saveTickets(SAMPLE_TICKETS);
  }
}

// ============================================================
// ID & DATE UTILITIES
// ============================================================

// Generate a simple unique ID using the current timestamp + a random number.
function generateId() {
  return "ticket-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
}

// Format an ISO date string into a readable short date+time.
// Example: "Jun 25, 2026, 2:30 PM"
function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

// ============================================================
// DASHBOARD
// Counts how many tickets are in each status and renders cards.
// ============================================================

function renderDashboard() {
  const tickets = loadTickets();
  const container = document.getElementById("dashboard");

  // Count tickets by status
  const counts = {
    "Open": 0,
    "In Progress": 0,
    "Resolved": 0,
    "Closed": 0
  };

  tickets.forEach(function (ticket) {
    if (counts[ticket.status] !== undefined) {
      counts[ticket.status]++;
    }
  });

  // Build the HTML for each card
  const statuses = ["Open", "In Progress", "Resolved", "Closed"];
  let cardsHTML = "";

  // Total tickets card
  cardsHTML += `
    <div class="dashboard-card card-total">
      <span class="card-count">${tickets.length}</span>
      <span class="card-label">Total</span>
    </div>
  `;

  // One card per status
  statuses.forEach(function (status) {
    cardsHTML += `
      <div class="dashboard-card">
        <span class="card-count">${counts[status]}</span>
        <span class="card-label">${status}</span>
      </div>
    `;
  });

  container.innerHTML = cardsHTML;
}

// ============================================================
// TICKET RENDERING
// Builds HTML for each ticket card and inserts it into the list.
// ============================================================

function renderTickets() {
  const tickets = loadTickets();
  const filtered = filterTickets(tickets);

  const list = document.getElementById("ticket-list");
  const emptyState = document.getElementById("empty-state");
  const resultsCount = document.getElementById("results-count");

  // Update the results count line
  if (filtered.length === tickets.length) {
    resultsCount.textContent = `Showing all ${tickets.length} ticket${tickets.length !== 1 ? "s" : ""}`;
  } else {
    resultsCount.textContent = `Showing ${filtered.length} of ${tickets.length} ticket${tickets.length !== 1 ? "s" : ""}`;
  }

  // Show the empty state message if nothing matches
  if (filtered.length === 0) {
    list.innerHTML = "";
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;

  // Build a list item for each ticket
  list.innerHTML = filtered.map(function (ticket) {
    // CSS class for the status badge needs spaces replaced with hyphens
    // e.g. "In Progress" → "badge-status-In-Progress"
    const statusClass = "badge-status-" + ticket.status.replace(/\s+/g, "-");
    const priorityClass = "badge-priority-" + ticket.priority;

    // Build the status <select> with the ticket's current status pre-selected
    const statusOptions = ["Open", "In Progress", "Resolved", "Closed"];
    const optionsHTML = statusOptions.map(function (s) {
      const selected = s === ticket.status ? "selected" : "";
      return `<option value="${s}" ${selected}>${s}</option>`;
    }).join("");

    return `
      <li class="ticket-card" data-id="${ticket.id}" data-priority="${ticket.priority}">

        <div class="ticket-header">
          <h3 class="ticket-title">${escapeHTML(ticket.title)}</h3>
          <div class="ticket-badges">
            <span class="badge ${priorityClass}" aria-label="Priority: ${ticket.priority}">${ticket.priority}</span>
            <span class="badge ${statusClass}" aria-label="Status: ${ticket.status}">${ticket.status}</span>
          </div>
        </div>

        ${ticket.description
          ? `<p class="ticket-description">${escapeHTML(ticket.description)}</p>`
          : ""}

        <p class="ticket-meta">
          ID: ${ticket.id} &nbsp;&middot;&nbsp; Created: ${formatDate(ticket.createdAt)}
        </p>

        <div class="ticket-footer">
          <label for="status-${ticket.id}">Change status:</label>
          <select
            class="status-select"
            id="status-${ticket.id}"
            data-id="${ticket.id}"
            aria-label="Change status for: ${escapeHTML(ticket.title)}"
          >
            ${optionsHTML}
          </select>

          <button
            class="btn btn-danger"
            data-id="${ticket.id}"
            aria-label="Delete ticket: ${escapeHTML(ticket.title)}"
          >
            Delete
          </button>
        </div>

      </li>
    `;
  }).join("");

  // Attach event listeners to the status dropdowns and delete buttons
  attachTicketEventListeners();
}

// Wire up the status selects and delete buttons after they are rendered.
// We re-attach these each time renderTickets() runs.
function attachTicketEventListeners() {
  // Status change dropdowns
  document.querySelectorAll(".status-select").forEach(function (select) {
    select.addEventListener("change", function () {
      const id = this.dataset.id;
      const newStatus = this.value;
      updateTicketStatus(id, newStatus);
    });
  });

  // Delete buttons
  document.querySelectorAll(".btn-danger").forEach(function (button) {
    button.addEventListener("click", function () {
      const id = this.dataset.id;
      deleteTicket(id);
    });
  });
}

// Prevent user-entered text from being interpreted as HTML.
// This is an important security practice even for local apps.
function escapeHTML(str) {
  const div = document.createElement("div");
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}

// ============================================================
// FILTERING
// Returns the subset of tickets that match the current
// search text, status filter, and priority filter.
// ============================================================

function filterTickets(tickets) {
  const searchTerm = document.getElementById("search").value.trim().toLowerCase();
  const statusFilter = document.getElementById("filter-status").value;
  const priorityFilter = document.getElementById("filter-priority").value;

  return tickets.filter(function (ticket) {

    // Text search: check title and description
    const matchesSearch =
      searchTerm === "" ||
      ticket.title.toLowerCase().includes(searchTerm) ||
      ticket.description.toLowerCase().includes(searchTerm);

    // Status filter: "All" means no restriction
    const matchesStatus =
      statusFilter === "All" || ticket.status === statusFilter;

    // Priority filter: "All" means no restriction
    const matchesPriority =
      priorityFilter === "All" || ticket.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });
}

// ============================================================
// ADD TICKET
// Reads the form fields, validates them, creates a new ticket
// object, saves it, and refreshes the UI.
// ============================================================

function addTicket(event) {
  // Prevent the form from submitting and reloading the page
  event.preventDefault();

  const titleInput = document.getElementById("title");
  const descriptionInput = document.getElementById("description");
  const priorityInput = document.getElementById("priority");
  const statusInput = document.getElementById("status");
  const errorEl = document.getElementById("form-error");

  const title = titleInput.value.trim();
  const description = descriptionInput.value.trim();
  const priority = priorityInput.value;
  const status = statusInput.value;

  // Basic validation
  if (!title) {
    errorEl.textContent = "Please enter a title for the ticket.";
    errorEl.hidden = false;
    titleInput.focus();
    return;
  }

  if (!priority) {
    errorEl.textContent = "Please select a priority.";
    errorEl.hidden = false;
    priorityInput.focus();
    return;
  }

  errorEl.hidden = true;

  // Build the new ticket object
  const newTicket = {
    id: generateId(),
    title: title,
    description: description,
    priority: priority,
    status: status,
    createdAt: new Date().toISOString()
  };

  // Add it to the saved list and refresh the UI
  const tickets = loadTickets();
  tickets.unshift(newTicket); // unshift puts the newest ticket at the top
  saveTickets(tickets);

  renderDashboard();
  renderTickets();

  // Reset the form so it's ready for the next entry
  document.getElementById("ticket-form").reset();
}

// ============================================================
// UPDATE TICKET STATUS
// Finds the ticket by id, changes its status, saves, and re-renders.
// ============================================================

function updateTicketStatus(id, newStatus) {
  const tickets = loadTickets();

  const ticket = tickets.find(function (t) {
    return t.id === id;
  });

  if (ticket) {
    ticket.status = newStatus;
    saveTickets(tickets);
    renderDashboard();
    renderTickets();
  }
}

// ============================================================
// DELETE TICKET
// Removes the ticket with the given id, saves, and re-renders.
// ============================================================

function deleteTicket(id) {
  const tickets = loadTickets();

  // Keep every ticket except the one we want to delete
  const updated = tickets.filter(function (t) {
    return t.id !== id;
  });

  saveTickets(updated);
  renderDashboard();
  renderTickets();
}

// ============================================================
// RESET DEMO DATA
// Replaces all tickets with the original sample set after
// the user confirms. Resets any active search/filter controls
// so all sample tickets are immediately visible.
// ============================================================

function resetDemoData() {
  const confirmed = window.confirm(
    "Reset demo data?\n\nThis will replace all current tickets with the original sample tickets. This cannot be undone."
  );

  if (!confirmed) {
    return;
  }

  // Overwrite localStorage with a fresh copy of the sample tickets
  saveTickets(SAMPLE_TICKETS);

  // Clear search and filter controls so nothing is hidden after reset
  document.getElementById("search").value = "";
  document.getElementById("filter-status").value = "All";
  document.getElementById("filter-priority").value = "All";

  renderDashboard();
  renderTickets();
}

// ============================================================
// STARTUP
// Run when the page first loads.
// ============================================================

function init() {
  // Populate sample data if this is the first visit
  seedTicketsIfEmpty();

  // Draw the initial UI
  renderDashboard();
  renderTickets();

  // Wire up the "Add Ticket" form
  document.getElementById("ticket-form").addEventListener("submit", addTicket);

  // Wire up the "Clear" button
  document.getElementById("clear-form-btn").addEventListener("click", function () {
    document.getElementById("ticket-form").reset();
    document.getElementById("form-error").hidden = true;
  });

  // Wire up the "Reset Demo Data" button
  document.getElementById("reset-demo-btn").addEventListener("click", resetDemoData);

  // Re-render the ticket list whenever search or filters change
  document.getElementById("search").addEventListener("input", renderTickets);
  document.getElementById("filter-status").addEventListener("change", renderTickets);
  document.getElementById("filter-priority").addEventListener("change", renderTickets);
}

// Kick everything off once the page DOM is ready
document.addEventListener("DOMContentLoaded", init);
