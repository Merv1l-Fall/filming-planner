const DAY_MS = 86400000;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Reads a YYYY-MM-DD string as a local date
function parseDate(dateStr: string): Date | null {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
	if (!match) return null;
	return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

// Counts days from today to a date (negative if it has passed)
export function daysUntil(dateStr: string): number | null {
	const date = parseDate(dateStr);
	if (!date) return null;
	const now = new Date();
	const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	return Math.round((date.getTime() - today.getTime()) / DAY_MS);
}

// Turns a date into text like "Fri 26 Dec · 5 days"
export function formatShootDate(dateStr: string): string {
	const date = parseDate(dateStr);
	if (!date) return "No date";
	const label = `${WEEKDAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
	const days = daysUntil(dateStr) ?? 0;
	if (days === 0) return `${label} · Today`;
	if (days === 1) return `${label} · Tomorrow`;
	if (days > 1) return `${label} · ${days} days`;
	return `${label} · ${-days} days ago`;
}
