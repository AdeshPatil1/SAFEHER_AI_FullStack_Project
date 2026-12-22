# SAFEHER – Intelligent Women Safety & Emergency Response

A VS Code + Capacitor + Spring Boot + MySQL starter project. Android Studio is not required for the documented CLI/GitHub Actions workflow.

## Current scope
- Responsive dark-navy safety dashboard, registration/login screens, contact management UI and SOS confirmation.
- Capacitor Android wrapper and GitHub Actions debug-APK workflow.
- Spring Boot REST API starter with BCrypt password hashing, MySQL persistence, contact CRUD and SMTP email alert endpoint.
- Dockerfile for Java backend hosting.

## Important safety status
This is a **development starter**, not a verified emergency-response product. Do not rely on it for personal safety or real emergencies until every permission, GPS, SMS, voice, authentication, hosting and delivery path has been implemented and tested on real devices. Email endpoint reports a provider/API attempt, not proof that a recipient read the message. SMS and background voice-trigger are intentionally not represented as working in this starter. India emergency number: 112.

## Requirements
- Node.js 20 LTS or newer compatible LTS, npm
- JDK 17, Maven 3.9+
- Android SDK command-line tools + platform-tools + Android platform/build-tools
- MySQL 8+
- Git

## Run frontend
```powershell
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite.

## Run backend
Create database `safeher_db` in MySQL. Copy `backend/.env.example` values into your PowerShell session (do not commit secrets):
```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/safeher_db?useSSL=false&serverTimezone=UTC"
$env:DB_USERNAME="root"
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
$env:MAIL_USERNAME="your-gmail@gmail.com"
$env:MAIL_PASSWORD="YOUR_GOOGLE_APP_PASSWORD"
cd backend
mvn spring-boot:run
```
Backend default port: 8080. Health check: `http://localhost:8080/api/health`.

## Android APK without Android Studio
```powershell
cd frontend
npm install
npm run build
npx cap add android
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```
APK: `frontend/android/app/build/outputs/apk/debug/app-debug.apk`

If Android SDK is not configured, set `ANDROID_HOME` to your SDK folder and ensure platform-tools, platforms;android-35 and build-tools are installed.

## GitHub Actions
Push this repository to GitHub. The workflow `.github/workflows/android-debug.yml` builds the web assets, creates the Capacitor Android project and builds a debug APK. Download the artifact from Actions → workflow run → Artifacts.

## Hosting
The backend is Java Spring Boot. Deploy its Dockerfile to a host that supports Java/Docker (for example Render paid service or another Java-capable host). PythonAnywhere is not the right host for a Java Spring Boot process. Configure environment variables there. Use a managed MySQL provider and HTTPS. Do not use free/sleeping hosting for a safety-critical production service.

## Before real-world use
1. Add production authentication (Spring Security + JWT/session), authorization on every user-owned resource, rate limiting and audit controls.
2. Add native Android location permission flow and freshness/accuracy checks.
3. Implement SMS via an approved provider or Android native SMS flow, with explicit consent and delivery-state handling.
4. Implement foreground voice service only with explicit user opt-in and Android-compliant notification/permissions; background microphone behavior is restricted.
5. Add duplicate-alert idempotency, retry/outbox handling, secure storage and privacy retention policy.
6. Run unit, integration, device, network-loss and abuse tests. Never label an alert delivered unless provider confirms it.
