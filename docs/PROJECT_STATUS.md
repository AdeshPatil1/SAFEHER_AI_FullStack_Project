# SAFEHER status and verification checklist

## Included in this ZIP
- Responsive frontend prototype
- Capacitor configuration
- Spring Boot API starter
- BCrypt password hashing for stored passwords
- Development login token (in-memory only; not production security)
- MySQL persistence for user/contact entities
- SMTP email submission endpoint with fresh-location timestamp validation
- Dockerfile and GitHub Actions debug APK workflow

## Not yet implemented / not verified
- Production-grade authentication/authorization and account recovery
- User profile edit endpoint
- Persistent emergency-alert history and end-to-end incident lifecycle
- SMS sending / delivery receipts
- Voice HELP x3 trigger and compliant foreground microphone service
- Continuous emergency location updates
- Native Android permission UX across Android versions
- Push notifications, 112 direct dispatch integration (not claimed)
- Release signing and production security hardening

## Test checklist
- [ ] `mvn test` and `mvn package` pass
- [ ] MySQL connection verified
- [ ] Register/login tested
- [ ] Contact CRUD tested for cross-user access isolation
- [ ] Gmail SMTP test to an address you control
- [ ] GPS tested outdoors and indoors; accuracy/freshness behavior checked
- [ ] Permission denial and location timeout tested
- [ ] Android APK installed on physical device
- [ ] Airplane mode / weak network / backend down tested
- [ ] SMS/voice only after their implementation and consent flows are reviewed
