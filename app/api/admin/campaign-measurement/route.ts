import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";

export const dynamic="force-dynamic";
const roles=new Set(["owner","admin","clinic_admin"]);
const reply=(body:unknown,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"}});

// Aggregate-only first-party marketing report. No child details, click IDs,
// answers, user-level exports, Meta Pixel or external advertising requests.
export async function GET(request:NextRequest){
  const match=/^Bearer ([A-Za-z0-9_.-]+)$/.exec(request.headers.get("authorization")||"");
  if(!match)return reply({error:"Sign in to the clinic administration portal."},401);
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)return reply({error:"Reporting is unavailable."},503);
  const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:auth,error:authError}=await db.auth.getUser(match[1]);
  if(authError||!auth.user)return reply({error:"Session expired."},401);
  const {data:role,error:roleError}=await db.from("user_roles").select("role").eq("user_id",auth.user.id).maybeSingle();
  if(roleError)return reply({error:"Unable to verify permissions."},503);
  if(!role||!roles.has(role.role))return reply({error:"Administrator access required."},403);
  const end=new Date();
  const start=new Date(end.getTime()-30*24*60*60*1000);
  const base=()=>db.from("child_screening_submissions").select("id",{count:"exact",head:true})
    .gte("completed_at",start.toISOString()).lt("completed_at",end.toISOString());
  const [all,meta]=await Promise.all([base(),base().eq("source","public_free_screening_meta_trial")]);
  if(all.error||meta.error||all.count===null||meta.count===null)return reply({error:"Unable to load assessment counts."},503);
  return reply({window_start:start.toISOString(),window_end:end.toISOString(),
    completed_assessments:all.count,meta_trial_completed_assessments:meta.count,
    other_or_unattributed:all.count-meta.count,attribution:"coarse campaign label; not a verified ad click"});
}
