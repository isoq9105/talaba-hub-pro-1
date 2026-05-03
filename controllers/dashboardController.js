import { readDB } from "../config/db.js";

export function getDashboard(req, res) {
  const db = readDB();

  const userNotes = db.notes.filter(n => n.userId === req.user.id);
  const userTasks = db.tasks.filter(t => t.userId === req.user.id);
  const activeNotes = userNotes.filter(n => !n.archived);
  const archivedNotes = userNotes.filter(n => n.archived);
  const todoTasks = userTasks.filter(t => t.status === "todo");
  const doingTasks = userTasks.filter(t => t.status === "doing");
  const doneTasks = userTasks.filter(t => t.status === "done");

  res.json({
    success: true,
    stats: {
      notes: activeNotes.length,
      archivedNotes: archivedNotes.length,
      tasks: userTasks.length,
      todoTasks: todoTasks.length,
      doingTasks: doingTasks.length,
      doneTasks: doneTasks.length,
      events: db.events.length,
      users: db.users.length
    },
    chart: {
      labels: ["Notes", "Archive", "Todo", "Doing", "Done", "Events"],
      values: [
        activeNotes.length,
        archivedNotes.length,
        todoTasks.length,
        doingTasks.length,
        doneTasks.length,
        db.events.length
      ]
    }
  });
}
