export const TIMEZONE_LABELS: Record<string, string> = {
  "Asia/Jakarta": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

export const TIMEZONE_OPTIONS = Object.entries(TIMEZONE_LABELS).map(
  ([value, label]) => ({ value, label }),
);
