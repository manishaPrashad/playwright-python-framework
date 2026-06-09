# User Story: Login Feature

## Story
As a registered user, I want to log in with my email and password
so that I can access my account dashboard.

## Acceptance Criteria
- AC1: Valid email + valid password → redirected to dashboard
- AC2: Invalid password → error message "Invalid credentials"
- AC3: Empty email field → validation error "Email is required"
- AC4: Empty password field → validation error "Password is required"
- AC5: Valid email format enforced (must contain @)
- AC6: After 5 failed attempts → account locked message shown
- AC7: Remember me checkbox → session persists after browser close
- AC8: Forgot password link → navigates to /reset-password

## Technical Notes
- Login endpoint: POST /api/auth/login
- App URL: https://demo.playwright.dev/todomvc (use this as test target)
- Response 200 = success, 401 = invalid credentials, 423 = locked
