// PAYPILOT - FREELANCER INVOICE AND EARNINGS MANAGEMENT SYSTEM
// DATA STORAGE
let clients = JSON.parse(localStorage.getItem("paypilotClients")) || [];
let invoices = JSON.parse(localStorage.getItem("paypilotInvoices")) || [];

let editingInvoice = null;


// SAVE DATA
function saveData() {
    localStorage.setItem("paypilotClients", JSON.stringify(clients));
    localStorage.setItem("paypilotInvoices", JSON.stringify(invoices));
}


// FORMAT CURRENCY
function formatMoney(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

// NAVIGATION
const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");

function showPage(pageName) {

    pages.forEach(page => {
        page.classList.remove("active");
    });

    navLinks.forEach(link => {
        link.classList.remove("active");
    });

    document.getElementById(pageName).classList.add("active");

    document.querySelectorAll(`[data-page="${pageName}"]`).forEach(link => {
        link.classList.add("active");
    });

    updateDisplay();
}

navLinks.forEach(link => {
    link.addEventListener("click", function(event) {
        event.preventDefault();
        showPage(this.dataset.page);
    });
});

document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", function() {
        showPage(this.dataset.goto);
    });
});
// CLIENT MANAGEMENT
const clientForm = document.getElementById("clientForm");

clientForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("clientName").value.trim();
    const email = document.getElementById("clientEmail").value.trim();
    const phone = document.getElementById("clientPhone").value.trim();
    const company = document.getElementById("clientCompany").value.trim();

    const existingClient = clients.some(client =>
        client.email.toLowerCase() === email.toLowerCase()
    );

    if (existingClient) {
        alert("This client email already exists!");
        return;
    }

    const client = {
        id: Date.now(),
        name: name,
        email: email,
        phone: phone,
        company: company
    };

    clients.push(client);

    saveData();

    clientForm.reset();

    updateDisplay();

    alert("Client added successfully!");
});
// DISPLAY CLIENTS
function displayClients() {

    const table = document.getElementById("clientTable");
    const search = document.getElementById("clientSearch").value.toLowerCase();

    table.innerHTML = "";

    const filteredClients = clients.filter(client =>
        client.name.toLowerCase().includes(search) ||
        client.email.toLowerCase().includes(search) ||
        client.company.toLowerCase().includes(search)
    );

    if (filteredClients.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">No clients found.</td>
            </tr>`;
        return;
    }

    filteredClients.forEach(client => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(client.name)}</td>
            <td>${escapeHTML(client.email)}</td>
            <td>${escapeHTML(client.phone)}</td>
            <td>${escapeHTML(client.company)}</td>
            <td>
                <button class="action-btn delete-btn"
                onclick="deleteClient(${client.id})">Delete</button>
            </td>
        `;

        table.appendChild(row);
    });
}
// DELETE CLIENT
function deleteClient(id) {

    const client = clients.find(client => client.id === id);

    if (!client) return;

    const hasInvoices = invoices.some(invoice =>
        invoice.clientId === id
    );

    if (hasInvoices) {
        alert("This client has invoices. Delete their invoices first.");
        return;
    }

    if (confirm("Are you sure you want to delete this client?")) {

        clients = clients.filter(client => client.id !== id);

        saveData();

        updateDisplay();
    }
}

// CLIENT DROPDOWN
function updateClientDropdown() {

    const dropdown = document.getElementById("invoiceClient");

    const selectedValue = dropdown.value;

    dropdown.innerHTML = '<option value="">Select Client</option>';

    clients.forEach(client => {

        const option = document.createElement("option");

        option.value = client.id;
        option.textContent = client.name;

        dropdown.appendChild(option);
    });

    if (clients.some(client => String(client.id) === selectedValue)) {
        dropdown.value = selectedValue;
    }
}
// INVOICE MANAGEMENT
const invoiceForm = document.getElementById("invoiceForm");

invoiceForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const clientId = Number(document.getElementById("invoiceClient").value);
    const client = clients.find(client => client.id === clientId);

    if (!client) {
        alert("Please select a valid client.");
        return;
    }

    const date = document.getElementById("invoiceDate").value;
    const description = document.getElementById("invoiceDescription").value.trim();
    const amount = Number(document.getElementById("invoiceAmount").value);
    const status = document.getElementById("invoiceStatus").value;

    if (!Number.isFinite(amount) || amount <= 0 || !Number.isSafeInteger(amount)) {
        alert("Please enter a valid whole-number amount.");
        return;
    }

    if (!description || !date) {
        alert("Please complete all invoice details.");
        return;
    }

    if (editingInvoice !== null) {

        const invoice = invoices.find(invoice =>
            invoice.id === editingInvoice
        );

        if (invoice) {
            invoice.clientId = clientId;
            invoice.clientName = client.name;
            invoice.date = date;
            invoice.description = description;
            invoice.amount = amount;
            invoice.status = status;
        }

        editingInvoice = null;

    } else {

        const invoice = {
            id: Date.now(),
            invoiceNumber: "INV-" + Date.now().toString().slice(-8),
            clientId: clientId,
            clientName: client.name,
            date: date,
            description: description,
            amount: amount,
            status: status
        };

        invoices.push(invoice);
    }

    saveData();

    invoiceForm.reset();

    document.getElementById("invoiceFormTitle").textContent = "Create New Invoice";

    updateDisplay();

    alert("Invoice saved successfully!");
});
// CREATE INVOICE BUTTONS
function openInvoiceForm() {

    editingInvoice = null;

    invoiceForm.reset();

    document.getElementById("invoiceFormTitle").textContent = "Create New Invoice";

    document.getElementById("invoiceFormBox").scrollIntoView({
        behavior: "smooth"
    });
}

document.getElementById("createInvoiceBtn").addEventListener("click", openInvoiceForm);

