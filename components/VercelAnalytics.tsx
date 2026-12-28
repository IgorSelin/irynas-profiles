'use client';

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next';

// The content editor is not a public page, so its views would only distort visitor numbers.
function skipEditorViews(event: BeforeSendEvent) {
  return new URL(event.url).pathname.startsWith('/keystatic') ? null : event;
}

export default function VercelAnalytics() {
  return <Analytics beforeSend={skipEditorViews} />;
}
