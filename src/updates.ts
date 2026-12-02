/** Stable numeric versions only; GitHub's latest endpoint excludes prereleases. */
export function parseVersion(value: string): [number,number,number] | null {
 const m = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(value.trim());
 if (!m) return null;
 const values=m.slice(1).map(Number);
 if (!values.every(Number.isSafeInteger)) return null;
 return [values[0],values[1],values[2]];
}
export function compareVersions(a:string,b:string): number {
 const x=parseVersion(a),y=parseVersion(b);
 if(!x||!y) throw new Error('Версия релиза должна иметь формат 0.1.1 или v0.1.1.');
 for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]>y[i]?1:-1;}
 return 0;
}
