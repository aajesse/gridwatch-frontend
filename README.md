# GridWatch GH - Frontend
## Project Overview

GridWatch GH is a community power outage log and backup planner for Ghana ("dumsor"). Residents can log live power status in their neighborhood, confirm other people's reports, read safety and energy-saving tips, and see official advisories. Admins moderate reports, publish advisories and view platform statistics.

This repository holds the **frontend** (plain HTML, CSS and JavaScript). The backend API is in a separate repository.

- Frontend repo: https://github.com/aajesse/gridwatch-frontend
- Backend repo: https://github.com/aajesse/gridwatch-backend

## Deployment Links

| Part | Platform | Link |
|---|---|---|
| Frontend | GitHub Pages | https://aajesse.github.io/gridwatch-frontend/ |
| Backend API | Render | https://gridwatch-backend-phuw.onrender.com |

Note: the backend runs on Render's free plan and sleeps when idle, so the first login or page load can take up to a minute.

## Login Details

| Role | Email | Password |
|---|---|---|
| Admin | admin@gridwatch.com | admin123 |
| Regular user | testuser@example.com | password123 |

## Pages

| Page | Purpose |
|---|---|
| index.html | Login and registration |
| feed.html | Live power status feed, post a report, confirm reports, area summary, official advisories |
| tips.html | Safety and energy-saving tips with filter, search and bookmarks |
| profile.html | View and edit city, neighborhood and backup setup |
| admin.html | Admin dashboard: statistics, report moderation, advisories (admin only) |

## Feature Checklist

### 1. Accounts & Location Profiles
- [x] Registration and login
- [x] Set city, neighborhood and preferred backup setup
- [x] Edit profile details

### 2. Outage & Power Status Feed
- [x] Post reports with area, status, estimated duration / notes and timestamp
- [x] Search by area or notes
- [x] Filter by status
- [x] Filter by recency

### 3. Community Advisories, Tips & Verification
- [x] Confirm / unconfirm recent reports
- [x] Safety and Energy-Saving Tips with category filter and search
- [x] Bookmark helpful tips and view only bookmarks
- [x] Summary of recent reports for a chosen area

### 4. Admin Moderation & Insights
- [x] Admin-only dashboard (non-admins are redirected, and the backend rejects non-admin requests)
- [x] Verify or remove false / spam reports
- [x] Publish and edit official safety advisories
- [x] Platform metrics: total reports, active outage areas, registered users

## Installation Instructions (run locally)

1. Clone the repo:
   ```
   git clone https://github.com/aajesse/gridwatch-frontend.git
   cd gridwatch-frontend
   ```
2. Run the backend locally first (see the backend repo's README), so it is available at http://localhost:5000.
3. Open the project in VS Code and start it with the **Live Server** extension (right-click `index.html`, then Open with Live Server).
4. In the browser, use the address `http://localhost:5500` (not `127.0.0.1`), because the backend only allows requests from that origin.

`js/config.js` automatically uses the local backend when the page is opened from localhost, and the Render backend otherwise.

## AI Accountability & Attribution Log

| AI tool | Used for | What I modified or verified myself |
|---|---|---|
| Claude (Anthropic) | Scaffolding the HTML pages, CSS layout, and JavaScript for login, feed, tips, profile and admin pages | I opened each page in the browser and checked that it worked: login, the feed with its filters, tips with bookmarks, my profile page and the admin page. I also checked that a normal user is sent away from the admin page. |
| Claude (Anthropic) | Guidance on running the project locally, Git, and deploying to GitHub Pages | I set up both GitHub repositories, pushed the code, turned on GitHub Pages and tested the live site in a private browser window. |

### Personal reflection

After deploying, login on the live site failed with "Failed to fetch". The browser console showed that the site was still calling localhost instead of my Render backend. I had saved and committed the new config file but never ran git push, so GitHub Pages was still serving the old version. After pushing, login worked straight away. It taught me that a change only goes live once it reaches GitHub.

