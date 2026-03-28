# 🗂️ Trello Clone — Full Stack (No Login Required)

A pixel-perfect Trello clone with dark UI, drag-and-drop, and pre-seeded sample data.  
**No login required** — a default user (Vikash Kumar) is auto-loaded with 4 sample members.

---

## 📸 What You Get

- ✅ Exact Trello dark UI — dark sidebar, dark cards, dark modals
- ✅ No login required — default user pre-loaded automatically
- ✅ 5 sample members seeded in DB (Vikash, Priya, Rahul, Anita, Dev)
- ✅ 3 sample boards with lists and cards pre-created
- ✅ Full drag-and-drop (lists + cards)
- ✅ Card modal with labels, members, checklists, due dates, comments, attachments, covers
- ✅ Board search, activity log, member management
- ✅ Responsive layout

---

## 📁 Project Structure

```
trello-clone/
├── backend/
│   ├── src/
│   │   ├── config/database.js        # MySQL + Sequelize config
│   │   ├── controllers/
│   │   │   ├── boardController.js    # Board CRUD + search + activity
│   │   │   ├── listController.js     # List CRUD + reorder
│   │   │   └── cardController.js     # Card CRUD + labels/members/checklists/comments
│   │   ├── middleware/defaultMember.js  # Auto-inject default user (no login)
│   │   ├── models/index.js           # All Sequelize models + associations
│   │   ├── routes/index.js           # All API routes
│   │   ├── seed.js                   # Sample data seeder
│   │   └── index.js                  # Express entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Common/Navbar.js      # Top navigation bar
│   │   │   ├── Sidebar/Sidebar.js    # Dark left sidebar
│   │   │   └── Card/CardModal.js     # Full card detail modal
│   │   ├── context/AppContext.js     # Global state (no auth)
│   │   ├── pages/
│   │   │   ├── HomePage.js           # Boards grid
│   │   │   └── BoardPage.js          # Kanban board with DnD
│   │   ├── utils/api.js              # Axios API layer
│   │   ├── styles/global.css
│   │   ├── App.js                    # Routes (no auth guards)
│   │   └── index.js
│   └── package.json
│
├── package.json   # Root: runs both servers with concurrently
└── README.md
```

---

## ✅ Prerequisites

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| MySQL | v8+ | https://dev.mysql.com/downloads/ |
| npm | Comes with Node.js | — |

---

## 🚀 Setup — Step by Step

### Step 1 — Create MySQL Database

Open MySQL Workbench or terminal:

```sql
CREATE DATABASE trello_clone;
```

### Step 2 — Configure Environment

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` and update your MySQL password:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=trello_clone
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD_HERE
FRONTEND_URL=http://localhost:3000
```

### Step 3 — Install All Dependencies

From the **root folder** (`trello-clone/`):

```bash
npm install
npm run install:all
```

### Step 4 — Start the App

```bash
npm run dev
```

This starts:
- **Backend** → http://localhost:5000 (auto-creates tables + seeds data)
- **Frontend** → http://localhost:3000

Open **http://localhost:3000** — you're in! No login needed. 🎉

---

## 🌱 Sample Data (Auto-Seeded)

On first run, the backend automatically creates:

### 5 Members
| Name | Initials | Role |
|------|----------|------|
| **Vikash Kumar** | VK | Default user (you) |
| Priya Sharma | PS | Member |
| Rahul Singh | RS | Member |
| Anita Patel | AP | Member |
| Dev Mehta | DM | Member |

### 3 Sample Boards
1. **My Trello Board** — 4 lists (To Do, In Progress, In Review, Done) with 9 cards
2. **Sprint Planning** — 3 lists (Backlog, Sprint 1, Completed) with 5 cards
3. **Daily Routine** — 3 lists (Morning, Afternoon, Evening) with 6 cards

### Pre-configured Cards include:
- Colored labels (Bug, Feature, Design, Urgent, Review, Blocked)
- Assigned members
- Due dates (including overdue cards)
- Checklists with items
- Comments from members
- Card covers (colored)

---

## 🎯 Features

### Board Management
- Create boards with gradient/color backgrounds
- Rename boards by clicking title
- Star/unstar boards
- View all your boards on home page

### List Management
- Create, rename, archive lists
- Drag-and-drop to reorder lists
- List card count badge

### Card Management
- Create cards with title
- Drag-and-drop between lists and within lists
- Card badges: labels, due date, checklist progress, attachments, members

### Card Detail Modal
- Edit title and description
- **Labels** — toggle colored labels
- **Members** — assign/unassign board members
- **Due dates** — set due date, mark complete, overdue highlighting
- **Checklists** — create multiple checklists with progress bar
- **Comments** — add, edit, delete comments
- **Attachments** — upload files
- **Cover colors** — set colored card covers
- Archive card

### Board Features
- Member management — invite sample members to board
- Activity log — track all board actions
- Search — find cards by title
- Filter button (UI ready)

---

## 🔌 API Reference

### Base URL: `http://localhost:5000/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /me | Get current (default) member |
| GET | /members | Get all sample members |
| GET | /boards | Get all boards |
| POST | /boards | Create board |
| GET | /boards/:id | Get board with lists & cards |
| PUT | /boards/:id | Update board |
| DELETE | /boards/:id | Archive board |
| POST | /boards/:id/members | Add member to board |
| GET | /boards/:id/activity | Board activity log |
| GET | /boards/:id/search | Search cards |
| POST | /lists | Create list |
| PUT | /lists/:id | Update list |
| DELETE | /lists/:id | Archive list |
| POST | /lists/reorder | Reorder lists |
| POST | /cards | Create card |
| GET | /cards/:id | Full card details |
| PUT | /cards/:id | Update card |
| DELETE | /cards/:id | Archive card |
| POST | /cards/reorder | Reorder cards (drag drop) |
| POST | /cards/:id/labels | Add label |
| DELETE | /cards/:id/labels/:labelId | Remove label |
| POST | /cards/:id/members | Assign member |
| DELETE | /cards/:id/members/:memberId | Remove member |
| POST | /cards/:id/checklists | Add checklist |
| DELETE | /cards/:id/checklists/:id | Delete checklist |
| POST | /cards/:id/checklists/:id/items | Add checklist item |
| PUT | /cards/:id/checklists/:clId/items/:itemId | Update item |
| DELETE | /cards/:id/checklists/:clId/items/:itemId | Delete item |
| POST | /cards/:id/comments | Add comment |
| PUT | /cards/:id/comments/:commentId | Edit comment |
| DELETE | /cards/:id/comments/:commentId | Delete comment |
| POST | /cards/:id/attachments | Upload attachment |
| DELETE | /cards/:id/attachments/:id | Delete attachment |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Drag & Drop | @hello-pangea/dnd |
| HTTP | Axios |
| Backend | Node.js, Express.js |
| ORM | Sequelize v6 |
| Database | MySQL 8 |
| File Upload | Multer |

---

## 🐛 Troubleshooting

**"Default member not found" error:**
- DB seeding failed. Delete all tables and restart backend — it will re-seed.

**Database connection error:**
- Check MySQL is running: `mysql -u root -p`
- Verify `.env` credentials match your MySQL setup

**Port conflicts:**
- Backend 5000: change `PORT` in `.env`
- Frontend 3000: `PORT=3001 npm start --prefix frontend`

**CORS error:**
- Make sure `FRONTEND_URL=http://localhost:3000` in `.env`

**Re-seed the database:**
```sql
DROP DATABASE trello_clone;
CREATE DATABASE trello_clone;
```
Then restart the backend — it will re-seed automatically.
