/** Task statuses in board order, with the labels the interface shows. */
export const STATUSES = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' }
]

/** Same rule as the API's dashboard: unfinished and due before now. */
export function isOverdue (task, now = new Date()) {
  return task.status !== 'done' && Boolean(task.dueDate) && new Date(task.dueDate) < now
}

/** Count tasks per status: { todo, in_progress, done }. */
export function countByStatus (tasks) {
  const counts = Object.fromEntries(STATUSES.map(s => [s.value, 0]))
  for (const task of tasks) counts[task.status] += 1
  return counts
}
