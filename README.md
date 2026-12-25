# Student Registration — Complete Full-Stack Deployment Tutorial

A beginner web-development lab: enter a fictional student name, click **Add student**, and see the MySQL records in a table. Existing records are loaded automatically on page opening. No authentication, editing or deletion is included.

## 1. Architecture

```text
Browser -> React (Netlify)
             | GET /students, POST /students
             v
           Express / Node.js (Render)
             | SELECT, INSERT
             v
           MySQL (Cloud database)
```

Git tracks files on your PC. GitHub stores the code online. Netlify and Render take the code from GitHub. The database is hosted separately. **Never put database credentials in React, GitHub, or Netlify.**

## 2. Project contents

```text
student-app/
  frontend/
    index.html
    package.json
    package-lock.json
    .env.example
    src/
      main.jsx
      App.jsx
      style.css
  backend/
    package.json
    package-lock.json
    .env.example
    server.js
  database/
    schema.sql
  .gitignore
  netlify.toml
  README.md
```

Extract the ZIP and open the **student-app** folder in VS Code (not the frontend or backend folder alone).

## 3. Install software

- Node.js 22 LTS: https://nodejs.org/
- Git: https://git-scm.com/
- VS Code: https://code.visualstudio.com/
- XAMPP (local MySQL-compatible MariaDB and phpMyAdmin): https://www.apachefriends.org/

Alternatively, install Oracle MySQL Server and MySQL Workbench for a native local MySQL database.

Check in the VS Code terminal:

```bash
node -v
npm -v
git --version
```

If PowerShell blocks npm.ps1, select **Command Prompt** in the VS Code terminal dropdown and run the same npm commands there.

## 4. Create the local database

1. Start **Apache** and **MySQL** in XAMPP Control Panel.
2. Open http://localhost/phpmyadmin/
3. Click **New**, enter database name `student_app`, and click **Create**.
4. Select the new database in the left panel, then open **Import**.
5. Choose `database/schema.sql` from the extracted project and click Import/Go.
6. Click the students table and Browse. Expected sample records: Ali, Sara, Lina.

If you use MySQL Workbench instead, run `CREATE DATABASE student_app;` then `USE student_app;` and execute the script.

The schema creates a two-column table:

```sql
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);
```

The included script also adds three demo names if the table is empty. Run `SELECT * FROM students;` to see the stored data.

## 5. Run the local backend (Express)

Open terminal 1 in VS Code at the student-app root:

```bash
cd backend
npm ci
```

Create a file named exactly `.env` in the backend folder. Copy the contents from `.env.example`. The initial settings are:

```dotenv
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=student_app
DB_SSL=false
DB_CA=
FRONTEND_URL=http://localhost:5173
```

This assumes a default **local** XAMPP installation with no root password. If your MySQL user, password or port differs, update it here. Use a password-protected, limited-permission user outside the local lab.

```bash
npm start
```

Keep terminal 1 open. Open these two URLs in your browser:
- http://localhost:5000/ — should say "Student API is running!"
- http://localhost:5000/students — should show a JSON array with the sample names.

GET /students executes SELECT. POST /students performs a parameterized INSERT and returns HTTP 201. The backend checks that a name is nonempty and no more than 100 characters. JSON example for POST:

```json
{"name":"Omar"}
```

The root route tests the server; /students also tests the database connection.

## 6. Run the local frontend (React + Vite)

Open **another terminal** at the student-app root (do not stop the backend):

```bash
cd frontend
npm ci
```

Create `frontend/.env` containing:

```dotenv
VITE_API_URL=http://localhost:5000
```

```bash
npm run dev
```

Open http://localhost:5173/. Add a fictional name. Verify it appears in the table, refresh the page, and confirm the name is still there. You can also inspect the rows in phpMyAdmin.

The frontend uses `useEffect` to call GET on page load, `useState` to store the data, and `fetch` with POST to save a new student. After saving, it reloads the table from the database.

Optional: from the frontend folder, run `npm run build` to create the production files in `dist`.

## 7. Upload code to GitHub using Git

1. Sign in at https://github.com/.
2. Click **New repository**, name it `student-app`, and choose Public or Private.
3. Do not initialize the repository with a README, license or .gitignore; these files already exist locally.
4. Click Create repository and copy its HTTPS URL.
5. Open a terminal in the main **student-app** folder.

