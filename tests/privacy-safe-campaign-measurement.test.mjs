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
