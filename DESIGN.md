---
name: TaskFlow
description: A small team task manager filed like a card catalogue, every task an index card behind its status tab.
colors:
  cabinet: "#24443a"
  cabinet-deep: "#182f28"
  cabinet-ink: "#cfe0d8"
  ground: "#eef1f4"
  drawer: "#e3e8ee"
  card: "#ffffff"
  ink: "#1d2330"
  ink-2: "#4a5263"
  rule: "#c9d0da"
  field: "#7b8597"
  ruling: "#d6e4f3"
  red: "#c8382c"
  red-deep: "#a32c22"
  todo: "#3d6fb6"
  in-progress: "#a8571a"
  done: "#2f7a48"
typography:
  figure:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "clamp(44px, 5vw, 72px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  headline:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.25
  card-title:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Atkinson Hyperlegible, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.5
  card-id:
    fontFamily: "ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "32px"
rounded:
  none: "0px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
  4xl: "64px"
  card-line: "32px"
components:
  topbar:
    backgroundColor: "{colors.cabinet}"
    textColor: "{colors.card}"
    height: "64px"
  button-primary:
    backgroundColor: "{colors.cabinet}"
    textColor: "{colors.card}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.cabinet-deep}"
  button-quiet:
    backgroundColor: "transparent"
    textColor: "{colors.cabinet}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  button-quiet-hover:
    backgroundColor: "{colors.card}"
    textColor: "{colors.cabinet-deep}"
  button-danger:
    backgroundColor: "{colors.red}"
    textColor: "{colors.card}"
    rounded: "{rounded.none}"
    padding: "0 14px"
    height: "36px"
  button-danger-hover:
    backgroundColor: "{colors.red-deep}"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 12px"
    height: "44px"
  index-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "12px 16px 4px"
  drawer:
    backgroundColor: "{colors.drawer}"
    rounded: "{rounded.none}"
    padding: "16px"
  tab-column:
    textColor: "{colors.card}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 18px 8px"
  notice:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "16px 20px"
---

# Design System: TaskFlow

## Overview

**Creative North Star: "The Card Catalogue"**

Every task is a white index card filed in a drawer behind a card-stock tab, and the whole application sits inside a steel cabinet painted institutional green. The board is a catalogue drawer opened flat: three equal drawers, each headed by a protruding coloured tab carrying its status name and count. Cards carry the marks of real catalogue stock: a red rule under the heading and faint blue ruled lines that the details sit on.

The system is flat, ruled and square. Depth comes from paper on paper (white card on pale drawer on cool grey ground), never from shadow. Structure is drawn with one-pixel rules and four-pixel tone edges; nothing is rounded. Colour is rationed by job: the three card-stock tones name a status and do nothing else, red marks the card's header rule and anything that is wrong (overdue, errors, destructive confirmation), and the cabinet green owns the shell and every neutral action.

Density is moderate and legible from the back of a room: one typeface, Atkinson Hyperlegible, at generous sizes, with tabular figures wherever numbers are compared.

**Key Characteristics:**
- Card-stock tab dividers head every status column, dashboard figure and project count.
- White index cards with a one-pixel red header rule and 32px blue ruling.
- Steel-cabinet green shell; cool grey-blue ground; pale drawer wells.
- One-pixel rules, square corners everywhere, no shadows.
- One family (Atkinson Hyperlegible) for all text; monospace only for card ids.
- Tabular numerals; numbers right-aligned in tables, counts and due dates.

## Colors

A cool, institutional paper-and-steel palette where colour carries meaning, never decoration.

### Primary
- **Steel Cabinet Green** (cabinet): the 64px top bar, primary buttons, quiet-button text, link hover, focus outlines and the text caret. The colour of the furniture, not of any status.
- **Deep Cabinet** (cabinet-deep): hover state of primary and quiet buttons.
- **Cabinet Label Ink** (cabinet-ink): inactive navigation links on the green bar.

### Status card stock
- **Catalogue Blue** (todo): To do.
- **Rust Card** (in-progress): In progress.
- **Ledger Green** (done): Done.

