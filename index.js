const express = require("express");
const path = require("path");
const { updateProjectCalculations } = require("./function/function");
const app = express();
const PORT = process.env.PORT || 3000;

let db = {
  projects: [
    {
      id: 1,
      namaProject: "E-commerce Web App",
      status: "In Progress",
      completionProgress: 45,
    },
    {
      id: 2,
      namaProject: "Internal CRM System",
      status: "Done",
      completionProgress: 100,
    },
    {
      id: 3,
      namaProject: "Event Landing Page",
      status: "Draft",
      completionProgress: 10,
    },
  ],
  tasks: [
    {
      id: 101,
      idProject: 1,
      nama: "Homepage UI/UX Design",
      status: "Done",
      bobot: 2,
    },
    {
      id: 102,
      idProject: 1,
      nama: "Setup API Gateway",
      status: "In Progress",
      bobot: 3,
    },
    {
      id: 103,
      idProject: 1,
      nama: "Implement Payment",
      status: "Draft",
      bobot: 5,
    },
  ],
};

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let nextProjectId = 4;
let nextTaskId = 107;

app.get("/api/projects", (req, res) => {
  const projectsWithTasks = db.projects.map((project) => {
    updateProjectCalculations(project, db.tasks);

    const tasks = db.tasks.filter((task) => task.idProject === project.id);
    return {
      ...project,
      tasks: tasks,
    };
  });
  // db.projects.forEach(updateProjectCalculations);
  res.json(projectsWithTasks);
});

app.get("/api/tasks", (req, res) => {
  const { idProject } = req.query;

  if (idProject) {
    const filteredTasks = db.tasks.filter(
      (task) => task.idProject == idProject
    );
    return res.json(filteredTasks);
  }

  res.json(db.tasks);
});

// GET: Mendapatkan task spesifik berdasarkan ID Project
app.get("/api/tasks/:projectId", (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const tasks = db.tasks.filter((task) => task.idProject === projectId);

  if (tasks.length > 0) {
    res.json(tasks);
  } else {
    res.status(404).json({ message: "Task not found on this project" });
  }
});

app.post("/api/project/:projectid/tasks", (req, res) => {
  const projectId = parseInt(req.params.projectid);
  const { name, bobot } = req.body;

  if (!name || bobot === undefined) {
    return res.status(400).json({ message: "Task Name and bobot is required" }); // 400 Bad Request is better than 404
  }

  const project = db.projects.find((p) => p.id === projectId); // Use db.projects
  if (!project) {
    return res.status(404).json({ message: "Project not found" }); // Added 'return'
  }

  const newTask = {
    id: nextTaskId++,
    idProject: projectId,
    nama: name,
    status: "In Progress", // Default status
    bobot: parseInt(bobot), // Typo perseInt
  };

  db.tasks.push(newTask); // Add to global db.tasks, not project.task
  updateProjectCalculations(project, db.tasks);
  res.status(201).json(newTask);
});

app.post("/api/projects", (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: "Project name is required" });
  }

  const newProject = {
    id: nextProjectId++,
    namaProject: name,
    status: "In Progress",
    completionProgress: 0,
  };

  db.projects.push(newProject);
  res.status(201).json(newProject);
});

app.put("/api/projects/:projectId", (req, res) => {
  const projectId = parseInt(req.params.projectId);
  const { name } = req.body;

  const project = db.projects.find((p) => p.id === projectId);

  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }
  if (name) {
    project.namaProject = name;
  }
  res.json(project);
});

app.put("/api/tasks/:taskId", (req, res) => {
  const taskId = parseInt(req.params.taskId);
  const { name, bobot, status } = req.body;
  // Find task directly in db.tasks
  const foundTask = db.tasks.find((t) => t.id === taskId);

  if (!foundTask) {
    return res.status(404).json({ message: "Task not found" });
  }
  // Find the parent project
  const parentProject = db.projects.find((p) => p.id === foundTask.idProject);

  if (name !== undefined) foundTask.nama = name;
  if (status !== undefined) foundTask.status = status;
  if (bobot !== undefined) foundTask.bobot = parseInt(bobot);

  if (parentProject) {
    updateProjectCalculations(parentProject, db.tasks);
  }

  res.json(foundTask);
});

app.delete("/api/projects/:projectId", (req, res) => {
  const projectId = parseInt(req.params.projectId);
  db.projects = db.projects.filter((p) => p.id !== projectId);
  db.tasks = db.tasks.filter((t) => t.idProject !== projectId);
  res.status(204).send();
});

app.delete("/api/tasks/:taskId", (req, res) => {
  const taskId = parseInt(req.params.taskId);
  const taskIndex = db.tasks.findIndex((t) => t.id === taskId);
  if (taskIndex === -1) {
    return res.status(404).json({ message: "Task not found" });
  }
  db.tasks.splice(taskIndex, 1);
  res.status(204).send();
});

// --- Server Start ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
