// مهامي وملاحظاتي V5.9
const key="my-tasks-widget-token";
const url="https://aseeri4422-design.github.io/my-tasks-notes/";
async function main(){
 if(!config.runsInWidget&&!Keychain.contains(key)){
  const a=new Alert();a.title="ربط مهامي";a.addTextField("رمز الربط");a.addAction("حفظ");a.addCancelAction("إلغاء");
  if(await a.presentAlert()===0){const t=a.textFieldValue(0).trim();if(/^[a-f0-9]{64}$/.test(t))Keychain.set(key,t);}
 }
 const w=new ListWidget();w.backgroundColor=new Color("#105e55");w.setPadding(12,12,12,12);w.url=url;w.refreshAfterDate=new Date(Date.now()+15*60000);
 const family=config.widgetFamily||"large";
 
 function line(parent,s,size,bold=false,color="#ffffff",limit=1){const row=parent===w?parent.addStack():parent;if(parent===w)row.layoutHorizontally();const t=row.addText("\u200F"+String(s));t.font=bold?Font.boldSystemFont(size):Font.systemFont(size);t.textColor=new Color(color);t.lineLimit=limit;if(parent===w){t.leftAlignText();row.addSpacer();}else t.centerAlignText();return t;}
 line(w,"مهامي وملاحظاتي",family==="large"?20:16,true);w.addSpacer(5);
 try{
  if(!Keychain.contains(key))throw Error("افتح Scriptable للربط");
  const q=new Request("https://sohgqgzcoryienqdctvt.supabase.co/rest/v1/rpc/widget_read");q.method="POST";q.headers={"apikey":"sb_publishable_nV0EAsse6dSRSBNpBEMUvA_sz06xdBn","Content-Type":"application/json","Cache-Control":"no-cache"};q.body=JSON.stringify({token:Keychain.get(key)});q.timeoutInterval=12;
  const data=await q.loadJSON();if(!data||!Array.isArray(data.entries))throw Error("تحقق من الربط والمزامنة");
  const entries=data.entries, tasks=entries.filter(x=>x.kind==="مهمة"),open=tasks.filter(x=>!x.done),late=x=>!x.done&&x.kind==="مهمة"&&x.due&&Date.parse(x.due)<Date.now();
  const visible=entries.filter(x=>x.kind!=="مهمة"||!x.done).sort((a,b)=>Number(Boolean(late(b)))-Number(Boolean(late(a)))||(Date.parse(a.due)||Infinity)-(Date.parse(b.due)||Infinity));
  if(family==="small"){line(w,open.length+" مفتوحة",23,true);line(w,open.filter(late).length+" متأخرة",14,true,"#ffb4a8");}
  else{const stats=w.addStack();stats.layoutHorizontally();stats.addSpacer();for(const [n,label,color] of [[open.length,"مفتوحة","#ffffff"],[tasks.length-open.length,"مكتملة","#b6f2ce"],[open.filter(late).length,"متأخرة","#ffb4a8"]]){const col=stats.addStack();col.layoutVertically();line(col,n,19,true,color);line(col,label,11,false,color);stats.addSpacer();}}
  w.addSpacer(5);
  const capacity=family==="large"?4:family==="medium"?2:1;
  const shown=visible.slice(0,capacity);
  function rule(){const d=w.addStack();d.layoutHorizontally();d.size=new Size(0,2);d.backgroundColor=new Color("#d0ebe4");d.addSpacer();}
  function cell(parent,x,paired){
   const color=late(x)?"#ffb4a8":/مهم|عاجل|high/i.test(x.priority||"")?"#ffe1a0":"#ffffff";
   function right(s,size,bold,ink,limit){const row=parent.addStack();row.layoutHorizontally();const t=row.addText("\u200F"+String(s));t.font=bold?Font.boldSystemFont(size):Font.systemFont(size);t.textColor=new Color(ink);t.lineLimit=limit;t.leftAlignText();row.addSpacer();}
   right((x.kind==="مهمة"?"":"ملاحظة • ")+(x.title||"بدون عنوان"),family==="large"?17:14,true,color,paired?2:1);
   if(x.note)right(String(x.note).split("\n").map(s=>"\u200F"+s).join("\n"),family==="large"?15:11,false,"#ffffff",family==="large"?(shown.length<=2?5:2):1);
   const date=x.due&&Number.isFinite(Date.parse(x.due))?new Date(x.due).toLocaleString("ar-SA",{calendar:"gregory",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}):"دون موعد";
   right((late(x)?"متأخرة • ":"")+date,family==="large"?12:10,false,color,2);
  }
  const step=family==="small"?1:2;
  const width=Math.floor((Device.screenSize().width-64-24-14)/2);
  for(let i=0;i<shown.length;i+=step){
   rule();w.addSpacer(5);
   const paired=step===2&&i+1<shown.length;
   if(paired){
    const row=w.addStack();row.layoutHorizontally();row.topAlignContent();row.spacing=6;
    const first=row.addStack();first.layoutVertically();first.size=new Size(width,0);cell(first,shown[i],true);
    const divider=row.addStack();divider.layoutVertically();divider.size=new Size(2,family==="large"?(shown.length<=2?108:76):46);divider.backgroundColor=new Color("#d0ebe4");divider.addSpacer();
    const second=row.addStack();second.layoutVertically();second.size=new Size(width,0);cell(second,shown[i+1],true);
   }else{const single=w.addStack();single.layoutVertically();cell(single,shown[i],false);}
   w.addSpacer(5);
  }
  if(!visible.length)line(w,"لا توجد عناصر مفتوحة",13);
  if(visible.length>capacity)line(w,"+"+(visible.length-capacity)+" عناصر أخرى",10);
  w.addSpacer();line(w,"آخر قراءة "+new Date().toLocaleTimeString("ar-SA",{hour:"2-digit",minute:"2-digit"})+" • V5.9",10,false,"#d0ebe4");
 }catch(e){line(w,"تعذر تحديث البيانات",14,true,"#ffb4a8");line(w,e.message,12,false,"#ffffff",2);w.addSpacer();}
 Script.setWidget(w);if(!config.runsInWidget)await w.presentLarge();Script.complete();
}
await main();