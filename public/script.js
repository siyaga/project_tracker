const API_URL = "/api";

document.addEventListener("DOMContentLoaded", () => {
  const projectsListDiv = document.getElementById("projects-list");
  const slidePanelEl = document.getElementById("slide-panel");
  const panelTitleEl = document.getElementById("panel-title");
  const panelContentEl = document.getElementById("panel-content");
  const addProjectBtn = document.getElementById("add-project-btn");

  // Template
  const projectTemplate = document.getElementById("project-card-template");
  const taskTemplate = document.getElementById("task-item-template");

  const bsOffcanvas = new bootstrap.Offcanvas(slidePanelEl);

  slidePanelEl.addEventListener("hidden.bs.offcanvas", () => {
    panelContentEl.innerHTML = "";
  });

  async function renderProjects(projects) {
    // Clear List
    projectsListDiv.innerHTML = "";
    console.log("Mulai me-render project...", projects);

    projects.forEach((project) => {
      const projectCol = projectTemplate.content.cloneNode(true);
      const projectCard = projectCol.querySelector(".project-card");
      projectCard.dataset.id = project.id; // Store the ID on the element

      // Project Data
      projectCard.querySelector(".project-name").textContent =
        project.namaProject; // Match 'namaProject' from API

      //STATUS RENDER CHANGE
      const statusEl = projectCard.querySelector(".project-status");
      statusEl.textContent = project.status;
      // Reset classes & add the new one based on status
      statusEl.className = "project-status badge"; // Reset
      if (project.status === "Done") {
        statusEl.classList.add("text-bg-success");
      } else if (project.status === "In Progress") {
        statusEl.classList.add("text-bg-warning");
      } else {
        statusEl.classList.add("text-bg-secondary"); // Default (Draft, etc.)
      }

      // PROGRESS BAR RENDER CHANGE
      const progressPercent = Math.round(project.completionProgress);
      const progressBar = projectCard.querySelector(".progress-bar");
      const progressText = projectCard.querySelector(".project-progress-text");
      const progressContainer = projectCard.querySelector(".progress");

      progressText.textContent = `${progressPercent}% Complete`;
      progressBar.style.width = `${progressPercent}%`;
      progressContainer.setAttribute("aria-valuenow", progressPercent);

      // Render tasks
      const taskListUl = projectCard.querySelector(".task-list");
      // Make sure project.tasks exists before looping
      if (project.tasks && project.tasks.length > 0) {
        project.tasks.forEach((task) => {
          const taskItem = renderTask(task);
          taskListUl.appendChild(taskItem);
        });
      } else {
        // Show a message if there are no tasks
        const noTaskItem = document.createElement("li");
        noTaskItem.className = "list-group-item px-0 text-muted fst-italic";
        noTaskItem.textContent = "No tasks yet";
        taskListUl.appendChild(noTaskItem);
      }

      // Add project card to list
      projectsListDiv.appendChild(projectCol);
    });
  }

  function renderTask(task) {
    const taskItem = taskTemplate.content.cloneNode(true).firstElementChild;
    taskItem.dataset.id = task.id;
    taskItem.dataset.projectId = task.idProject; // Find and match 'idProject'

    taskItem.querySelector(
      ".task-name"
    ).textContent = `${task.nama} (Weight: ${task.bobot})`; // Find and match 'nama' & 'bobot'
    taskItem.querySelector(".task-status-select").value = task.status;

    return taskItem;
  }

  async function loadProjects() {
    try {
      const response = await fetch(`${API_URL}/projects`);
      const projects = await response.json();

      console.log("Data berhasil di-fetch dari API:", projects);

      renderProjects(projects);
    } catch (error) {
      console.error("Error loading projects:", error);
    }
  }

  async function createProject(name) {
    try {
      const response = await fetch(`${API_URL}/projects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      await response.json();
      loadProjects();
      bsOffcanvas.hide(); // CLOSE PANEL CHANGE
    } catch (error) {
      console.error("Error creating project:", error);
    }
  }

  async function createTask(projectId, name, bobot) {
    try {
      const response = await fetch(`${API_URL}/project/${projectId}/tasks`, {
        // URL from your 'index.js'
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bobot: parseInt(bobot) }),
      });
      await response.json();
      loadProjects(); // Reload all projects
      bsOffcanvas.hide(); // CLOSE PANEL CHANGE
    } catch (error) {
      console.error("Error creating task:", error);
    }
  }

  async function updateTaskStatus(taskId, newStatus) {
    try {
      const response = await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      await response.json();
      loadProjects(); // Reload all projects
    } catch (error) {
      console.error("Error updating task status:", error);
    }
  }

  async function deleteTask(taskId) {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await fetch(`${API_URL}/tasks/${taskId}`, { method: "DELETE" });
      loadProjects(); // Reload all projects
    } catch (error) {
      console.error("Error deleting task:", error);
    }
  }

  async function showAddProjectForm() {
    panelTitleEl.textContent = "Add New Project";
    // --- 5. FORM HTML CHANGE (Bootstrap Classes) ---
    panelContentEl.innerHTML = `
        <form id="project-form">
            <div class="mb-3">
                <label for="project-name" class="form-label">Project Name</label>
                <input type="text" id="project-name" name="name" class="form-control" required>
            </div>
            <button type="submit" class="btn btn-primary w-100">Save</button>
        </form>
    `;
    bsOffcanvas.show(); // --- 4. OPEN PANEL CHANGE ---

    // Add event listener to the newly created form
    document.getElementById("project-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = e.target.elements.name.value;
      createProject(name);
    });
  }

  async function showAddTaskForm(projectId) {
    panelTitleEl.textContent = "Add New Task";
    // --- 5. FORM HTML CHANGE (Bootstrap Classes) ---
    panelContentEl.innerHTML = `
        <form id="task-form" data-project-id="${projectId}">
            <div class="mb-3">
                <label for="task-name" class="form-label">Task Name</label>
                <input type="text" id="task-name" name="name" class="form-control" required>
            </div>
            <div class="mb-3">
                <label for="task-bobot" class="form-label">Weight</label>
                <input type="number" id="task-bobot" name="bobot" class="form-control" value="1" min="1" required>
            </div>
            <button type="submit" class="btn btn-primary w-100">Save</button>
        </form>
    `;
    bsOffcanvas.show(); // OPEN PANEL CHANGE

    // Add event listener to the newly created form
    document.getElementById("task-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = e.target.elements.name.value;
      const bobot = e.target.elements.bobot.value;
      const projectId = e.target.dataset.projectId;
      createTask(projectId, name, bobot);
    });
  }

  // =================================================================
  // EVENT LISTENERS
  // =================================================================

  // Home Page Load Event
  loadProjects();

  // Add Project Button
  addProjectBtn.addEventListener("click", showAddProjectForm);

  // Event delegation for buttons in list
  projectsListDiv.addEventListener("click", (e) => {
    if (e.target.classList.contains("add-task-btn")) {
      const projectCard = e.target.closest(".project-card");
      const projectId = projectCard.dataset.id;
      showAddTaskForm(projectId);
    }

    // Click 'Delete Task' Button
    if (e.target.classList.contains("delete-task-btn")) {
      const taskItem = e.target.closest(".task-item");
      const taskId = taskItem.dataset.id;
      deleteTask(taskId);
    }
  });

  // Event delegation for task status change
  projectsListDiv.addEventListener("change", (e) => {
    if (e.target.classList.contains("task-status-select")) {
      const taskItem = e.target.closest(".task-item");
      const taskId = taskItem.dataset.id;
      const newStatus = e.target.value;
      updateTaskStatus(taskId, newStatus);
    }
  });
});
