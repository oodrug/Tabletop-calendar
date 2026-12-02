export interface Month { name: string; days: number; holiday?: boolean }
export interface Calendar { months: Month[]; weekdays: string[] }
export interface GameDate { year: number; month: number; day: number; hour: number; minute: number }
export function validateCalendar(c: Calendar): string | null {
 if (!c || !Array.isArray(c.months) || !c.months.length || c.months.length > 100) return 'Нужно от 1 до 100 месяцев.';
 if (!Array.isArray(c.weekdays) || !c.weekdays.length || c.weekdays.length > 30 || c.weekdays.some(x => typeof x !== 'string' || !x.trim() || x.length > 100)) return 'Нужно от 1 до 30 непустых названий дней недели (до 100 символов).';
 if (c.months.some(m => !m || typeof m.name !== 'string' || !m.name.trim() || m.name.length > 100 || !Number.isInteger(m.days) || m.days < 1 || m.days > 1000)) return 'Укажите название каждого месяца и число дней от 1 до 1000.';
 return null;
}
export function validDate(c: Calendar, d: GameDate): boolean {
 return !!d && Number.isSafeInteger(d.year) && d.year >= 1 && d.year <= 1000000 && Number.isInteger(d.month) && d.month >= 0 && d.month < c.months.length && Number.isInteger(d.day) && d.day >= 1 && d.day <= c.months[d.month].days && Number.isInteger(d.hour) && d.hour >= 0 && d.hour < 24 && Number.isInteger(d.minute) && d.minute >= 0 && d.minute < 60;
}
export function ordinal(c: Calendar, d: GameDate): number {
 if (!validDate(c,d)) throw new Error('Некорректная дата.');
 return (d.year - 1) * c.months.reduce((s,m)=>s+m.days,0) + c.months.slice(0,d.month).reduce((s,m)=>s+m.days,0) + d.day - 1;
}
export function fromOrdinal(c: Calendar, n: number, hour = 0, minute = 0): GameDate {
 const yearLength = c.months.reduce((s,m)=>s+m.days,0);
 if (!Number.isSafeInteger(n) || n < 0 || n >= yearLength * 1000000) throw new Error('Дата за пределами поддерживаемого диапазона лет (1–1000000).');
 const year = Math.floor(n/yearLength)+1; let remaining=n%yearLength; let month=0;
 while (remaining >= c.months[month].days) remaining -= c.months[month++].days;
 return {year,month,day:remaining+1,hour,minute};
}
export function advance(c: Calendar, d: GameDate, days: number, hours: number, minutes: number): GameDate {
 if (![days,hours,minutes].every(x=>Number.isSafeInteger(x) && x>=0)) throw new Error('Введите неотрицательные целые числа.');
 const added = days*1440+hours*60+minutes;
 if (!Number.isSafeInteger(added)) throw new Error('Слишком большой промежуток.');
 const total = d.hour*60+d.minute+added;
 if (!Number.isSafeInteger(total)) throw new Error('Слишком большой промежуток.');
 return fromOrdinal(c,ordinal(c,d)+Math.floor(total/1440),Math.floor((total%1440)/60),total%60);
}
export function weekday(c: Calendar, d: GameDate): number {
 if (!validDate(c,d)) throw new Error('Некорректная дата.');
 const regularYear = c.months.filter(m=>!m.holiday).reduce((s,m)=>s+m.days,0);
 const previous = c.months.slice(0,d.month).filter(m=>!m.holiday).reduce((s,m)=>s+m.days,0);
 return ((d.year-1)*regularYear+previous+(c.months[d.month].holiday?0:d.day-1))%c.weekdays.length;
}
export function time(d: GameDate): string { return `${String(d.hour).padStart(2,'0')}:${String(d.minute).padStart(2,'0')}`; }
