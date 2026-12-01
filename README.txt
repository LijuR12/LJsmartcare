# LJ Healthcare Centre — LJ SmartCare Level 2

## Run
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Run `index.html` with Live Server.

## Demo admin account
- Email: admin@ljhealthcare.demo
- Password: Admin@123

The admin account is created locally the first time those credentials are used. The Admin Rule Management page lets the administrator add, edit, enable/disable and delete keyword rules.

## SmartCare placement
- Public homepage: floating assistant.
- Patient dashboard: dedicated LJ SmartCare page.
- Booking page: assistant can recommend a doctor and offer a shortcut to booking.
- Admin dashboard: rule management.

## Files
- `index.html`: public homepage, login, patient dashboard and SmartCare UI.
- `style.css`: premium responsive styling.
- `script.js`: existing booking/dashboard functions plus SmartCare integration.
- `care-rules.js`: default bilingual keyword rules.
- `care-engine.js`: normalization, keyword matching and priority sorting.

## Important limitations
This is a frontend demonstration. User accounts, rules and appointments are stored in browser LocalStorage and are not secure or shared across devices. The demo admin password is visible in client-side code and is NOT suitable for production. Before real deployment, implement authentication, role authorization, rule CRUD, appointment availability and audit logging in Spring Boot with MongoDB. The assistant is not a diagnostic or emergency triage tool. For emergencies, patients must contact local emergency services immediately.
