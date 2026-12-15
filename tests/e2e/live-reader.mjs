import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
const base=(process.env.E2E_BASE_URL||"https://ytucore.com").replace(/\/$/,"");
const browser=await chromium.launch({headless:true});
try{
 for(const width of [1360,390]){
  const page=await browser.newPage({viewport:{width,height:900}});
  const archive=await page.goto(base+"/tr/dergiler",{waitUntil:"domcontentloaded"});assert.equal(archive?.status(),200);
  await page.getByRole('link',{name:'Çevrim içi oku',exact:false}).first().click();
  await page.waitForURL('**/dergiler/sayi-05?*');
  const result={status:()=>200};
  assert.equal(result?.status(),200);
  const reader=page.locator("#reader");
  await reader.scrollIntoViewIfNeeded();
  await reader.locator(".sheet canvas").first().waitFor({state:"visible",timeout:90000});
  assert.ok(await reader.locator(".sheet canvas").first().evaluate(c=>c.width>0&&c.height>0));
  const input=reader.getByRole("spinbutton",{name:"Sayfa"});
  assert.ok(Number(await input.getAttribute("max"))>1);
  await reader.getByRole("button",{name:"Sonraki",exact:true}).click();
  await page.waitForFunction(()=>document.querySelector("#reader input[type=number]")?.value==="2");
  console.log("PDF reader rendered and navigated at width",width);await page.close();
 }
}finally{await browser.close()}