document.getElementById("dashboardCreateBtn").addEventListener("click", function() {
    showPage("invoices");
    openInvoiceForm();
});
// CANCEL INVOICE FORM
document.getElementById("cancelInvoiceBtn").addEventListener("click", function() {

    editingInvoice = null;

    invoiceForm.reset();

    document.getElementById("invoiceFormTitle").textContent = "Create New Invoice";
});
// DISPLAY INVOICES
function displayInvoices() {

    const table = document.getElementById("invoiceTable");

    const search = document.getElementById("invoiceSearch").value.toLowerCase();

    const filter = document.getElementById("invoiceFilter").value;

    table.innerHTML = "";

    const filteredInvoices = invoices.filter(invoice => {

        const matchesSearch =
            invoice.invoiceNumber.toLowerCase().includes(search) ||
            invoice.clientName.toLowerCase().includes(search) ||
            invoice.description.toLowerCase().includes(search);

        const matchesStatus =
            filter === "all" || invoice.status === filter;

        return matchesSearch && matchesStatus;
    });

    if (filteredInvoices.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-message">No invoices found.</td>
            </tr>`;

        return;
    }

    filteredInvoices.forEach(invoice => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(invoice.invoiceNumber)}</td>
            <td>${escapeHTML(invoice.clientName)}</td>
            <td>${escapeHTML(invoice.date)}</td>
            <td>${formatMoney(invoice.amount)}</td>
            <td><span class="status ${invoice.status}">${invoice.status}</span></td>
            <td>
                <button class="action-btn"
                onclick="editInvoice(${invoice.id})">Edit</button>

                <button class="action-btn delete-btn"
                onclick="deleteInvoice(${invoice.id})">Delete</button>
            </td>
        `;

        table.appendChild(row);
    });
}
// EDIT INVOICE
function editInvoice(id) {

    const invoice = invoices.find(invoice => invoice.id === id);

    if (!invoice) return;

    editingInvoice = id;

    updateClientDropdown();

    document.getElementById("invoiceClient").value = invoice.clientId;
    document.getElementById("invoiceDate").value = invoice.date;
    document.getElementById("invoiceDescription").value = invoice.description;
    document.getElementById("invoiceAmount").value = invoice.amount;
    document.getElementById("invoiceStatus").value = invoice.status;

    document.getElementById("invoiceFormTitle").textContent = "Edit Invoice";

    document.getElementById("invoiceFormBox").scrollIntoView({
        behavior: "smooth"
    });
}
// DELETE INVOICE
function deleteInvoice(id) {

    if (confirm("Are you sure you want to delete this invoice?")) {

        invoices = invoices.filter(invoice => invoice.id !== id);

        saveData();

        updateDisplay();

        alert("Invoice deleted successfully!");
    }
}
// DASHBOARD DISPLAY
function displayDashboard() {

    const paid = invoices
        .filter(invoice => invoice.status === "Paid")
        .reduce((total, invoice) => total + invoice.amount, 0);

    const pending = invoices
        .filter(invoice => invoice.status === "Pending")
        .reduce((total, invoice) => total + invoice.amount, 0);

    document.getElementById("totalEarnings").textContent = formatMoney(paid);

    document.getElementById("pendingPayments").textContent = formatMoney(pending);

    document.getElementById("totalInvoices").textContent = invoices.length;

    document.getElementById("totalClients").textContent = clients.length;

    const table = document.getElementById("dashboardInvoiceTable");

    table.innerHTML = "";

    const recentInvoices = [...invoices].slice(-5).reverse();

    if (recentInvoices.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="5" class="empty-message">No invoices yet.</td>
            </tr>`;

        return;
    }

    recentInvoices.forEach(invoice => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(invoice.invoiceNumber)}</td>
            <td>${escapeHTML(invoice.clientName)}</td>
            <td>${escapeHTML(invoice.date)}</td>
            <td>${formatMoney(invoice.amount)}</td>
            <td><span class="status ${invoice.status}">${invoice.status}</span></td>
        `;

        table.appendChild(row);
    });
}
// EARNINGS DISPLAY
function displayEarnings() {

    const paid = invoices
        .filter(invoice => invoice.status === "Paid")
        .reduce((total, invoice) => total + invoice.amount, 0);

    const pending = invoices
        .filter(invoice => invoice.status === "Pending")
        .reduce((total, invoice) => total + invoice.amount, 0);

    const revenue = paid + pending;

    document.getElementById("earningsTotal").textContent = formatMoney(paid);

    document.getElementById("earningsPending").textContent = formatMoney(pending);

    document.getElementById("earningsRevenue").textContent = formatMoney(revenue);

    const table = document.getElementById("earningsTable");

    table.innerHTML = "";

    if (invoices.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4" class="empty-message">No payment records available.</td>
            </tr>`;

        return;
    }

    [...invoices].reverse().forEach(invoice => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(invoice.invoiceNumber)}</td>
            <td>${escapeHTML(invoice.clientName)}</td>
            <td>${formatMoney(invoice.amount)}</td>
            <td><span class="status ${invoice.status}">${invoice.status}</span></td>
        `;

        table.appendChild(row);
    });
}
// SEARCH AND FILTER EVENTS
document.getElementById("invoiceSearch").addEventListener("input", displayInvoices);

document.getElementById("invoiceFilter").addEventListener("change", displayInvoices);

document.getElementById("clientSearch").addEventListener("input", displayClients);

// SAFE HTML DISPLAY
function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character];
    });
}
// UPDATE ALL DISPLAYS
function updateDisplay() {
    updateClientDropdown();
    displayClients();
    displayInvoices();
    displayDashboard();
    displayEarnings();
}
// INITIALIZE APPLICATION
updateDisplay();
