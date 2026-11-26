
/*
    IT SUPPORT DESK
    Main Application File

    Responsible for:
    - Displaying records
    - Updating dashboard statistics
    - Creating records
    - Viewing records
    - Editing records
    - Deleting records
    - Searching records
    - Filtering records
*/


import { recordService } from "./data.js";


/* =========================================
   1. SELECT HTML ELEMENTS
========================================= */

const ticketForm = document.getElementById("ticket-form");

const titleInput = document.getElementById("title");

const categoryInput = document.getElementById("category");

const descriptionInput = document.getElementById("description");

const statusInput = document.getElementById("status");

const submitButton = document.getElementById("submit-button");

const cancelEditButton = document.getElementById("cancel-edit");

const formHeading = document.getElementById("form-heading");

const messageElement = document.getElementById("message");

const recordsBody = document.getElementById("records-body");

const searchInput = document.getElementById("search");

const statusFilter = document.getElementById("filter-status");

const recordCount = document.getElementById("record-count");


/* DASHBOARD ELEMENTS */

const totalCount = document.getElementById("total-count");

const pendingCount = document.getElementById("pending-count");

const progressCount = document.getElementById("progress-count");

const completedCount = document.getElementById("completed-count");

const completionRate = document.getElementById("completion-rate");

const completionBar = document.getElementById("completion-bar");

const completionProgress = document.getElementById("completion-progress");


/* DIALOG ELEMENTS */

const recordDialog = document.getElementById("record-dialog");

const closeDialogButton = document.getElementById("close-dialog");

const viewId = document.getElementById("view-id");

const viewReference = document.getElementById("view-reference");

const viewTitle = document.getElementById("view-title");

const viewCategory = document.getElementById("view-category");

const viewDescription = document.getElementById("view-description");

const viewStatus = document.getElementById("view-status");


/* =========================================
   2. APPLICATION STATE
========================================= */

let currentRecords = [];

let editingRecordId = null;


/* =========================================
   3. TICKET REFERENCE GENERATOR
========================================= */

function generateTicketReference(id) {

    return `LTS-${String(id).padStart(4, "0")}`;

}


/* =========================================
   4. DISPLAY MESSAGES
========================================= */

function showMessage(message, type = "success") {

    messageElement.textContent = message;

    messageElement.className = `message ${type}`;

    messageElement.hidden = false;

}


function hideMessage() {

    messageElement.textContent = "";

    messageElement.hidden = true;

    messageElement.className = "message";

}


/* =========================================
   5. GET FORM DATA
========================================= */

function getFormData() {

    return {

        title: titleInput.value.trim(),

        category: categoryInput.value.trim(),

        description: descriptionInput.value.trim(),

        status: statusInput.value.trim()

    };

}


/* =========================================
   6. VALIDATE RECORD
========================================= */

function validateRecord(record) {

    const validStatuses = [
        "Pending",
        "In progress",
        "Completed"
    ];


    if (
        record.title.length < 3 ||
        record.title.length > 80
    ) {

        return "Title must contain between 3 and 80 characters.";

    }


    if (
        record.category.length < 2 ||
        record.category.length > 40
    ) {

        return "Category must contain between 2 and 40 characters.";

    }


    if (
        record.description.length < 5 ||
        record.description.length > 300
    ) {

        return "Description must contain between 5 and 300 characters.";

    }


    if (!validStatuses.includes(record.status)) {

        return "Please select a valid ticket status.";

    }


    return null;

}


/* =========================================
   7. UPDATE DASHBOARD
========================================= */

function updateDashboard(records) {

    const total = records.length;


    const pending = records.filter(
        record => record.status === "Pending"
    ).length;


    const inProgress = records.filter(
        record => record.status === "In progress"
    ).length;


    const completed = records.filter(
        record => record.status === "Completed"
    ).length;


    const rate = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    /* Update all four original dashboard cards */

    totalCount.textContent = total;

    pendingCount.textContent = pending;

    progressCount.textContent = inProgress;

    completedCount.textContent = completed;


    /* Update completion rate */

    completionRate.textContent = `${rate}%`;

    completionBar.style.width = `${rate}%`;

    completionProgress.textContent =
        `${completed} of ${total} tickets completed`;

}


