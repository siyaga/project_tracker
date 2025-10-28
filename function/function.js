function calculateProjectStatus(tasks) {
  if (!tasks || tasks.length === 0) return "Draft";

  if (tasks.every((task) => task.status === "Done")) return "Done";
  if (tasks.some((task) => task.status === "In Progress")) return "In Progress";

  if (
    tasks.every((task) => task.status === "Draft" || task.status === "Done")
  ) {
    if (tasks.some((task) => task.status === "Draft")) return "Draft";
  }

  return "Draft";
}

function calculateCompletionProgress(tasks) {
  if (!tasks || tasks.length === 0) return 0;

  const totalBobot = tasks.reduce((sum, task) => sum + task.bobot, 0);
  if (totalBobot === 0) return 0;

  const doneBobot = tasks
    .filter((task) => task.status === "Done")
    .reduce((sum, task) => sum + task.bobot, 0);

  return Math.round((doneBobot / totalBobot) * 100);
}

function updateProjectCalculations(project, allTasks) {
  const relevantTasks = allTasks.filter(
    (task) => task.idProject === project.id
  );
  project.status = calculateProjectStatus(relevantTasks);
  project.completionProgress = calculateCompletionProgress(relevantTasks);
}

module.exports = {
  updateProjectCalculations,
};