If this is the first use of Git on the computer, set an identity:

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```

Upload the project:

```bash
git init
git add .
git status
git commit -m "Initial student app"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/student-app.git
git push -u origin main
```

Replace YOUR-USERNAME with your actual GitHub name. Complete any GitHub login prompt. Confirm that neither real `.env` file nor node_modules appears on GitHub. `.env.example` contains placeholders only and is intentionally committed. If a secret was accidentally committed, rotate it immediately; hiding the file afterward is not enough.

## 8. Host the database online (choose ONE option)

A cloud backend cannot normally use the MySQL server on your own computer. Do **not** expose your XAMPP port to the internet.

### Option A — Aiven for MySQL (actual hosted MySQL; paid)

Aiven retired its free MySQL plan in December 2026. Its site lists the Developer plan at $5/month as of December 25, 2026; check the cost before you create a paid service.

1. Sign in at https://console.aiven.io/.
2. In Services, choose Create service, select MySQL, select a supported cloud/region and suitable plan, and create the service.
3. Wait until the service is Running.
4. On Overview / Connection information, copy the host, port, username and password securely. Download the SSL CA certificate.
5. In Databases, create a database named `student_app`.
6. Install/open MySQL Workbench (https://dev.mysql.com/downloads/workbench/). Create a new Standard (TCP/IP) connection using Aiven's host, port and username, and enter the password when asked.
7. In the SSL tab, select Require and Verify Identity (or an equivalent verify-identity mode), and select the downloaded CA certificate.
8. Connect, open a new SQL tab, execute `USE student_app;`, then open and execute the included `database/schema.sql` in the selected schema.
9. Run `SELECT * FROM students;` in student_app to confirm the cloud records.

For Render: use the real Aiven values, `DB_NAME=student_app`, `DB_SSL=true` and paste the entire PEM CA certificate (including BEGIN/END lines) into `DB_CA`. Do not put these in GitHub.

### Option B — TiDB Cloud Starter (free quota; MySQL-compatible, not Oracle MySQL)

This alternative works with the same mysql2 library and the SQL used by this exercise. It is a different database engine. If your course explicitly requires actual MySQL, use Option A or another approved managed MySQL service instead.

1. Sign in at https://tidbcloud.com/.
2. Create a Starter resource using **MySQL compatibility**, choosing an AWS region to access the SQL Editor. Check the free quota and avoid enabling paid usage unless you intend to.
3. Open the instance, click **SQL Editor**, and execute the following:

```sql
CREATE DATABASE IF NOT EXISTS student_app;
USE student_app;
```

4. Paste and execute the contents of `database/schema.sql` in that same database (ensure student_app is selected). Test `SELECT * FROM students;`.
5. From the instance overview click **Connect**. Select a Public connection and Node.js / mysql2 if available.
6. Generate a password if needed. Copy the host, port (often 4000), complete prefixed username and password. Keep these private.

For Render: use the actual TiDB values, `DB_NAME=student_app`, `DB_SSL=true`. Leave `DB_CA` empty: TiDB public TLS certificates are trusted by Node.js's built-in root store. If your provider has an IP allowlist, authorize the appropriate Render outbound IP addresses according to its access settings.

## 9. Deploy backend on Render

1. Sign in at https://render.com/ using your GitHub account.
2. Click New > Web Service.
3. Select Git Provider/GitHub, authorize access, and connect the student-app repository.
4. Enter these fields:

| Setting | Value |
|---|---|
| Name | student-app-backend (or unique name) |
| Runtime / Language | Node |
| Branch | main |
| Root Directory | backend |
| Build Command | npm ci |
| Start Command | npm start |
| Instance | Free for a demonstration, if available |

5. In the Environment Variables section enter the following keys. Use your own cloud database connection values.

| Key | Value |
|---|---|
| DB_HOST | Cloud database hostname only |
| DB_PORT | Cloud database port |
| DB_USER | Cloud database username |
| DB_PASSWORD | Cloud database password |
| DB_NAME | student_app |
| DB_SSL | true |
| DB_CA | Aiven CA certificate text; leave empty for TiDB |
| FRONTEND_URL | http://localhost:5173 (temporarily) |

Render supplies PORT automatically; do not hardcode it. The file server.js already listens on process.env.PORT and 0.0.0.0.

6. Click Deploy Web Service and wait until the service is live. Review Logs if there is an error.
7. Copy the real service URL. Example only: `https://student-app-backend.onrender.com`.
8. In your browser open that URL followed by `/students`. The three sample records should be displayed as JSON.

If the root URL works but /students fails, your backend is running but the database settings, SQL table, network access, or CA certificate may be wrong. Verify the corresponding logs.

