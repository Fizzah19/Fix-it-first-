# FixIt First — Your Everyday Problem Solver

FixIt First is a guided web troubleshooting application built with **Flask**, **HTML/CSS**, and **JavaScript**[cite: 1, 2, 3, 4]. It walks users through step-by-step decision trees to diagnose common everyday tech issues and provides actionable solutions along with a verification step[cite: 5, 6, 7, 8, 9].

## Supported Categories

* **Laptop Problems** (`laptop_slow.json`) — Startup slowdowns, storage, memory/tabs, overheating, updates, and app/security issues[cite: 1, 6]
* **Phone Problems** (`phone_storage.json`) — Low storage warnings, photos/videos, unused apps, messaging media, and cache[cite: 1, 7]
* **Internet Problems** (`wifi_problem.json`) — Wi-Fi toggles, router status, outages, signal strength, and network settings[cite: 1, 9]
* **Printer Problems** (`printer_problem.json`) — Power, paper jams/trays, connections, print queues, supplies, and test pages[cite: 1, 8]
* **File Problems** (`file_wont_open.json`) — Missing apps, file extensions, incomplete downloads, untrusted files, and permissions[cite: 1, 5]

## Project Structure

```text
fixit-first/
├── app.py
├── requirements.txt
├── .gitignore
├── data/
│   ├── file_wont_open.json
│   ├── laptop_slow.json
│   ├── phone_storage.json
│   ├── printer_problem.json
│   └── wifi_problem.json
├── static/
│   ├── script.js
│   ├── style.css
│   ├── fonts/
│   └── images/
└── templates/
    └── index.html
```

## Setup & Running Locally

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd fixit-first
   ```

2. **Create and activate a virtual environment**
   ```bash
   python -m venv .venv
   # Windows (PowerShell / CMD)
   .venv\Scripts\activate
   # macOS / Linux
   source .venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Run the Flask server**
   ```bash
   python app.py
   ```
   Open `http://127.0.0.1:5000` in your browser[cite: 1].

## API Endpoints

* `GET /` — Renders the main web interface[cite: 1]
* `GET /api/test` — Health/status check endpoint[cite: 1]
* `GET /api/problems` — Lists all supported problem categories[cite: 1]
* `GET /api/problems/<problem>` — Returns problem summary (by numeric ID) or full decision-tree JSON (by slug)[cite: 1]
* `GET /api/start/<category>` — Starts a troubleshooting session and returns the first step[cite: 1]
* `POST /api/next` — Advances to the next question or solution based on `{ "category", "step_id", "answer" }`[cite: 1]
