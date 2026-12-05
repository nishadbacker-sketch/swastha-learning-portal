import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=(path)=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("only allowlisted campaign source passes trusted assessment handoff",()=>{
  const p=read("app/free-assessment/page.tsx");
  assert.match(p,/!allowed\.has\(event\.origin\)\|\|event\.source!==sender/);
  assert.match(p,/d\.campaign_source==="meta_trial"\?"meta_trial":null/);
  assert.match(p,/campaignSource\.current==="meta_trial"\?\{campaign_source:"meta_trial"\}/);
});
test("source is allowlisted before the existing atomic intake RPC",()=>{
  const p=read("app/api/appointment-intake/route.ts");
  const start=p.indexOf('db.rpc("swastha_record_public_screening"');
  const block=p.slice(start,p.indexOf("if(screenError)",start));
  assert.ok(start>=0);
  assert.ok(block.includes('campaign_source:raw.campaign_source==="meta_trial"?"meta_trial":null'));
  assert.doesNotMatch(p,/\.update\(\{source:/);
});
test("measurement route authenticates, checks admin role and reads only counts",()=>{
  const p=read("app/api/admin/campaign-measurement/route.ts");
  assert.match(p,/db\.auth\.getUser\(match\[1\]\)/);
  assert.match(p,/!roles\.has\(role\.role\)/);
  assert.match(p,/count:"exact",head:true/);
  assert.match(p,/Cache-Control":"private, no-store/);
  assert.doesNotMatch(p,/fbq\(|connect\.facebook\.net|graph\.facebook\.com|fbclid/);
});

import vm from "node:vm";
import ts from "typescript";

// Execute the actual reporting handler with a synthetic Supabase client.
// The database transaction itself is exercised separately on isolated staging.
const compiledRoute=ts.transpileModule(read("app/api/admin/campaign-measurement/route.ts"),{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
}).outputText;

function harness({role="admin",valid=true,roleError=false,countError=false,configured=true}={}){
  const calls=[];
  const db={
    auth:{getUser:async(token)=>{
      calls.push(["verify",token]);
      return {data:{user:valid?{id:"synthetic-admin"}:null},error:valid?null:{message:"invalid"}};
    }},
    from(table){
      calls.push(["table",table]);
      if(table==="user_roles"){
        const q={
          select(columns){assert.equal(columns,"role");return q;},
          eq(column,value){assert.equal(column,"user_id");assert.equal(value,"synthetic-admin");return q;},
          async maybeSingle(){return {data:role?{role}:null,error:roleError?{message:"unavailable"}:null};}
        };
        return q;
      }
      assert.equal(table,"child_screening_submissions");
      let source=null;
      const q={
        select(columns,options){assert.equal(columns,"id");assert.equal(options.count,"exact");assert.equal(options.head,true);return q;},
        gte(column,value){assert.equal(column,"completed_at");assert.ok(Number.isFinite(Date.parse(value)));return q;},
        lt(column,value){assert.equal(column,"completed_at");assert.ok(Number.isFinite(Date.parse(value)));return q;},
        eq(column,value){assert.equal(column,"source");assert.equal(value,"public_free_screening_meta_trial");source=value;return q;},
        then(resolve,reject){return Promise.resolve({count:countError?null:source?1:3,error:countError?{message:"unavailable"}:null}).then(resolve,reject);}
      };
      return q;
    }
  };
  const exports={};
  const context={
    exports,
    process:{env:configured?{NEXT_PUBLIC_SUPABASE_URL:"https://synthetic.invalid",SUPABASE_SERVICE_ROLE_KEY:"synthetic-only"}:{}},
    require(module){
      if(module==="next/server")return {NextResponse:{json:(body,options)=>({body,...options})}};
      if(module==="@supabase/supabase-js")return {createClient:()=>db};
      throw new Error("Unexpected dependency: "+module);
    }
  };
  vm.runInNewContext(compiledRoute,context);
  return {calls,async get(header="Bearer synthetic.jwt.token"){return exports.GET({headers:new Headers(header?{authorization:header}:{})});}};
}

test("runtime: unauthenticated and invalid tokens cannot read counts",async()=>{
  const missing=harness();
  assert.equal((await missing.get("")).status,401);
  assert.equal(missing.calls.length,0);
  const invalid=harness({valid:false});
  assert.equal((await invalid.get()).status,401);
  assert.ok(!invalid.calls.some(c=>c[0]==="table"));
});

test("runtime: parent, student, teacher and unknown roles receive 403",async()=>{
  for(const role of ["parent","student","teacher","unknown",null]){
    const h=harness({role});
    assert.equal((await h.get()).status,403);
    assert.ok(!h.calls.some(c=>c[1]==="child_screening_submissions"));
  }
});

test("runtime: authorized administrators get only aggregate counts and no-store headers",async()=>{
  for(const role of ["owner","admin","clinic_admin"]){
    const h=harness({role});
    const response=await h.get();
    assert.equal(response.status,200);
    assert.equal(response.body.completed_assessments,3);
    assert.equal(response.body.meta_trial_completed_assessments,1);
    assert.equal(response.body.other_or_unattributed,2);
    assert.equal(response.headers["Cache-Control"],"private, no-store, max-age=0");
    assert.deepEqual(Object.keys(response.body).sort(),["attribution","completed_assessments","meta_trial_completed_assessments","other_or_unattributed","window_end","window_start"].sort());
  }
});

test("runtime: configuration, role and count failures fail closed",async()=>{
  for(const options of [{configured:false},{roleError:true},{countError:true}]){
    const h=harness(options);
    const response=await h.get();
    assert.equal(response.status,503);
    assert.equal(Object.keys(response.body).length,1);
    assert.equal(typeof response.body.error,"string");
  }
});
