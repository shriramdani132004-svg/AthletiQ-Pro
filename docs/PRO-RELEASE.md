# Pro release notes

This revision retains the existing Java event, authentication, profile, form-builder and application modules. It replaces the old draggable/hover navigation with visible, responsive navigation and replaces the organizer dashboard with an API-backed command center.

- Data refresh every 20 seconds while visible, manual refresh, actual last-sync time, latency, data age, and success count. Clock and age move each second; real registration counts only change when real API results change.
- Partial API failures are explicit: incomplete statistics are not presented as zero.
- Search and status filters, event and application links, accessible keyboard focus, responsive layout, reduced motion.
- Local reviewer demo included both in browser-demo and in frontend/public/demo; the public URL is a simulated standalone demo.
- FastAPI /v1/forecast accepts 4–120 integer aggregate counts and horizon 1–14. It fits ordinary least squares and reports rounded non-negative predictions and in-sample RMSE. No personal information, promotion/selection decision, or individual attributes are input.
- Existing Java provider is a mock. Former unsupported precision and quantum-encryption statements removed from the login interface.
- JDK target aligned to the original Java 21 CI configuration. Docker Compose now defines PostgreSQL, Redis, organizer backend, forecasting service and frontend proxy.
