// مهامي وملاحظاتي V5.7
const key="my-tasks-widget-token";
const url="https://aseeri4422-design.github.io/my-tasks-notes/";
async function main(){
 if(!config.runsInWidget&&!Keychain.contains(key)){
  const a=new Alert();a.title="ربط مهامي";a.addTextField("رمز الربط");a.addAction("حفظ");a.addCancelAction("إلغاء");
  if(await a.presentAlert()===0){const t=a.textFieldValue(0).trim();if(/^[a-f0-9]{64}$/.test(t))Keychain.set(key,t);}
 }
 const w=new ListWidget();w.backgroundColor=new Color("#105e55");w.setPadding(12,12,12,12);w.url=url;w.refreshAfterDate=new Date(Date.now()+15*60000);
 const family=config.widgetFamily||"large";
 
 function line(parent,s,size,bold=false,color="#ffffff",limit=1){const row=parent===w?parent.addStack():parent;if(parent===w){row.layoutHorizontally();row.addSpacer();}const t=row.addText("\u200F"+String(s));t.font=bold?Font.boldSystemFont(size):Font.systemFont(size);t.textColor=new Color(color);t.lineLimit=limit;if(parent===w)t.rightAlignText();else t.centerAlignText();return t;}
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
  const shown=visible.slice(0,family==="large"?3:1);
  for(const [i,x] of shown.entries()){
   if(i>=0){w.addSpacer(7);const divider=w.addStack();divider.layoutHorizontally();divider.size=new Size(0,3);divider.backgroundColor=new Color("#d0ebe4");divider.cornerRadius=1;divider.addSpacer();w.addSpacer(7);}

   const color=late(x)?"#ffb4a8":/مهم|عاجل|high/i.test(x.priority||"")?"#ffe1a0":"#ffffff";
   line(w,(x.kind==="مهمة"?"":"ملاحظة • ")+(x.title||"بدون عنوان"),family==="large"?19:family==="small"?14:16,true,color);
   if(x.note)line(w,String(x.note).split("\n").map(s=>"\u200F"+s).join("\n"),family==="large"?16:family==="small"?11:13,false,"#ffffff",family==="large"?(shown.length<=2?5:2):1);
   const date=x.due&&Number.isFinite(Date.parse(x.due))?new Date(x.due).toLocaleString("ar-SA",{calendar:"gregory",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}):"دون موعد";
   line(w,(late(x)?"متأخرة • ":"")+date,family==="large"?14:11,false,color);w.addSpacer(4);
  }
  if(!visible.length)line(w,"لا توجد عناصر مفتوحة",13);
  if(visible.length>(family==="large"?3:1))line(w,"+"+(visible.length-(family==="large"?3:1))+" عناصر أخرى",10);
  w.addSpacer();line(w,"آخر قراءة "+new Date().toLocaleTimeString("ar-SA",{hour:"2-digit",minute:"2-digit"})+" • V5.7",10,false,"#d0ebe4");
 }catch(e){line(w,"تعذر تحديث البيانات",14,true,"#ffb4a8");line(w,e.message,12,false,"#ffffff",2);w.addSpacer();}
 Script.setWidget(w);if(!config.runsInWidget)await w.presentLarge();Script.complete();
}
await main();