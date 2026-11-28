# Skill Quest

Create a modern gamified EAD learning platform for a professional training school.

The platform will be used in a hybrid model:

Students attend classes in person using a computer, but in the future they will also access the platform remotely (EAD).

The system must be simple, engaging and gamified, inspired by Duolingo and modern learning platforms.

--------------------------------

USER TYPES

1) Student

2) Teacher / Admin

--------------------------------

STUDENT FEATURES

Student login and profile.

Profile should include RPG-style statistics:

- Level

- XP (experience points)

- Study streak

- Courses completed

- Tasks completed

- Accuracy rate

Students should have a dashboard showing:

- current course progress

- XP progress bar

- daily streak

- achievements

- next lesson

--------------------------------

COURSES STRUCTURE

Courses are organized as:

Course

→ Modules

→ Lessons

→ Activities

Each lesson must contain:

- video lesson

- step-by-step tutorial

- downloadable PDF exercise

- practical task

Students must submit tasks to complete the lesson.

--------------------------------

ACTIVITY SYSTEM

Each activity should include:

Title

Description

Step-by-step tutorial

PDF instructions

Task submission

Students can submit:

- file upload

- text answer

--------------------------------

GAMIFICATION SYSTEM

The platform must include gamification elements:

XP system:

Simple task = 10 XP

Medium task = 25 XP

Exam = 100 XP

Levels based on XP.

Daily study streak.

Achievements system with badges and titles.

Examples:

First Lesson Completed

5-Day Study Streak

Excel Master

Perfect Score

--------------------------------

PROGRESS TRACKING

Students must see:

- lesson completion

- course progress

- skills mastery

Skills can be grouped by domain:

Example domains:

Excel

Computer Basics

Typing

Office Tools

Each domain should show a progress percentage.

--------------------------------

FEEDBACK SYSTEM

Teachers should be able to:

- review tasks

- give feedback

- assign grades

Students should see:

- feedback history

- grades

- task history

--------------------------------

SURVEY POPUPS

Occasional pop-ups asking students about:

- course difficulty

- interest level

- satisfaction

This helps track engagement.

--------------------------------

ADMIN PANEL

Teachers/Admins must be able to:

Create courses

Create modules

Upload video lessons

Create activities

Upload PDFs

View student progress

Review submitted tasks

Give feedback

View student analytics

--------------------------------

DATABASE

Use Supabase as backend database.

Entities should include:

Students

Courses

Modules

Lessons

Activities

Submissions

Achievements

Student Achievements

Progress Tracking

--------------------------------

DESIGN

Design should be modern and gamified.

Inspired by:

Duolingo

Notion

Modern learning dashboards

Include:

Progress bars

Achievement badges

Friendly UI

Clean layout

Gamified visual elements

--------------------------------

GOAL

The goal is to create an engaging learning platform where students complete lessons, submit tasks, earn XP, unlock achievements, and track their professional skill development.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1aa01c12-5bd5-4826-85bb-251dab3ca3ce).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
