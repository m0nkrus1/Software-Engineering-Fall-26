# Smart Campus Room Availability Checker

Fictional-data room availability checker.

## Setup
Requires Node.js 18+. No dependencies.

## Run tests
    npm test

## Acceptance criteria
- AC1 start time is in the future
- AC2 duration > 0 and <= 120 minutes
- AC3 overlapping bookings are unavailable
- AC4 blocked room is unavailable
- AC5 result is clear; bookings remain unchanged
- AC6 invalid inputs show understandable feedback
