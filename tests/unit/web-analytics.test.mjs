import {test} from "node:test";
import assert from "node:assert/strict";
import {publicAnalyticsPath,probableBot,campaignTag,trafficSource,sourceFromReferrer} from "../../lib/platform/web-analytics.ts";
test("public-only paths with no query or personal token",()=>{
 assert.equal(publicAnalyticsPath("/tr/dergiler/sayi-05"),"/tr/dergiler/sayi-05");
 for(const path of ["/admin","/portal/login","/tr?email=a","/tr/../portal","/en/dergiler/test/extra","/tr/unknown"])assert.equal(publicAnalyticsPath(path),null);
});
test("reject known automated traffic",()=>{
 for(const ua of ["GPTBot","curl/8.6","HeadlessChrome","ClaudeBot","python-requests",""])assert.equal(probableBot(ua),true);
 assert.equal(probableBot("Mozilla/5.0 Chrome/130.0 Safari/537.36"),false);
});
test("controlled attribution",()=>{
 assert.equal(campaignTag("Dergi-Sayi-05"),"dergi-sayi-05");
 assert.equal(campaignTag("test@example.com"),"");
 assert.equal(trafficSource("linkedin"),"linkedin");
 assert.equal(trafficSource("unknown"),"other");
 assert.equal(sourceFromReferrer("https://www.linkedin.com/feed/","https://ytucore.com"),"linkedin");
 assert.equal(sourceFromReferrer("https://linkedin.com.evil.test/","https://ytucore.com"),"referral");
});
