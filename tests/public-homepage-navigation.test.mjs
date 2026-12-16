import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("Login and registration homepage links return to public website",()=>{
 const login=read("app/login/page.tsx");
 assert.ok(login.includes('className="auth-home" href="https://swasthalearning.com/"'));
 assert.ok(login.includes('className="brand" href="https://swasthalearning.com/"'));
 assert.ok(read("app/register/page.tsx").includes("<LoginPage initialRegister"));
 assert.ok(read("app/page.tsx").includes('redirect("/login")'));
});
