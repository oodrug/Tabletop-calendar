import {GameDate} from './calendar';
export interface RecurringEvent { date: GameDate; annual?: boolean }
/** The anchor year is the first occurrence; annual events recur on the same month and day. */
export function occursOn(e:RecurringEvent,d:GameDate):boolean {
 return e.date.month===d.month && e.date.day===d.day && (e.annual ? d.year>=e.date.year : d.year===e.date.year);
}
