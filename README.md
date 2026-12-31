# Join

A Kanban project management tool for organizing tasks and contacts, built as a group project with vanilla HTML, CSS and JavaScript. Data is stored in a Firebase Realtime Database.

![Join board screenshot](./assets/screenshots/board.png)

Project created as part of the Developer Akademie training.

## Features

- **Board** with four columns (To do, In progress, Await feedback, Done)
  - Task cards with category, title, description preview, subtask progress bar, assigned avatars and priority
  - **Drag and drop** with a dashed drop area and a tilted card
  - **Move to menu** on every card, as an alternative to touch drag and for keyboard use
  - **Live search** in title and description, with a "no results" message
  - **Detail overlay** where subtasks can be checked off
  - **Edit** a task in the add task form, **delete** with a confirmation dialog
  - **Add task pop-up** from the header button or the + of a column (the task gets the status of that column)
- **Add task** with required title, due date and category, medium priority preselected, contact assignment from a dropdown and subtasks (add, edit, delete). Uses its own form validation instead of HTML5 validation.
- **Contacts**: alphabetical list grouped by first letter, contact details, add, edit and delete with own validation and avatar color selection. Deleting a contact also removes it from all tasks. On mobile, the details open on a separate page.
- **Summary** with task counts per status, urgent tasks, the next deadline and a greeting by time of day
- **Log in and sign up** with guest log in, email check by regex and a privacy policy that must be accepted. New users are added as contacts. Protected pages redirect to the log in, and the header shows the user initials (guest: "G").
- **Dark mode**, saved in localStorage
- **Responsive** down to 320px, columns stacked on mobile. In landscape mode on phones a hint asks to turn the device.
- **Accessible**: semantic HTML, aria labels, keyboard support and support for reduced motion
- **Secure output**: text from the database is escaped with `escapeHtml` against XSS
- **Help, Legal Notice and Privacy Policy** pages

## Built with

- HTML5
- CSS3 (custom properties, Flexbox, Grid, media queries)
- Vanilla JavaScript (fetch, async/await, sessionStorage, localStorage)
- [Firebase Realtime Database](https://firebase.google.com/docs/database) via REST (fetch, see `script/api.js`)

## Project structure

```
index.html            log in page
src/htmls/            all other pages (summary, add task, board, contacts, help, legal)
src/templates/        header, sidebar and add task form, loaded with fetch
src/styles/           CSS per page plus variables, layout and base styles
script/api.js         Firebase requests (load, post, put, delete)
script/script.js      shared helpers (layout, theme, session, escapeHtml)
script/               page logic (board, contacts, add task, log in, sign up, summary)
assets/               fonts, icons, images and screenshots
```

## Run locally

1. Clone the repository:
   ```
   git clone https://github.com/Klmnz96/join.git
   ```
2. Open `index.html` with the Live Server extension in VS Code or any other static server. Opening the file directly (`file://`) does not work, because the templates are loaded with fetch.

No installation needed.

Note: Join is a demo and learning project and the database is open. Please do not use a real password when signing up.

## Team

Developer Akademie group project.

- **Fabian Klemenz**: board, task detail and edit, add task pop-up, header and sidebar templates, dark mode, help, legal and privacy pages, Firebase setup, [GitHub](https://github.com/Klmnz96)
- **Alaa Eldin Abdalla**: add task, [GitHub](https://github.com/AlaaEldinAbdalla)
- **Eduard Bauer**: log in, sign up, summary, [GitHub](https://github.com/Eddy-Bauer)
- **Christian Barzen**: contacts, [GitHub](https://github.com/Chris7892)

Design based on the Figma design provided by the Developer Akademie.