/* =========================================
   8. GET STATUS CSS CLASS
========================================= */

function getStatusClass(status) {

    if (status === "Pending") {
        return "status-pending";
    }

    if (status === "In progress") {
        return "status-progress";
    }

    if (status === "Completed") {
        return "status-completed";
    }

    return "";

}


/* =========================================
   9. CREATE TABLE CELL
========================================= */

function createCell(value) {

    const cell = document.createElement("td");

    cell.textContent = value;

    return cell;

}


/* =========================================
   10. CREATE ACTION BUTTON
========================================= */

function createActionButton(label, className, action, id) {

    const button = document.createElement("button");

    button.type = "button";

    button.textContent = label;

    button.className = `action-button ${className}`;

    button.dataset.action = action;

    button.dataset.id = id;

    return button;

}


/* =========================================
   11. RENDER RECORDS
========================================= */

function renderRecords(records) {

    recordsBody.innerHTML = "";


    /* Update record count */

    recordCount.textContent =
        `${records.length} ${records.length === 1 ? "record" : "records"}`;


    /* Display empty message */

    if (records.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 6;

        cell.className = "empty-message";

        cell.textContent =
            currentRecords.length === 0
                ? "No support tickets available. Create your first ticket."
                : "No tickets match your search or filter.";

        row.appendChild(cell);

        recordsBody.appendChild(row);

        return;

    }


    /* Display each record */

    records.forEach(record => {

        const row = document.createElement("tr");


        /* ID */

        row.appendChild(
            createCell(record.id)
        );


        /* Ticket Reference */

        row.appendChild(
            createCell(generateTicketReference(record.id))
        );


        /* Title */

        row.appendChild(
            createCell(record.title)
        );


        /* Category */

        row.appendChild(
            createCell(record.category)
        );


        /* Status */

        const statusCell = document.createElement("td");

        const statusBadge = document.createElement("span");

        statusBadge.className =
            `status-badge ${getStatusClass(record.status)}`;

        statusBadge.textContent = record.status;

        statusCell.appendChild(statusBadge);

        row.appendChild(statusCell);


        /* Actions */

        const actionsCell = document.createElement("td");

        const actionContainer = document.createElement("div");

        actionContainer.className = "action-buttons";


        const viewButton = createActionButton(
            "View",
            "view-button",
            "view",
            record.id
        );


        const editButton = createActionButton(
            "Edit",
            "edit-button",
            "edit",
            record.id
        );


        const deleteButton = createActionButton(
            "Delete",
            "delete-button",
            "delete",
            record.id
        );


        actionContainer.append(
            viewButton,
            editButton,
            deleteButton
        );


        actionsCell.appendChild(actionContainer);

        row.appendChild(actionsCell);


        recordsBody.appendChild(row);

    });

}


/* =========================================
   12. APPLY SEARCH AND FILTER
========================================= */

function applyFilters() {

    const searchTerm = searchInput.value
        .trim()
        .toLowerCase();


    const selectedStatus = statusFilter.value;


    const filteredRecords = currentRecords.filter(record => {

        const matchesTitle = record.title
            .toLowerCase()
            .includes(searchTerm);


        const matchesStatus =
            selectedStatus === "All" ||
            record.status === selectedStatus;


        return matchesTitle && matchesStatus;

    });


    renderRecords(filteredRecords);

}


/* =========================================
   13. LOAD RECORDS
========================================= */

async function loadRecords() {

    try {

        currentRecords = await recordService.list();

        updateDashboard(currentRecords);

        applyFilters();

    } catch (error) {

        console.error("Error loading records:", error);

        showMessage(
            "Unable to load support tickets. Check that the backend server is running."
        );

    }

}


/* =========================================
   14. RESET FORM
========================================= */

function resetForm() {

    ticketForm.reset();

    editingRecordId = null;

    formHeading.textContent = "Create New Ticket";

    submitButton.textContent = "Create Ticket";

    cancelEditButton.hidden = true;

    statusInput.value = "Pending";

}


/* =========================================
   15. CREATE OR UPDATE RECORD
========================================= */

