# Backend Hosting – Marathi notes

SAFEHER backend Java Spring Boot आहे. PythonAnywhere वर Java Spring Boot process चालवण्याचा हा योग्य मार्ग नाही. Docker/Java समर्थित hosting निवडा (उदा. Render किंवा Java समर्थित VPS).

1. GitHub repository connect करा.
2. Root directory `backend` निवडा.
3. Dockerfile deploy करा.
4. Environment variables द्या: `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `SAFEHER_ALERT_RECIPIENT`.
5. Managed MySQL database वापरा; database ला public access उघडा ठेवू नका.
6. HTTPS आणि CORS domain configure करा.
7. Frontend build करताना `VITE_API_BASE=https://your-api-domain/api` द्या.
8. Health endpoint `/api/health` तपासा.

Free hosting sleep/limits मुळे emergency service साठी production-ready नसू शकते. वास्तविक सुरक्षा वापरासाठी uptime, monitoring, backups, rate limits, privacy policy आणि incident response आवश्यक.
