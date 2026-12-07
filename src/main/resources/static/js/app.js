const API_URL = "/api/applications";

const STATUS_STYLES = {
    APPLIED: { label: "Applied", css: "bg-primary" },
    INTERVIEW: { label: "Interview", css: "bg-warning text-dark" },
    SELECTED: { label: "Selected", css: "bg-success" },
    REJECTED: { label: "Rejected", css: "bg-danger" }
};

let jobModal;
let searchTimer;

document.addEventListener("DOMContentLoaded", () => {
    jobModal = new bootstrap.Modal(document.getElementById("jobModal"));

    document.getElementById("addBtn").addEventListener("click", openAddModal);
    document.getElementById("jobForm").addEventListener("submit", saveApplication);
    document.getElementById("statusFilter").addEventListener("change", loadApplications);
    document.getElementById("searchInput").addEventListener("input", () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(loadApplications, 300);
    });

    refreshAll();
});

function refreshAll() {
    loadApplications();
    loadStats();
}

/* ---------- Load data ---------- */

async function loadApplications() {
    const company = document.getElementById("searchInput").value.trim();
    const status = document.getElementById("statusFilter").value;

    const params = new URLSearchParams();
    if (company) params.append("company", company);
    if (status) params.append("status", status);

    try {
        const res = await fetch(`${API_URL}?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to load applications");
        renderTable(await res.json());
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

async function loadStats() {
    try {
        const res = await fetch(`${API_URL}/stats`);
        if (!res.ok) throw new Error("Failed to load statistics");
        const stats = await res.json();
        document.getElementById("statTotal").textContent = stats.total;
        document.getElementById("statApplied").textContent = stats.applied;
        document.getElementById("statInterview").textContent = stats.interview;
        document.getElementById("statSelected").textContent = stats.selected;
        document.getElementById("statRejected").textContent = stats.rejected;
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

/* ---------- Render ---------- */

function renderTable(applications) {
    const body = document.getElementById("tableBody");
    const emptyState = document.getElementById("emptyState");

    if (applications.length === 0) {
        body.innerHTML = "";
        emptyState.classList.remove("d-none");
        return;
    }
    emptyState.classList.add("d-none");

    body.innerHTML = applications.map(app => {
        const style = STATUS_STYLES[app.status];
        const link = app.jobLink && /^https?:\/\//i.test(app.jobLink)
            ? ` <a href="${escapeHtml(app.jobLink)}" target="_blank" rel="noopener" class="ms-1"><i class="bi bi-box-arrow-up-right"></i></a>`
            : "";
        return `
            <tr>
                <td class="company-name">${escapeHtml(app.companyName)}${link}</td>
                <td>${escapeHtml(app.jobTitle)}</td>
                <td class="d-none d-md-table-cell">${escapeHtml(app.location || "-")}</td>
                <td><span class="badge status-badge ${style.css}">${style.label}</span></td>
                <td class="d-none d-md-table-cell">${escapeHtml(app.appliedDate)}</td>
                <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditModal(${app.id})" title="Edit">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteApplication(${app.id})" title="Delete">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>`;
    }).join("");
}

/* ---------- Modal ---------- */

function openAddModal() {
    document.getElementById("jobForm").reset();
    document.getElementById("appId").value = "";
    document.getElementById("appliedDate").value = new Date().toISOString().split("T")[0];
    document.getElementById("modalTitle").textContent = "Add Application";
    hideFormError();
    jobModal.show();
}

async function openEditModal(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        if (!res.ok) throw new Error("Application not found");
        const app = await res.json();

        document.getElementById("appId").value = app.id;
        document.getElementById("companyName").value = app.companyName;
        document.getElementById("jobTitle").value = app.jobTitle;
        document.getElementById("location").value = app.location || "";
        document.getElementById("status").value = app.status;
        document.getElementById("appliedDate").value = app.appliedDate;
        document.getElementById("jobLink").value = app.jobLink || "";
        document.getElementById("notes").value = app.notes || "";
        document.getElementById("modalTitle").textContent = "Edit Application";
        hideFormError();
        jobModal.show();
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

/* ---------- Save & Delete ---------- */

async function saveApplication(event) {
    event.preventDefault();
    hideFormError();

    const id = document.getElementById("appId").value;
    const payload = {
        companyName: document.getElementById("companyName").value.trim(),
        jobTitle: document.getElementById("jobTitle").value.trim(),
        location: document.getElementById("location").value.trim(),
        status: document.getElementById("status").value,
        appliedDate: document.getElementById("appliedDate").value,
        jobLink: document.getElementById("jobLink").value.trim(),
        notes: document.getElementById("notes").value.trim()
    };

    try {
        const res = await fetch(id ? `${API_URL}/${id}` : API_URL, {
            method: id ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            const error = await res.json().catch(() => ({}));
            const details = error.errors
                ? Object.values(error.errors).map(escapeHtml).join("<br>")
                : escapeHtml(error.message || "Something went wrong");
            showFormError(details);
            return;
        }

        jobModal.hide();
        showAlert(id ? "Application updated successfully" : "Application added successfully", "success");
        refreshAll();
    } catch (err) {
        showFormError("Could not reach the server");
    }
}

async function deleteApplication(id) {
    if (!confirm("Are you sure you want to delete this application?")) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete application");
        showAlert("Application deleted", "success");
        refreshAll();
    } catch (err) {
        showAlert(err.message, "danger");
    }
}

/* ---------- Helpers ---------- */

function showAlert(message, type) {
    const box = document.getElementById("alertBox");
    const div = document.createElement("div");
    div.className = `alert alert-${type} alert-dismissible fade show`;
    div.innerHTML = `${escapeHtml(message)}<button type="button" class="btn-close" data-bs-dismiss="alert"></button>`;
    box.appendChild(div);
    setTimeout(() => div.remove(), 3500);
}

function showFormError(html) {
    const el = document.getElementById("formError");
    el.innerHTML = html;
    el.classList.remove("d-none");
}

function hideFormError() {
    document.getElementById("formError").classList.add("d-none");
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
