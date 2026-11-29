// The daily job, called once a day by GitHub Actions through POST /api/jobs/daily (architecture document 12).
// Stub for now. Later steps: queue reminders, send queued emails, photo notices and cleanup,
// delete weddings marked for deletion, expire organizer invites, repair counts.
export async function runDailyJob(): Promise<void> {
  // Nothing yet. Each step is added with its feature.
}
