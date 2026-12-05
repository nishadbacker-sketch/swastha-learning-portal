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
test("only saved assessments are attributed; failure does not break intake",()=>{
  const p=read("app/api/appointment-intake/route.ts");
  assert.ok(p.indexOf('if (raw.campaign_source === "meta_trial"')>p.indexOf('db.rpc("swastha_record_public_screening"'));
  assert.match(p,/\.eq\("appointment_enquiry_id",enquiry\.id\)/);
  assert.match(p,/\.eq\("source","public_free_screening"\)/);
  assert.match(p,/catch\{console\.error\("Internal campaign attribution unavailable"\);\}/);
});
test("measurement route authenticates, checks admin role and reads only counts",()=>{
  const p=read("app/api/admin/campaign-measurement/route.ts");
  assert.match(p,/db\.auth\.getUser\(match\[1\]\)/);
  assert.match(p,/!roles\.has\(role\.role\)/);
  assert.match(p,/count:"exact",head:true/);
  assert.match(p,/Cache-Control":"private, no-store/);
  assert.doesNotMatch(p,/fbq\(|connect\.facebook\.net|graph\.facebook\.com|fbclid/);
});
