# StudySpace - Student Study Planner

A beginner-friendly college project made with **HTML, CSS and Vanilla JavaScript**. It helps students organize daily tasks, class schedules, exams and assignments.

## Features

- Dashboard with task, exam and assignment summaries
- Add, edit, delete and complete study tasks
- Filter tasks by all, pending and completed
- Weekly class timetable
- Upcoming exam list with days remaining
- Assignment tracker with completion status
- Daily progress indicator
- Light and dark themes
- Saves data in browser Local Storage
- Responsive layout for mobile, tablet and desktop

## Project files

```text
student-study-planner/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Run on your laptop

1. Download or clone this repository.
2. Open the `student-study-planner` folder.
3. Double-click `index.html` to open it in your browser.

You can also open the folder in Visual Studio Code and use the **Live Server** extension. This project does not need a backend or a build command.

## How the code works

- **HTML (`index.html`)** creates the page structure: sidebar, dashboard, task list, timetable and forms.
- **CSS (`style.css`)** controls the colours, spacing, responsive layout, dark mode and animations.
- **JavaScript (`script.js`)** handles buttons, forms, filtering, calculations and saving data.
- **Local Storage** stores the planner data in the current browser on the current device.

> Note: Local Storage is browser-specific. Your data does not automatically sync to another device or browser. Clearing browser site data may erase it.

## Push to GitHub

Create a new empty repository on [GitHub](https://github.com), for example `student-study-planner`. Then open a terminal inside this project folder and run:

```bash
git init
git add .
git commit -m "Create Student Study Planner"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/student-study-planner.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. If Git asks you to sign in, complete the browser sign-in flow.

## Deploy on Vercel

1. Sign in at [Vercel](https://vercel.com) using your GitHub account.
2. Choose **Add New → Project**.
3. Import the `student-study-planner` repository.
4. For this plain HTML/CSS/JS project, leave the framework preset as **Other** (or no framework).
5. Leave the build command empty.
6. Set the output directory to `.` if Vercel asks for one.
7. Click **Deploy**.

Vercel will create a public URL for your website. When you push later commits to the connected GitHub repository, Vercel can deploy the updates automatically.

## Suggested improvements for a future version

- Export tasks as a CSV file
- Search tasks by subject
- Add a weekly study-hours chart
- Add a backup and restore option

## Learning checklist

- [ ] Understand the main HTML sections
- [ ] Change the colours in `:root` in `style.css`
- [ ] Add a new sample task in `script.js`
- [ ] Practice adding and deleting a task
- [ ] Explain Local Storage during the project demonstration
