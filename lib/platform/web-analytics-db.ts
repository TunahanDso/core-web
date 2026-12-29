import {env,type D1Database} from "cloudflare:workers";
const schema=`CREATE TABLE IF NOT EXISTS web_analytics_hourly (
  hour TEXT NOT NULL, kind TEXT NOT NULL, path TEXT NOT NULL, asset TEXT NOT NULL,
  source TEXT NOT NULL, medium TEXT NOT NULL, campaign TEXT NOT NULL,
  country TEXT NOT NULL, device TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
  sessions INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(hour,kind,path,asset,source,medium,campaign,country,device)
)`;
let ready:Promise<unknown>|undefined;
export async function analyticsDb():Promise<D1Database>{
  const database=env.DB;
  if(!database)throw new Error("D1 unavailable");
  ready ??= database.prepare(schema).run().catch(error=>{ready=undefined;throw error});
  await ready;
  return database;
}
export type AnalyticsInput = {kind:"page"|"download";path:string;asset:string;source:string;medium:string;campaign:string;country:string;device:string;sessionStart:boolean};
export async function recordPublicAnalytics(input:AnalyticsInput){
  const database=await analyticsDb();
  const hour=new Date().toISOString().slice(0,13)+":00:00Z";
  await database.prepare(`INSERT INTO web_analytics_hourly
    (hour,kind,path,asset,source,medium,campaign,country,device,n,sessions)
    VALUES (?,?,?,?,?,?,?,?,?,1,?) ON CONFLICT DO UPDATE SET n=n+1,sessions=sessions+excluded.sessions`)
    .bind(hour,input.kind,input.path,input.asset,input.source,input.medium,input.campaign,input.country,input.device,input.sessionStart?1:0).run();
}
type Row={label:string;count:number;sessions:number};
export async function getPublicAnalytics(days:number){
  const db=await analyticsDb();
  const cutoff=new Date(Date.now()-days*86400000).toISOString().slice(0,13)+":00:00Z";
  const total=db.prepare("SELECT COALESCE(SUM(CASE WHEN kind='page' THEN n ELSE 0 END),0) AS views, COALESCE(SUM(sessions),0) AS sessions, COALESCE(SUM(CASE WHEN kind='download' THEN n ELSE 0 END),0) AS downloads FROM web_analytics_hourly WHERE hour>=?").bind(cutoff).first<{views:number;sessions:number;downloads:number}>();
  const breakdown=(column:string,kind:string,limit=15)=>db.prepare("SELECT "+column+" AS label,SUM(n) AS count,SUM(sessions) AS sessions FROM web_analytics_hourly WHERE hour>=? AND kind=? GROUP BY 1 ORDER BY count DESC LIMIT "+limit).bind(cutoff,kind).all<Row>().then(r=>r.results??[]);
  const daily=db.prepare("SELECT substr(hour,1,10) AS label,SUM(n) AS count,SUM(sessions) AS sessions FROM web_analytics_hourly WHERE hour>=? AND kind='page' GROUP BY 1 ORDER BY 1").bind(cutoff).all<Row>().then(r=>r.results??[]);
  const applications=async()=>{
    // Existing contact submissions are authoritative, not browser events.
    try{
      const rows=await db.prepare("SELECT COALESCE(json_extract(data,'$.type'),'—') AS label,COUNT(*) AS count,0 AS sessions FROM atlas_mail WHERE created>=? GROUP BY 1 ORDER BY count DESC").bind(cutoff.slice(0,19).replace("T"," ")).all<Row>();
      return {available:true,rows:rows.results??[]};
    }catch{return {available:false,rows:[] as Row[]}}
  };
  const [totals,pages,sources,campaigns,downloads,countries,devices,daysRows,applicationsData]=await Promise.all([
    total,breakdown("path","page"),breakdown("source","page"),breakdown("CASE WHEN campaign='' THEN '(etiketsiz)' ELSE campaign END","page"),breakdown("asset","download"),breakdown("country","page"),breakdown("device","page"),daily,applications()
  ]);
  return {totals,pages,sources,campaigns,downloads,countries,devices,daysRows,applications:applicationsData};
}
