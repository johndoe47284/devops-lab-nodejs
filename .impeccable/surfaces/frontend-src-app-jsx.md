---
version: 1
slug: "frontend-src-app-jsx"
primary_target: "frontend/src/App.jsx"
related_targets: ["frontend/src"]
---

# TaskFlow frontend (Lab 8)

Scope: the whole React + Vite frontend in `frontend/` (routes: projects list, project board, dashboard). Mode: Operate.
Audience and job: the lab evaluator watching a live demo, and the student presenting it; prove the React app performs real CRUD against the TaskFlow API.
Constraints: English UI; projects (list, create, delete), task board (create, status menu, delete), dashboard; no comments UI; no drag-and-drop; Lab 8 requirements (components, props, state, controlled forms, React Router, PropTypes, custom hook, Vite proxy).

## Direction contract

THESIS: Every task is an index card filed behind its status tab; the board is a card-catalogue drawer opened flat. Refuses the category default of grey column wells, rounded cards and status pills.

OWN-WORLD: Steel-cabinet green shell (#24443a) over a cool grey-blue ground (#eef1f4). White index cards with a one-pixel red header rule under the title and faint blue ruled lines. Status = card-stock colour, and colour means status only: blue #3d6fb6 to do, rust #a8571a in progress, green #2f7a48 done; red #c8382c only for the header rule and overdue. One-pixel rules, no radius anywhere, tabular right-aligned numbers. Atkinson Hyperlegible for everything, ui-monospace only for card ids.

STORY: The evaluator sees two seeded projects, opens one, adds a task, moves it through the three tabs with the status menu, deletes it, then reads the dashboard update. Every action is the API's answer, errors shown verbatim.

FIRST VIEWPORT: 64px cabinet-green bar (TaskFlow, Projects, Dashboard). Project page: name at 34px with "Project n · k tasks" above it, the add-task form on the right. Below, three equal columns, each headed by a protruding coloured tab with its count; cards stack inside a pale drawer edged in the tab colour.

FORM: Card Catalogue, position 6 of 7 on the grounded list (1 Métro lines, 2 Swiss poster grid, 3 SNCF departure board, 4 printed timetable, 5 squared lab notebook, 6 card catalogue, 7 post-it wall). seed:0c7302f2ea33bc61. Raises: numbers right-aligned tight to the edge (Mixtape J-card); one-pixel rules, no radius, three ink values (Centre-rail Reference); colour reserved by job (Orienteering Map); dashboard by scale contrast alone, big numerals, no stat boxes (Type Specimen). Signature move: protruding card-stock tab dividers heading each status column and each dashboard figure. Motion: a new or moved card slides into its drawer (150ms), off under reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
