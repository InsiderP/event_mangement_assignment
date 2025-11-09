import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc.js';
import timezone from 'dayjs/plugin/timezone.js';

dayjs.extend(utc)
dayjs.extend(timezone)

export function toUtc(dateTimeString, tz) {
  return dayjs.tz(dateTimeString, tz).utc().toDate()
}

export function fromUtcToTz(date, tz) {
  return dayjs.utc(date).tz(tz).format()
}

export function isEndAfterStart(startUtc, endUtc) {
  return dayjs(endUtc).isAfter(dayjs(startUtc))
}