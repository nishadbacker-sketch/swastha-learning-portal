"use client";
import {useEffect,useState} from "react";
import {supabase} from "../../lib/supabase";

type Counts={completed_assessments:number;meta_trial_completed_assessments:number;other_or_unattributed:number};
export default function CampaignMeasurement(){
 const [data,setData]=useState<Counts|null>(null);
 const [error,setError]=useState("");
 const [refresh,setRefresh]=useState(0);
 useEffect(()=>{
  let active=true;const controller=new AbortController();
  async function load(){
   setData(null);setError("");
   try{
    if(!supabase)throw new Error("Reporting unavailable.");
    const {data:session}=await supabase.auth.getSession();
    if(!session.session?.access_token)throw new Error("Sign in to view reporting.");
    const response=await fetch("/api/admin/campaign-measurement",{headers:{Authorization:"Bearer "+session.session.access_token},cache:"no-store",signal:controller.signal});
    if(!response.ok)throw new Error("Campaign reporting unavailable.");
    const result=await response.json();
    if(active)setData(result);
   }catch(e){if(active)setError(e instanceof Error?e.message:"Reporting unavailable.");}
  }
  void load();return()=>{active=false;controller.abort();};
 },[refresh]);
 return <section aria-label="Campaign measurement" style={{background:"#fff",border:"1px solid #dce8e1",padding:20,borderRadius:13,marginBottom:14}}>
  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
   <div><h2 style={{fontSize:19,margin:"0 0 5px"}}>Campaign measurement</h2><p style={{fontSize:13,color:"#64748b",margin:0}}>Last 30 days · Internal reporting only</p></div>
   <button type="button" onClick={()=>setRefresh(n=>n+1)} style={{border:"1px solid #dce8e1",borderRadius:8,background:"#fff",padding:"8px 12px",cursor:"pointer"}}>Refresh</button>
  </div>
  {error?<p role="alert">{error}</p>:!data?<p role="status">Loading campaign counts…</p>:<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:12,marginTop:16}}>
   {[["Completed assessments",data.completed_assessments],["Meta trial · opted in",data.meta_trial_completed_assessments],["Other / unattributed",data.other_or_unattributed]].map(([label,value])=><div key={label} style={{padding:14,background:"#f8faf7",borderRadius:9}}><div style={{fontSize:13,color:"#64748b"}}>{label}</div><strong style={{fontSize:28,color:"#176b58"}}>{value}</strong></div>)}
  </div>}
  <p style={{fontSize:12,color:"#64748b",marginBottom:0}}>The optional campaign label is not proof of an ad click. No assessment data is sent to Meta. Unattributed includes parents who decline measurement.</p>
 </section>;
}
