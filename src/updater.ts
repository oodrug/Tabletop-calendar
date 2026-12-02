import {compareVersions,parseVersion} from './updates';
const API='https://api.github.com/repos/oodrug/Tabletop-calendar/releases/latest';
const PREFIX='https://github.com/oodrug/Tabletop-calendar/releases/download/';
const NAMES=['main.js','styles.css','manifest.json'] as const;
type Name=typeof NAMES[number];
type Response={status:number; json:unknown; text:string};
type Request=(url:string)=>Promise<Response>;
type Adapter={read:(path:string)=>Promise<string>;write:(path:string,data:string)=>Promise<void>};
type Release={tag_name:string;assets:{name:string;browser_download_url:string;size:number}[]};
export type Result={updated:boolean;message:string};
export async function updateFromGithub(request:Request,adapter:Adapter,dir:string,current:string,apiSupported:(version:string)=>boolean):Promise<Result>{
 const r=await request(API);
 if(r.status===404)throw new Error('Репозиторий недоступен или стабильный релиз ещё не опубликован.');
 if(r.status===403||r.status===429)throw new Error('GitHub отклонил запрос или превышен лимит запросов.');
 if(r.status!==200)throw new Error(`GitHub API: HTTP ${r.status}.`);
 const raw=r.json as Partial<Release> | null;
 if(!raw||typeof raw.tag_name!=='string'||!parseVersion(raw.tag_name)||!Array.isArray(raw.assets))throw new Error('Некорректный тег или данные релиза GitHub.');
 const tag=raw.tag_name;
 if(compareVersions(tag,current)<=0)return {updated:false,message:`Обновлений нет. Последний релиз: ${tag}.`};
 const files={} as Record<Name,string>;
 for(const name of NAMES){
  const matches=raw.assets.filter(a=>a && a.name===name);
  if(matches.length!==1)throw new Error(`В релизе должен быть один файл ${name}.`);
  const asset=matches[0];const expected=PREFIX+encodeURIComponent(tag)+'/'+name;
  if(asset.browser_download_url!==expected||!Number.isSafeInteger(asset.size)||asset.size<=0||asset.size>5_000_000)throw new Error(`Недопустимый файл ${name} в релизе.`);
  const file=await request(asset.browser_download_url);if(file.status!==200)throw new Error(`Ошибка загрузки ${name}: HTTP ${file.status}.`);
  if(!file.text || new TextEncoder().encode(file.text).length>5_000_000)throw new Error(`Файл ${name} пуст или слишком велик.`);
  files[name]=file.text;
 }
 let m:{id?:unknown;version?:unknown;minAppVersion?:unknown;isDesktopOnly?:unknown};
 try{m=JSON.parse(files['manifest.json'])}catch{throw new Error('Некорректный manifest.json релиза.');}
 if(!m||m.id!=='tabletop-calendar'||typeof m.version!=='string'||!parseVersion(m.version)||compareVersions(m.version,tag)!==0||typeof m.minAppVersion!=='string'||!apiSupported(m.minAppVersion)||m.isDesktopOnly===true)throw new Error('Манифест релиза не соответствует плагину, версии или установленному Obsidian.');
 if(!dir)throw new Error('Не удалось определить папку плагина.');
 const backups={} as Record<Name,string>;for(const n of NAMES)backups[n]=await adapter.read(`${dir}/${n}`);
 const written:Name[]=[];
 try{for(const n of NAMES){written.push(n);await adapter.write(`${dir}/${n}`,files[n]);}}
 catch(e){const failures:string[]=[];for(const n of written.reverse())try{await adapter.write(`${dir}/${n}`,backups[n]);}catch{failures.push(n)};throw new Error(`Не удалось установить обновление: ${e instanceof Error?e.message:String(e)}. ${failures.length?`Не удалось восстановить: ${failures.join(', ')}; восстановите их вручную из резервной копии.`:'Предыдущие файлы восстановлены.'}`)}
 return {updated:true,message:`Версия ${tag} установлена. Перезапустите Obsidian, чтобы применить обновление.`};
}
