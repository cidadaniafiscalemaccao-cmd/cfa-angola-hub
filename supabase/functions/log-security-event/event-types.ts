export const ALLOWED_EVENTS = new Set([
  "login_failed",
  "login_success",
  "admin_route_access",
  "admin_route_blocked",
  "brute_force_lockout",
  "form_submission",
  "form_blocked",
  "recaptcha_failed",
  "rate_limit_exceeded",
  "password_reset",
  "password_reset_requested",
]);