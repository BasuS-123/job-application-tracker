# Job Application Tracker

### 🌐 Live Demo

🚀 **[Click Here to View Live Project](https://job-application-tracker-c7d1.onrender.com/)**

**GitHub Repository:** [View Source Code](https://github.com/BasuS-123/job-application-tracker)

---


# Job Application Tracker

A simple full stack web app to track job applications. Built with **Java 17, Spring Boot 3, Maven** on the backend and **HTML, CSS, JavaScript, Bootstrap 5** on the frontend.

> **Note:** There is no database. Data is stored in an `ArrayList` in memory, so it resets whenever the app restarts.

## Features

- Add, view, edit and delete job applications
- Search by company name
- Filter by status (Applied, Interview, Selected, Rejected)
- Dashboard with live statistics
- Responsive, modern Bootstrap 5 UI
- Input validation and clean error messages

## Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Backend    | Java 17, Spring Boot 3, Spring Web |
| Build tool | Maven                              |
| Frontend   | HTML, CSS, JavaScript, Bootstrap 5 |
| Storage    | In-memory `ArrayList`              |
| Deployment | Docker, Render                     |

## Project Structure

```
job-application-tracker/
├── pom.xml
├── Dockerfile
├── .dockerignore
├── .gitignore
├── README.md
└── src
    ├── main
    │   ├── java/com/jobtracker
    │   │   ├── JobTrackerApplication.java
    │   │   ├── controller/JobApplicationController.java
    │   │   ├── service/JobApplicationService.java
    │   │   ├── model/JobApplication.java
    │   │   ├── model/ApplicationStatus.java
    │   │   ├── dto/StatsResponse.java
    │   │   └── exception/
    │   │       ├── ResourceNotFoundException.java
    │   │       └── GlobalExceptionHandler.java
    │   └── resources
    │       ├── application.properties
    │       └── static/ (index.html, css/style.css, js/app.js)
    └── test/java/com/jobtracker/JobApplicationServiceTest.java
```

## Run Locally

Requirements: JDK 17 and Maven 3.9+.

```bash
mvn spring-boot:run
```

Open http://localhost:8080

Run tests: `mvn test`

## Run with Docker

```bash
docker build -t job-application-tracker .
docker run -p 8080:8080 job-application-tracker
```

## REST API

| Method | Endpoint                  | Description                                    |
|--------|---------------------------|------------------------------------------------|
| GET    | `/api/applications`       | List all (optional `?company=` and `?status=`) |
| GET    | `/api/applications/{id}`  | Get one application                            |
| GET    | `/api/applications/stats` | Dashboard statistics                           |
| POST   | `/api/applications`       | Create an application                          |
| PUT    | `/api/applications/{id}`  | Update an application                          |
| DELETE | `/api/applications/{id}`  | Delete an application                          |

Sample request body:

```json
{
  "companyName": "Google",
  "jobTitle": "Software Engineer",
  "location": "Hyderabad",
  "status": "APPLIED",
  "appliedDate": "2026-12-07",
  "jobLink": "https://careers.google.com",
  "notes": "Referred by a friend"
}
```

## Deploy on Render

1. Push this project to a GitHub repository.
2. On [Render](https://render.com), click **New +** then **Web Service**.
3. Connect your GitHub repo.
4. Set **Language/Runtime** to **Docker** (Render detects the `Dockerfile`).
5. Click **Create Web Service**.

Render sets the `PORT` environment variable automatically, and the app reads it through `server.port=${PORT:8080}`.

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Job Application Tracker"
git branch -M main
git remote add origin https://github.com/<your-username>/job-application-tracker.git
git push -u origin main
```

## Future Improvements

- Add a database (MySQL/PostgreSQL) with Spring Data JPA
- User login with Spring Security
- Export applications to CSV
