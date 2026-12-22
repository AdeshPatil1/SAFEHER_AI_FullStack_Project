# Android APK तयार करण्याची पद्धत (VS Code + PowerShell)

## A. GitHub वरून APK
1. GitHub वर नवीन repository तयार करा: `SAFEHER_AI_FullStack_Project`.
2. या ZIP मधील files extract करून repository मध्ये upload/push करा.
3. GitHub → Actions → `Build SAFEHER Android Debug APK` workflow निवडा.
4. Workflow successful झाल्यावर run च्या खाली `SAFEHER-debug-apk` artifact डाउनलोड करा.
5. ZIP extract करा. `app-debug.apk` हा install करण्याचा APK आहे.

## B. स्वतःच्या Windows laptop वरून
Android SDK command-line tools, JDK 17 आणि Node.js install असणे आवश्यक.
PowerShell:
```powershell
cd SAFEHER_AI_FullStack_Project\frontend
npm install
npm run build
npx cap add android
npx cap sync android
cd android
.\gradlew.bat assembleDebug
```
APK path:
`frontend\android\app\build\outputs\apk\debug\app-debug.apk`

Android Studio उघडण्याची गरज नाही. Android SDK licenses स्वीकारा आणि SDK environment variables योग्य सेट करा.

## C. फोनवर install
APK फोनमध्ये copy करा. File Manager मधून APK उघडा आणि आवश्यक असल्यास त्या file manager साठी “Install unknown apps” परवानगी द्या. फक्त स्वतः तयार केलेला व विश्वासार्ह APK install करा.

## D. महत्त्वाचे
Debug APK हा testing साठी असतो. Public distribution साठी release signing key सुरक्षित तयार करून release APK/AAB build करावा. Keystore किंवा passwords GitHub वर upload करू नका.
