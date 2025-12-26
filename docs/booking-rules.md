# Booking & Attendance Rules
- Capacity is enforced using `capacityOverride` or the class type `defaultCapacity`.
- Duplicate bookings per client/session are blocked (`booking` unique index).
- When capacity is full, new booking requests are added to the waitlist with incremental position.
- Cancellation records `cancellationTime` and `cancellationReason`.
- Attendance marking checks for an active membership and deducts `remainingClasses` when applicable; unlimited memberships require `status = active` and valid date range.
- If no membership is available, attendance can still be marked but remains unpaid; configure policy via Settings text (see README).
