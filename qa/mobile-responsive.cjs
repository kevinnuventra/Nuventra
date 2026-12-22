const {chromium}=require('playwright');
const fs=require('fs');
const assert=require('node:assert/strict');
(async()=>{
const pages=fs.readdirSync('.').filter(x=>x.endsWith('.html')&&!x.startsWith('preview-'));
const browser=await chromium.launch({headless:true});
const failures=[];
let tested=0;
for(const width of [320,375,390,430,768,1440]){
const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<768,hasTouch:width<768,deviceScaleFactor:1});
const page=await ctx.newPage();
for(const file of pages){
const issues=[];
try{
const resp=await page.goto('http://127.0.0.1:4173/'+file,{waitUntil:'load'});
assert.equal(resp.status(),200);
await page.locator('h1').first().waitFor({state:'visible'});
const dims=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,brokenImages:[...document.images].filter(i=>!i.complete||i.naturalWidth===0).map(i=>i.src),overflow:[...document.querySelectorAll('body *')].filter(e=>{let r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1&&!e.closest('.hero,.footer,.page-hero')}).map(e=>e.tagName+'.'+String(e.className).slice(0,40)).slice(0,8)}));
if(dims.scroll>dims.viewport+1)issues.push('Horizontal overflow '+JSON.stringify(dims));
if(dims.brokenImages.length)issues.push('Broken images '+dims.brokenImages);
const menu=page.locator('#primary-nav');
const button=page.locator('.mobile-note');
if(width<1151){
assert.equal(await button.isVisible(),true,'Menu button is hidden');
assert.equal(await menu.isVisible(),false,'Menu initially visible');
await button.click();
assert.equal(await button.getAttribute('aria-expanded'),'true');
assert.equal(await menu.isVisible(),true,'Menu failed to open');
assert.equal(await menu.locator('a[href="customer-support.html"]').isVisible(),true,'Customer Support link hidden');
await button.click();
assert.equal(await button.getAttribute('aria-expanded'),'false');
assert.equal(await menu.isVisible(),false,'Menu failed to close');
}else assert.equal(await menu.isVisible(),true);
const actions=page.locator('.hero-actions a');
for(const action of await actions.all()){
await action.scrollIntoViewIfNeeded();
const clickable=await action.evaluate(e=>{let r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});
if(!clickable)issues.push('CTA obstructed: '+await action.innerText());
}
if(file==='faqs.html'){
const first=page.locator('details.faq').first();
await first.locator('summary').click();
assert.equal(await first.getAttribute('open'),'');
await first.locator('summary').click();
assert.equal(await first.getAttribute('open'),null);
}
if(file==='index.html'&&width<1151){
await button.click();
await menu.locator('a[href="customer-support.html"]').click();
assert.ok(page.url().endsWith('/customer-support.html'),'Customer Support navigation failed');
}
}catch(e){issues.push(e.message)}
tested++;
if(issues.length){failures.push({width,file,issues});console.log('FAIL',width,file,JSON.stringify(issues));}
else console.log('PASS',width,file);
}
await ctx.close();
}
await browser.close();
console.log(JSON.stringify({tested,passed:tested-failures.length,failures},null,2));
if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
