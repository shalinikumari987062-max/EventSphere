// Date formatting & countdown utilities

export function formatDate(dateString, options = {}) {
  if (!dateString) return "TBA";
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;

    const defaultOptions = {
      month: "short",
      day: "numeric",
      year: "numeric",
      ...options
    };
    return date.toLocaleDateString("en-US", defaultOptions);
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString, timeString) {
  const d = formatDate(dateString);
  return timeString ? `${d} • ${timeString}` : d;
}

export function getDaysRemaining(targetDateStr) {
  if (!targetDateStr) return 0;
  const now = new Date();
  const target = new Date(targetDateStr);
  const diffTime = target - now;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

export function getTimeAgo(timestamp) {
  if (!timestamp) return "Recently";
  const date = new Date(timestamp);
  const now = new Date();
  const diffInSec = Math.floor((now - date) / 1000);

  if (diffInSec < 60) return "Just now";
  const diffInMin = Math.floor(diffInSec / 60);
  if (diffInMin < 60) return `${diffInMin}m ago`;
  const diffInHours = Math.floor(diffInMin / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return formatDate(timestamp);
}
