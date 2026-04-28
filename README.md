# ⚡ WorkshopHub — Online Workshop Management System

A production-ready full-stack application for managing online workshops and training sessions.

---

## 🗂️ Project Structure

```
online training session management/
├── backend/                   # Spring Boot (Java 17 + Maven)
│   ├── src/main/java/com/workshophub/
│   │   ├── config/            # Security configuration
│   │   ├── controller/        # REST API controllers
│   │   ├── dto/               # Request / Response DTOs
│   │   │   ├── request/
│   │   │   └── response/
│   │   ├── entity/            # JPA entities
│   │   ├── exception/         # Global exception handler
│   │   ├── repository/        # Spring Data JPA repos
│   │   ├── security/          # JWT provider, filter, entry point
│   │   └── service/           # Business logic
│   └── src/main/resources/
│       ├── application.properties        # Local config
│       └── application-prod.properties   # Production config
└── frontend/                  # React (CRA) + Tailwind CSS
    ├── public/
    └── src/
        ├── components/        # Shared UI components
        ├── context/           # AuthContext, WorkshopContext
        ├── pages/             # All page-level components
        └── services/          # API service layer (axios)
```

---

## 🛠️ Tech Stack

| Layer       | Technology                                   |
|-------------|----------------------------------------------|
| Frontend    | React 18, React Router 6, Tailwind CSS v3    |
| Icons       | lucide-react                                 |
| HTTP Client | axios (JWT interceptors)                     |
| Backend     | Spring Boot 3.2, Java 17                     |
| Security    | Spring Security + JWT (jjwt 0.11.5)          |
| Database    | MySQL 8                                      |
| ORM         | Spring Data JPA (Hibernate)                  |
| Build       | Maven                                        |

---

## ⚙️ Local Development Setup

### Prerequisites
- Java 17+
- Maven 3.8+
- Node.js 18+ & npm
- MySQL 8 running locally

---

### 1. Database Setup

```sql
CREATE DATABASE workshophub;
CREATE USER 'workshophub'@'localhost' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON workshophub.* TO 'workshophub'@'localhost';
FLUSH PRIVILEGES;
```

Or use the default `root/root` credentials already set in `application.properties`.

JPA will **auto-create all tables** on first run via `spring.jpa.hibernate.ddl-auto=update`.

---

### 2. Backend Setup

```bash
cd backend

# Build (skips tests for speed)
mvn clean install -DskipTests

# Run
mvn spring-boot:run
```

Backend runs at → **http://localhost:8080**

Update `src/main/resources/application.properties` if your MySQL credentials differ:
```properties
spring.datasource.username=YOUR_USER
spring.datasource.password=YOUR_PASSWORD
```

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm start
```

Frontend runs at → **http://localhost:3000**

---

### 4. Create Admin User (First Run)

After the backend starts, register a user via the API and manually promote to admin in MySQL:

```sql
UPDATE users SET role = 'ROLE_ADMIN' WHERE email = 'admin@yourapp.com';
```

Or use the seeding approach by POSTing directly:

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Admin User","email":"admin@workshophub.com","password":"admin123"}'
```
Then run the SQL above.

---

## 🌐 Deployment

### Frontend → Vercel

1. Push `frontend/` to a GitHub repo
2. Import into [vercel.com](https://vercel.com)
3. Set **Root Directory** → `frontend`
4. Set **Environment Variable**:
   ```
   REACT_APP_API_BASE_URL=https://your-render-backend.onrender.com
   ```
5. Deploy — Vercel auto-detects Create React App

`vercel.json` is already configured for SPA routing.

---

### Backend → Render

1. Push `backend/` to GitHub
2. Create new **Web Service** on [render.com](https://render.com)
3. Set:
   - **Build Command**: `mvn clean install -DskipTests`
   - **Start Command**: `java -jar target/workshophub-backend-1.0.0.jar --spring.profiles.active=prod`
4. Add **Environment Variables**:
   ```
   SPRING_DATASOURCE_URL=jdbc:mysql://your-db-host:3306/workshophub
   SPRING_DATASOURCE_USERNAME=your_user
   SPRING_DATASOURCE_PASSWORD=your_password
   JWT_SECRET=your-very-long-random-secret-key-at-least-32-chars
   ALLOWED_ORIGINS=https://your-vercel-app.vercel.app
   PORT=8080
   ```
5. Use Render's **MySQL** or PlanetScale for the database

---

## 🔐 Roles & Access

| Feature                     | Public | USER | ADMIN |
|-----------------------------|--------|------|-------|
| Browse workshops            | ✅     | ✅   | ✅    |
| View workshop details       | ✅     | ✅   | ✅    |
| Register for workshop       | ❌     | ✅   | ❌    |
| View My Workshops           | ❌     | ✅   | ❌    |
| Join Live Session           | ❌     | ✅   | ❌    |
| Create/Edit/Delete Workshop | ❌     | ❌   | ✅    |
| Add Training Materials      | ❌     | ❌   | ✅    |
| View All Users              | ❌     | ❌   | ✅    |
| Dashboard Stats             | ❌     | ✅   | ✅    |

---

## 📦 Key Environment Variables

### Backend (local — `application.properties`)
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/workshophub
spring.datasource.username=root
spring.datasource.password=root
app.jwt.secret=WorkshopHubSuperSecretKey2024!@#
app.jwt.expiration=86400000
app.cors.allowed-origins=http://localhost:3000
```

### Frontend (`.env`)
```
REACT_APP_API_BASE_URL=http://localhost:8080
```