Free Render services may pause after 15 minutes idle; the next request can take around one minute. They are appropriate for demos, not reliable production hosting.

## 10. Deploy frontend on Netlify

1. Sign in at https://app.netlify.com/ using GitHub.
2. Choose Add new project > Import from Git (wording can vary).
3. Choose GitHub, authorize access if asked, then select the student-app repository.
4. Confirm the build settings:

| Setting | Value |
|---|---|
| Branch | main |
| Base directory | frontend |
| Build command | npm run build |
| Publish directory | dist (relative to frontend) |

The supplied root-level netlify.toml already declares these settings and Node.js 22.

5. Before deployment, add this environment variable (for the build scope):

```dotenv
VITE_API_URL=https://YOUR-ACTUAL-RENDER-SERVICE.onrender.com
```

Use the real Render URL, without /students or a trailing slash. Never place cloud database credentials in a variable starting with VITE_.

6. Click Deploy. If you entered/changed the variable after the first build, trigger a new deploy for it to take effect.
7. Copy your actual public website URL; example only: `https://student-app.netlify.app`.

## 11. Allow the Netlify frontend in the backend

1. Return to the Render web service > Environment.
2. Change FRONTEND_URL to your actual Netlify origin, for example:

```dotenv
FRONTEND_URL=https://student-app.netlify.app
```

Use the exact origin (no ending slash or path).
3. Save and redeploy/restart the service when prompted. Only the configured frontend origin is allowed by the browser CORS policy.
4. Open your Netlify website. It should load the database records.
5. Add a fictional name, refresh the page, and confirm it is still listed.
6. Open the Render /students endpoint or your cloud SQL editor and verify the newly inserted row.

If you want to test the online API from a locally running frontend too, temporarily set FRONTEND_URL to the local origin again, then restore the Netlify origin. This demo intentionally handles a single frontend origin.

## 12. Automatic updates

Make code changes in VS Code. From the main project folder:

```bash
git add .
git commit -m "Update student app"
git push
```

Netlify and Render rebuild from the linked Git branch when automatic deployment is enabled. Changing only a database row requires no redeployment. Changing VITE_API_URL needs a frontend rebuild.

## 13. Troubleshooting

| Problem | What to check |
|---|---|
| npm ci fails | Node 22 LTS, internet access, and the correct folder containing package-lock.json |
| Local API cannot connect | XAMPP MySQL running; database name, user, password and port match |
| Table doesn't exist | Select the correct database and run schema.sql |
| CORS error | Set FRONTEND_URL exactly to the browser's origin on Render, then redeploy |
| Failed to fetch | Test Render /students directly, wait for cold start, and verify VITE_API_URL |
| Backend 500 | Inspect logs for unknown database/table, bad password, wrong host/port, TLS or network settings |
| Netlify build error | Verify frontend base directory, npm run build, dist and Node version |
| Netlify loads but table is empty | Check /students and verify which database is configured |
| New frontend changes not visible | Push to main and verify successful Netlify deployment |
| SSL certificate error | Use the correct CA certificate for Aiven or supported public TLS for TiDB; never disable certificate verification |

## 14. Final checklist

- [ ] Local database and sample students created.
- [ ] Local Node.js backend running and /students returns JSON.
- [ ] Local React frontend loads records and inserts a new record.
- [ ] GitHub repository contains frontend, backend and database script; no credentials.
- [ ] Cloud database created, schema imported, connection parameters stored privately.
- [ ] Render API works online.
- [ ] Netlify frontend uses actual Render URL.
- [ ] Render CORS origin matches actual Netlify URL.
- [ ] Adding and refreshing a fictional student proves persistent cloud storage.

Important: This is a public educational demo without login or authorization. CORS is not authentication. Anyone who can reach the API may read or add sample records. Never use real student data. Before production use, implement authentication, authorization, rate limiting, and appropriate privacy and database-access controls.

Official documentation:
- GitHub: https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
- Render: https://render.com/docs/deploy-node-express-app
- Netlify builds: https://docs.netlify.com/build/configure-builds/overview/
- Aiven MySQL: https://aiven.io/docs/products/mysql/get-started
- Aiven free-tier retirement: https://aiven.io/free-mysql-database-retired
- TiDB starter: https://docs.pingcap.com/tidbcloud/tidb-cloud-quickstart/
- TiDB Node.js mysql2: https://docs.pingcap.com/tidbcloud/dev-guide-sample-application-nodejs-mysql2/