Each tone appears only as a tab fill, a four-pixel drawer or figure edge, a three-pixel count edge, or a 10px table key square. Text set on a tone is always white.

### Alarm
- **Catalogue Red** (red): the one-pixel header rule under every card and project title; overdue dates, the overdue figure and overdue table cells; error notices and form errors; the destructive confirm button; delete-link hover.
- **Deep Red** (red-deep): hover state of the destructive button only.

### Neutral
- **Card White** (card): index cards, inputs, notices, the project list and tables; text on every tone.
- **Cool Ground** (ground): page background and scrollbar track.
- **Drawer Grey** (drawer): the well a column of cards sits in.
- **Catalogue Ink** (ink): body text and headings; the neutral figure tab ("Completed").
- **Faded Ink** (ink-2): secondary text, field labels, descriptions, table headers, card ids, empty states.
- **Rule Grey** (rule): one-pixel borders on cards, lists, tables and notices.
- **Field Steel** (field): input and select borders, scrollbar thumb.
- **Ruling Blue** (ruling): the ruled lines on cards and the text selection.

### Named Rules
**The Status-Only Rule.** The three card-stock tones mean status and nothing else. A new surface never uses blue, rust or green as an accent, a link or a button.

**The Red Means Rule-or-Wrong Rule.** Red appears in exactly two jobs: the header rule under a card or project name, and something that needs attention (overdue, error, destructive). Never as a brand accent.

## Typography

**Body Font:** Atkinson Hyperlegible (self-hosted via @fontsource, weights 400 and 700), falling back to system-ui, sans-serif
**Mono Font:** ui-monospace (SF Mono, Menlo, monospace), card ids only

**Character:** a single hyperlegible grotesque doing every job, with hierarchy built from size and weight alone. Two weights exist: 400 for running text, 700 for everything that labels or counts.

### Hierarchy
- **Figure** (700, clamp(44px, 5vw, 72px), line-height 1, -0.02em, tabular): dashboard numerals under their tabs. Scale contrast is the dashboard's whole hierarchy.
- **Headline** (700, 34px, 1.15, -0.01em, balanced wrap; 28px under 600px): page titles.
- **Title** (700, 22px, 1.25): section titles such as "By project". Project names sit at 20px/1.3, the count numerals at 24px/1.2.
- **Card title** (700, 18px, 1.3): the heading above a card's red rule.
- **Body** (400, 16px, 1.5): running text, descriptions (page meta capped at 70ch). Column tabs are 17px bold.
- **Label** (700, 14px): field labels, project count tabs, table headers (headers in faded ink).
- **Card id** (400, 13px on the 32px card line, monospace): "T-0001" style ids.

### Named Rules
**The One Family Rule.** Atkinson Hyperlegible sets every word; monospace is reserved for card ids. No display face, no second family.

**The Tabular Rule.** Every count, date and percentage uses tabular numerals; in tables, project counts and card due dates they are right-aligned.

## Layout

A centred page column (max 1400px, side padding clamp(16px, 3vw, 40px), 32px top, 64px bottom) under a full-bleed 64px cabinet bar. The page head is a wrapping flex row: title block on the left, the creation form on the right (up to 760px), 20px/40px gaps, 32px below.

- **Board:** three equal columns with a 28px gap; each drawer at least 420px tall with 14px between cards. Below 960px the columns stack and drawers lose their minimum height.
- **Dashboard:** five equal figures with a 24px gap and 48px below; three across under 1080px, two across (20px gap) under 600px. The per-project table becomes one stacked block per project under 600px, each cell labelled by its column name.
- **Projects:** a single bordered list; each row is a grid of name, counts (112px per count, 16px apart) and a 64px action slot, padded 20px/24px. Under 960px counts wrap to a second row; under 600px they form three equal columns.
- **Card rhythm:** details sit on a 32px line pitch matching the blue ruling, so text always lands on a line.

Spacing is drawn from 4, 8, 12, 16, 24, 32, 48 and 64px, with 20px and 28px used for form and board gaps.

## Elevation & Depth

Flat. There are no shadows anywhere in the system. Depth is conveyed by paper stacking: white card on drawer grey on cool ground, separated by one-pixel rule-grey borders, with four-pixel tone edges marking which drawer or figure a thing belongs to.

