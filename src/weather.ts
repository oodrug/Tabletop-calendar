import {Calendar,GameDate,ordinal,fromOrdinal} from './calendar';
export interface Weather { date:GameDate; temperature:'normal'|'colder'|'hotter'; deviation:number; wind:'none'|'light'|'strong'; precipitation:'none'|'light'|'strong'; duration:number; remaining:number }
export type Roll=(sides:number)=>number;
export const randomRoll:Roll=(sides)=>Math.floor(Math.random()*sides)+1;
export function rollWeather(date:GameDate,roll:Roll=randomRoll):Weather {
 const duration=roll(10),t=roll(20);let temperature:Weather['temperature']='normal',deviation=0;
 if(t>=15){temperature=t<=17?'colder':'hotter';deviation=roll(4)*5;}
 const w=roll(20), p=roll(20);
 return {date:{...date,hour:0,minute:0},temperature,deviation,wind:w<=12?'none':w<=17?'light':'strong',precipitation:p<=12?'none':p<=17?'light':'strong',duration,remaining:duration};
}
export function dateKey(d:GameDate):string{return `${d.year}:${d.month}:${d.day}`}
export function createWeatherThrough(c:Calendar,weather:Record<string,Weather>,start:GameDate,end:GameDate,roll:Roll=randomRoll):Record<string,Weather> {
 const a=ordinal(c,start),b=ordinal(c,end); if(b-a>10000)throw new Error('За один раз можно переместиться вперёд не более чем на 10 000 дней: это ограничение для генерации погоды.');
 const out={...weather};
 const first=b<a?b:a;
 for(let i=first;i<=b;i++){
  const d=fromOrdinal(c,i),key=dateKey(d);if(out[key])continue;
  const prev=i>0?out[dateKey(fromOrdinal(c,i-1))]:undefined;
  out[key]=prev&&prev.remaining>1?{...prev,date:d,remaining:prev.remaining-1}:rollWeather(d,roll);
 }
 return out;
}
export function weatherText(w:Weather):string {
 const t=w.temperature==='normal'?'Обычная для сезона':`На ${w.deviation}° ${w.temperature==='colder'?'холоднее':'жарче'} обычного`;
 const winds={none:'нет',light:'лёгкий',strong:'сильный'};const precip={none:'нет',light:'лёгкий дождь или снегопад',strong:'сильный дождь или снегопад'};
 return `Температура: ${t}. Ветер: ${winds[w.wind]}. Осадки: ${precip[w.precipitation]}. Продолжительность: ${w.duration} дн.; осталось включая этот день: ${w.remaining} дн.`;
}
