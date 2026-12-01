/**
 * Request body validation shared by the TaskFlow routes (DEVOPS-22).
 * These checks used to live inside the route files, where they could only be
 * tested through HTTP. As pure functions they get their own unit tests.
 *
 * Every function returns an error message (string) when the value is rejected,
 * or null when it is valid. Checks that need the store (unique project name)
 * stay in the routes.
 */
import { isNonEmptyString, TASK_STATUSES } from '../data/store.js'

export const MAX_COMMENT_LENGTH = 2000

/** Check one editable field of a task (PATCH and PUT /api/tasks/:id). */
export function validateTaskField (field, value) {
  switch (field) {
    case 'title':
      return isNonEmptyString(value) ? null : 'title must be a non-empty string'
    case 'description':
      return typeof value === 'string' ? null : 'description must be a string'
    case 'status':
      return TASK_STATUSES.includes(value) ? null : `status must be one of: ${TASK_STATUSES.join(', ')}`
    case 'assignee':
      return value === null || isNonEmptyString(value) ? null : 'assignee must be a non-empty string or null'
    case 'dueDate':
      return value === null || !Number.isNaN(Date.parse(value)) ? null : 'dueDate must be a valid date or null'
    default:
      return `${field} is not an editable field`
  }
}

/** Check the fields of a project body (POST and PUT /api/projects). */
export function validateProjectFields ({ name, description }) {
  if (!isNonEmptyString(name)) return 'Missing required field: name'
  if (typeof description !== 'string') return 'description must be a string'
  return null
}

/** Check a comment body { author, content } (POST and PUT comments). */
export function validateComment ({ author, content }) {
  if (!isNonEmptyString(author) || !isNonEmptyString(content)) {
    return 'Missing required fields: author, content'
  }
  if (content.length > MAX_COMMENT_LENGTH) {
    return `content must be at most ${MAX_COMMENT_LENGTH} characters`
  }
  return null
}
