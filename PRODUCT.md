# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite (JavaScript), in `frontend/`, as required by Lab Session 8 (ESILV, Software Engineering & Development, "Build the React Frontend of your MERN Application"). React Router for navigation, PropTypes on components, a custom hook for API calls. The backend stays the existing Express API at the repository root; it is not moved to `backend/` because CI and the Vercel deployment depend on its location. Deployed on Vercel alongside the API.

## Users

The evaluator of the DevOps / Software Engineering lab (teacher or grader) during the lab demonstration, and the student team presenting it. The job: show, in a few minutes, that the frontend talks to the TaskFlow API end to end (read, create, update, delete).

## Product Purpose

TaskFlow is a small team task manager: projects contain tasks that move through `todo`, `in_progress` and `done`. This frontend exists to demonstrate the API and the Lab 8 React requirements working together. Success: every demonstrated action hits the real API and the result shows immediately, with no dead ends or broken states during the demo.

## Operating Context

Shown live during an evaluation, on a laptop or projector, at the production Vercel URL or locally (`npm run dev` in `frontend/` with the Vite proxy to the API on port 3000). The API stores its data in a local MongoDB (`npm run dev:all` starts it with the API and the frontend): what the demo writes persists. A new database starts with the seed data (2 projects, 4 tasks).

## Capabilities and Constraints

In scope (confirmed):
- Projects: list, create, delete.
- Tasks of a project: board in three columns (todo / in progress / done); create a task; change its status with a status menu on each card (no drag-and-drop); delete a task.
- Dashboard: task counts by status, overdue tasks, completion rate, overall and per project (`GET /api/dashboard`).

Out of scope (confirmed): comments UI.

Constraints: interface language is English (matches the lab handout and the API's error messages, which are shown as-is). Keep it very simple and functional, nothing superfluous. Task fields: title, description, status, assignee (or none), due date (or none). API validation errors are returned as `{ error: true, message }`.

## Evidence on Hand

Seed data in `src/data/store.js` (projects "TaskFlow MVP" and "Marketing website", four tasks). Lab handout: `~/Downloads/TP8.pdf` (not in the repo). No logo, brand assets or screenshots exist; none must be invented.

## Product Principles

- Every action is real: it calls the API and reflects the API's answer, including its error messages.
- Demo-proof: loading, empty and error states are always visible and never leave a blank screen.
- Nothing superfluous: a feature that does not demonstrate the API or a Lab 8 requirement does not ship.
- Readable from the back of a room: status and counts are understandable at a glance.