ticketForm.addEventListener("submit", async event => {

    event.preventDefault();

    hideMessage();


    const recordData = getFormData();


    /* Validate the submitted information */

    const validationError = validateRecord(recordData);


    if (validationError) {

        showMessage(validationError, "error");

        return;

    }


    try {

        if (editingRecordId !== null) {

            /* UPDATE EXISTING RECORD */

            await recordService.update(
                editingRecordId,
                recordData
            );

            showMessage(
                "Support ticket updated successfully."
            );

        } else {

            /* CREATE NEW RECORD */

            await recordService.create(recordData);

            showMessage(
                "New support ticket created successfully."
            );

        }


        resetForm();

        await loadRecords();

    } catch (error) {

        console.error("Error saving record:", error);

        showMessage(
            "An error occurred while saving the support ticket.",
            "error"
        );

    }

});


/* =========================================
   16. VIEW RECORD
========================================= */

async function viewRecord(id) {

    try {

        const record = await recordService.get(id);


        if (!record) {

            showMessage("Support ticket not found.", "error");

            return;

        }


        viewId.textContent = record.id;

        viewReference.textContent =
            generateTicketReference(record.id);

        viewTitle.textContent = record.title;

        viewCategory.textContent = record.category;

        viewDescription.textContent = record.description;

        viewStatus.textContent = record.status;


        recordDialog.showModal();

    } catch (error) {

        console.error("Error viewing record:", error);

        showMessage(
            "Unable to display the selected ticket.",
            "error"
        );

    }

}


/* =========================================
   17. EDIT RECORD
========================================= */

async function editRecord(id) {

    try {

        const record = await recordService.get(id);


        if (!record) {

            showMessage("Support ticket not found.", "error");

            return;

        }


        editingRecordId = record.id;


        titleInput.value = record.title;

        categoryInput.value = record.category;

        descriptionInput.value = record.description;

        statusInput.value = record.status;


        formHeading.textContent = "Update Support Ticket";

        submitButton.textContent = "Save Changes";

        cancelEditButton.hidden = false;


        hideMessage();


        ticketForm.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });


        titleInput.focus();

    } catch (error) {

        console.error("Error editing record:", error);

        showMessage(
            "Unable to edit the selected ticket.",
            "error"
        );

    }

}


/* =========================================
   18. DELETE RECORD
========================================= */

async function deleteRecord(id) {

    const record = await recordService.get(id);


    if (!record) {

        showMessage("Support ticket not found.", "error");

        return;

    }


    const confirmed = window.confirm(
        `Are you sure you want to delete ticket ${generateTicketReference(id)}?\n\nTitle: ${record.title}`
    );


    if (!confirmed) {

        return;

    }


    try {

        const removed = await recordService.remove(id);


        if (removed) {

            if (editingRecordId === Number(id)) {
                resetForm();
            }

            showMessage(
                "Support ticket deleted successfully."
            );

            await loadRecords();

        } else {

            showMessage(
                "The selected support ticket could not be deleted.",
                "error"
            );

        }

    } catch (error) {

        console.error("Error deleting record:", error);

        showMessage(
            "An error occurred while deleting the ticket.",
            "error"
        );

    }

}


/* =========================================
   19. TABLE ACTION EVENTS
========================================= */

recordsBody.addEventListener("click", async event => {

    const button = event.target.closest("button[data-action]");


    if (!button) {
        return;
    }


    const action = button.dataset.action;

    const id = Number(button.dataset.id);


    if (action === "view") {

        await viewRecord(id);

    }


    if (action === "edit") {

        await editRecord(id);

    }


    if (action === "delete") {

        await deleteRecord(id);

    }

});


/* =========================================
   20. SEARCH EVENTS
========================================= */

searchInput.addEventListener("input", () => {

    applyFilters();

});


/* =========================================
   21. STATUS FILTER EVENT
========================================= */

statusFilter.addEventListener("change", () => {

    applyFilters();

});


/* =========================================
   22. CANCEL EDITING
========================================= */

cancelEditButton.addEventListener("click", () => {

    resetForm();

    hideMessage();

});


/* =========================================
   23. CLOSE VIEW DIALOG
========================================= */

closeDialogButton.addEventListener("click", () => {

    recordDialog.close();

});


/* =========================================
   24. INITIALISE APPLICATION
========================================= */

async function initializeApplication() {

    resetForm();

    await loadRecords();

}


/* Start the application */

initializeApplication();
