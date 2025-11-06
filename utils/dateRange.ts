/**
 * Determines the date range for API queries based on CLI arguments.
 * Supports custom dates and presets (today, yesterday, last-month, month-to-date, year-to-date).
 * Defaults to yesterday if not provided.
 * @param args The parsed CLI arguments object
 * @returns An object with fromDate and toDate in YYYY-MM-DD format
 */
export function getDateRangeFromArgs(args: any): { fromDate: string, toDate: string } {
  function getDateString(date: Date): string {
    // Returns YYYY-MM-DD in local time
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  function getYesterday(): string {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return getDateString(d);
  }
  function getFirstOfLastMonth(): string {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    d.setDate(1);
    return getDateString(d);
  }
  function getLastOfLastMonth(): string {
    const d = new Date();
    d.setDate(0);
    return getDateString(d);
  }
  function getFirstOfThisMonth(): string {
    const d = new Date();
    d.setDate(1);
    return getDateString(d);
  }
  function getLastOfThisMonth(): string {
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    d.setDate(0);
    return getDateString(d);
  }
  function getFirstOfThisYear(): string {
    const d = new Date();
    d.setMonth(0, 1);
    return getDateString(d);
  }

  const today = getDateString(new Date());
  const yesterday = getYesterday();

  if (args.today) {
    return { fromDate: today, toDate: today };
  }
  if (args.yesterday) {
    return { fromDate: yesterday, toDate: yesterday };
  }
  if (args['last-month']) {
    return { fromDate: getFirstOfLastMonth(), toDate: getLastOfLastMonth() };
  }
  if (args['current-month']) {
    return { fromDate: getFirstOfThisMonth(), toDate: getLastOfThisMonth() };
  }
  if (args['month-to-date']) {
    return { fromDate: getFirstOfThisMonth(), toDate: today };
  }
  if (args['year-to-date']) {
    return { fromDate: getFirstOfThisYear(), toDate: today };
  }
  const fromDate = args.fromDate;
  const toDate = args.toDate;
  if (fromDate || toDate) {
    return {
      fromDate: fromDate || getYesterday(),
      toDate: toDate || getYesterday()
    };
  }
  // Default: yesterday
  const defaultDate = getYesterday();
  return { fromDate: defaultDate, toDate: defaultDate };
}

/**
 * Returns an array of dates between two YYYY-MM-DD strings (inclusive).
 * @param fromDate Start date in YYYY-MM-DD format
 * @param toDate End date in YYYY-MM-DD format
 */
export function getDatesInRange(fromDate: string, toDate: string): string[] {
  const result: string[] = [];
  // Parse as local date to avoid timezone issues
  const [fromYear, fromMonth, fromDay] = fromDate.split('-').map(Number);
  const [toYear, toMonth, toDay] = toDate.split('-').map(Number);
  const start = new Date(fromYear, fromMonth - 1, fromDay);
  const end = new Date(toYear, toMonth - 1, toDay);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    result.push(`${year}-${month}-${day}`);
  }
  return result;
}

/**
 * Converts a YYYY-MM-DD date string to MM-YY format for invoice API.
 * @param date Date in YYYY-MM-DD format
 * @returns Date in MM-YY format
 */
export function dateToMonthYear(date: string): string {
  const [year, month] = date.split('-');
  const shortYear = year.slice(2); // Get last 2 digits of year
  return `${month}-${shortYear}`;
}