### Named Rules
**The Paper-Not-Light Rule.** Separation comes from a lighter sheet and a one-pixel rule, never from a shadow, blur or glow.

## Shapes

Square everything: every radius is 0, including inputs, selects and buttons (explicitly reset). Lines come in three weights only: one pixel for borders and the red header rule, three pixels for a project count's tone edge, four pixels for a drawer's or figure's tone edge. The tab divider is the one silhouette: a solid tone block that sits proud of the content it heads.

## Components

### Buttons
- **Shape:** square (0px), 44px tall, bold label, no wrapping.
- **Primary:** cabinet green fill and border, white text, 20px side padding. Hover goes to deep cabinet.
- **Quiet:** transparent with cabinet text and a cabinet border; hover fills with card white and deepens the text. Used for secondary actions such as reloading the dashboard.
- **Danger:** red fill, 36px tall, 14px side padding; appears only inside a delete confirmation. Hover goes to deep red.
- **Link button:** unstyled text in faded ink with a 1px underline; hover turns it red. Used for Delete and Cancel.
- **Focus:** a 2px cabinet outline offset 2px on every focusable element (white on the green bar). Disabled controls drop to 0.6 opacity with a not-allowed cursor.

### Index Cards
- **Corner Style:** square.
- **Background:** card white with a one-pixel rule-grey border, padding 12px 16px 4px.
- **Anatomy:** 18px bold title, one-pixel red rule beneath it, then details on 32px blue ruled lines: description in faded ink, assignee left and due date right (red and bold when overdue), card id in monospace with a compact 28px status select and a Delete link.
- **Motion:** a new or moved card slides 8px into place over 150ms (cubic-bezier(0.16, 1, 0.3, 1)); no motion under reduced-motion. A busy card dims to 0.7.

### Inputs / Fields
- **Style:** 44px, card white, one-pixel field-steel border, square, 12px side padding. Selects use a drawn 12x8 chevron in ink.
- **Labels:** 14px bold faded ink above the field, 4px gap.
- **Focus:** the global 2px cabinet outline.
- **Error:** a full-width bold red line below the form, showing the API's message as returned.

### Navigation
- A 64px cabinet-green bar: wordmark "TaskFlow" at 20px bold white, links 28px apart in cabinet label ink, white on hover. The active link is white with a 2px underline offset 8px.

### Notices
- Card white panel with a one-pixel rule border, 16px/20px padding, message and action spread across the row. Errors take a red border and bold red text; loading and empty states use faded ink.

### Tab Dividers (signature)
- **Column tab:** a solid tone block (padding 10px 18px 8px, 17px bold white) holding the status name and its tabular count, heading a drawer whose top edge is a four-pixel band of the same tone.
- **Figure tab:** a smaller tone block (padding 8px 14px 6px, bold white) above a large figure numeral that sits on a four-pixel tone rule. Overdue uses red with a red numeral; a non-status figure uses ink.
- **Count tab:** the project-row miniature: a 14px bold white tab (padding 3px 8px 2px) above a 24px numeral right-aligned on a three-pixel tone rule.
- **Table key:** a 10px tone square before a status column header.

## Do's and Don'ts

### Do:
- **Do** head every status grouping with a card-stock tab in its tone, and edge its container in the same tone (4px for drawers and figures, 3px for counts).
- **Do** keep every corner square (0px) and every border one pixel.
- **Do** put a one-pixel red rule under the title of any card-like record (task cards, project names).
- **Do** set numbers in tabular figures and right-align them wherever they are compared in a row or column.
- **Do** separate surfaces with paper tone and a rule-grey line: card white on drawer grey on cool ground.
- **Do** keep primary and neutral actions in cabinet green, and destructive confirmation in red.

### Don't:
- **Don't** use the status tones (todo, in-progress, done) for anything but status.
- **Don't** use red decoratively; it is the header rule or a warning.
- **Don't** add shadows, glows or rounded corners.
- **Don't** introduce a second typeface or use monospace for anything but card ids.
- **Don't** wrap status in pills or chips; status is a tab or a tone edge.
