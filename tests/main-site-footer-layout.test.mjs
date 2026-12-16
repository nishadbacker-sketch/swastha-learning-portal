import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=(path)=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
const layout=read("app/layout.tsx");
const footer=read("app/components/main-website-footer.tsx");
const css=read("app/globals.css");
const parent=read("app/parent/dashboard/page.tsx");
test("One shared main-site footer renders through the root portal layout",()=>{
 assert.match(layout,/import MainWebsiteFooter from "\.\/components\/main-website-footer"/);
 assert.match(layout,/<MainWebsiteFooter \/>/);
 assert.match(footer,/<footer className="swastha-site-footer"/);
 assert.match(footer,/swastha-site-footer__about/);
 assert.match(footer,/swastha-site-footer__links/);
 assert.match(footer,/swastha-site-footer__contact/);
 assert.match(footer,/swastha-site-footer__bottom/);
 assert.match(footer,/© 2026 Swastha Learning Clinic\. All rights reserved\./);
 assert.doesNotMatch(parent,/<footer style=\{\{textAlign:"center",padding:24,color:gray\}\}/);
});
test("Footer retains existing official website URLs, logo, contact information and green colours",()=>{
 assert.match(footer,/https:\/\/swasthalearning\.com\/#top/);
 assert.match(footer,/https:\/\/swasthalearning\.com\/#appointment/);
 assert.match(footer,/https:\/\/swasthalearning\.com\/#faq/);
 assert.match(footer,/https:\/\/wa\.me\/919745333889/);
 assert.ok(footer.includes('href="tel:+919745333889"'));
 assert.ok(!footer.includes("919249056889"));
 assert.match(footer,/logoUrl/);
 assert.match(footer,/swastha-official-logo-transparent-20261216\.png/);
 assert.match(footer,/href="mailto:support@swasthalearning\.com"/);
 assert.match(footer,/MXVQ\+Q66, Perumbadappu,/);
 assert.match(footer,/Keralam 679580/);
 assert.match(footer,/Go to Free Assessment/);
 assert.match(footer,/Appointment Details/);
 assert.match(footer,/Start with a simple step/);
 assert.match(footer,/swastha-site-footer__action/);
 assert.match(css,/background:#f4c875/);
 assert.match(footer,/FAQs/);
 assert.doesNotMatch(footer,/Ask for clinic location/);
 assert.match(css,/\.swastha-site-footer__address span \{/);
 assert.match(css,/body footer\.swastha-site-footer \{/);
 assert.match(css,/background: #103c37/);
});
test("Footer stays in a responsive four-column layout without changing dashboard controls",()=>{
 assert.match(css,/grid-template-columns: 1\.4fr 1fr 1fr 1\.1fr/);
 assert.match(css,/@media \(max-width:760px\)/);
 assert.match(css,/grid-template-columns:1fr 1fr/);
 assert.match(css,/swastha-site-footer__bottom/);
 assert.match(css,/swastha-site-footer a:focus-visible/);
 assert.match(parent,/import ParentNotifications from/);
 assert.match(parent,/import ParentProgressSummary from/);
});

test("Footer credits website development using the preserved BENU’S NATURALS Crownstun logo",()=>{
 const crownstunLogo=read("public/crownstun-marketing-partner.svg");
 assert.match(footer,/Website Designed &amp; Developed by/);
 assert.match(footer,/src="\/crownstun-marketing-partner\.svg"/);
 assert.match(footer,/href="https:\/\/www\.crownstun\.com\/"/);
 assert.match(footer,/width=\{86\}/);
 assert.match(css,/swastha-site-footer__partner-logo/);
 assert.match(crownstunLogo,/viewBox="0 0 660 418"/);
 assert.match(crownstunLogo,/aria-label="CROWNSTUN Strategy Group"/);
});

test("Logged-in desktop footer clears the fixed staff sidebar while public and mobile footers stay full width",()=>{
 assert.match(css,/body:has\(\.swastha-staff-route \.swastha-staff-sidebar\) > footer\.swastha-site-footer\s*\{\s*width:calc\(100% - 294px\);\s*margin-left:294px;/);
 assert.match(css,/@media \(min-width:901px\) and \(max-width:1054px\)/);
 assert.match(css,/body:has\(\.swastha-staff-route\) > footer\.swastha-site-footer \{width:100%;margin-left:0;margin-right:0;\}/);
 assert.match(layout,/<body>\{children\}<MainWebsiteFooter \/><\/body>/);
});
