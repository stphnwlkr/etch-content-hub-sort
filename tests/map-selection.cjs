/* DOM regression checks for group isolation and selection-scoped connections. */
const { JSDOM } = require(process.env.JSDOM_MODULE || 'jsdom');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
(async () => {
const dom = new JSDOM(`<div id="host" class="etch-delta-map"><div class="delta-graph-stage" data-graph="stage"><input data-graph="search"><span data-graph="hint"></span><svg class="delta-graph-svg" data-graph="svg"><g data-graph="view"><g data-graph="edges"></g><g data-graph="nodes"></g><g data-graph="map"></g><g data-graph="agent"></g></g></svg><div class="delta-graph-filters" data-graph="filters"></div><div class="delta-graph-legend" data-graph="legend"></div><button data-graph="zoom-in"></button><button data-graph="zoom-out"></button><button data-graph="fit"></button><button data-graph="reset"></button></div></div>`, { url:'http://localhost/', runScripts:'outside-only', pretendToBeVisual:true });
const w=dom.window, doc=w.document, errors=[];
w.addEventListener('error',event=>errors.push(event.message));
w.Element.prototype.getBoundingClientRect=()=>({width:1000,height:700,left:0,top:0});
w.Element.prototype.setPointerCapture=()=>{};
w.SVGElement.prototype.getBBox=()=>({x:0,y:0,width:80,height:16});
w.SVGElement.prototype.getComputedTextLength=()=>80;
const style=doc.createElement('style');style.textContent=fs.readFileSync(path.join(__dirname,'../assets/connections.css'),'utf8');doc.head.append(style);
w.eval(fs.readFileSync(path.join(__dirname,'../assets/delta-graph.js'),'utf8'));
const data={front:1,site:'Fixture',nodes:[
 {id:'type:page',kind:'type',group:'page',label:'Pages'},
 {id:'post:1',kind:'post',group:'page',label:'Page A'},
 {id:'post:2',kind:'post',group:'page',label:'Page B'},
 {id:'type:post',kind:'type',group:'post',label:'Posts'},
 {id:'post:3',kind:'post',group:'post',label:'Post C'},
 {id:'post:4',kind:'post',group:'post',label:'Post D'},
 {id:'tax:topic',kind:'tax',group:'topic',label:'Topics'},
 {id:'term:1',kind:'term',group:'topic',label:'Topic one'},
 {id:'term:2',kind:'term',group:'topic',label:'Topic two'}
],edges:[
 ['type:page','post:1','has'],['post:2','post:1','parent'],
 ['type:post','post:3','has'],['type:post','post:4','has'],
 ['tax:topic','term:1','of'],['tax:topic','term:2','of'],
 ['post:1','post:3','link'],['post:2','post:3','link'],['post:3','post:1','link'],['post:4','post:3','link'],
 ['post:1','term:1','in'],['post:2','term:2','in']
].map(([source,target,kind])=>({source,target,kind}))};
let selected;
const engine=w.etchHubDeltaGraph(doc.querySelector('#host'),data,null,'graph',{keys:false,onSelect:node=>selected=node,isolateHint:'Cmd/Ctrl-click to isolate'});
const check=(ok,message)=>{assert.ok(ok,message);console.log('PASS: '+message);};
const node=label=>doc.querySelector(`[data-graph="nodes"] [aria-label="${label}"]`);
const key=(label,extra={})=>node(label).dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true,...extra}));
const chip=label=>[...doc.querySelectorAll('.delta-graph-chip')].find(el=>el.textContent.startsWith(label));
const toggle=label=>[...doc.querySelectorAll('.delta-graph-switch')].find(el=>el.textContent.startsWith(label));
const group=title=>selected?.groups.find(g=>g.title===title)?.items.map(n=>n.id)||[];
const pressed=()=>[...doc.querySelectorAll('.delta-graph-chip[aria-pressed="true"]')];
chip('Pages').dispatchEvent(new w.MouseEvent('click',{ctrlKey:true,bubbles:true}));
check(pressed().length===1&&pressed()[0]===chip('Pages'),'Ctrl-click isolates one group and synchronizes button states');
check(node('Post C').style.display==='none'&&node('Page A').style.display!=='none','Isolation hides other groups on the map');
chip('Pages').dispatchEvent(new w.MouseEvent('click',{ctrlKey:true,bubbles:true}));
check(pressed().length===3,'Repeating Ctrl-click on the isolated group restores every group');
chip('Topics').dispatchEvent(new w.MouseEvent('click',{metaKey:true,bubbles:true}));
check(pressed().length===1&&pressed()[0]===chip('Topics'),'Cmd-click isolates taxonomy groups');
chip('Pages').dispatchEvent(new w.MouseEvent('click',{metaKey:true,bubbles:true}));
check(pressed().length===1&&pressed()[0]===chip('Pages'),'Modifier-click can switch directly between isolated groups');
chip('Pages').dispatchEvent(new w.MouseEvent('click',{metaKey:true,bubbles:true}));
chip('Posts').click();check(chip('Posts').getAttribute('aria-pressed')==='false'&&pressed().length===2,'Ordinary clicks still toggle individual groups');chip('Posts').click();
key('Pages',{ctrlKey:true});check(pressed().length===1&&selected.id==='type:page','Ctrl-Enter isolates and selects a map group');
key('Pages',{ctrlKey:true});check(pressed().length===3,'Repeating keyboard isolation restores all groups');
node('Topics').dispatchEvent(new w.MouseEvent('pointerdown',{bubbles:true,clientX:5,clientY:5}));
node('Topics').dispatchEvent(new w.MouseEvent('pointerup',{bubbles:true,metaKey:true}));
check(pressed().length===1&&selected.id==='tax:topic','Cmd-pointer selection isolates the map hub');
doc.querySelector('[data-graph="reset"]').click();
check(pressed().length===3&&!selected,'Reset restores groups and clears selection');
key('Page A');check(group('Links to').includes('post:3')&&group('Linked from').includes('post:3'),'Entry selection exposes its incoming and outgoing links');
check(!group('Linked from').includes('post:4'),'Entry selection excludes another entry’s connections');
const nearBefore=[...doc.querySelectorAll('.delta-graph-edge.is-near')];engine.hover('post:4');
check(nearBefore.length===[...doc.querySelectorAll('.delta-graph-edge.is-near')].length&&nearBefore.every(el=>el.classList.contains('is-near')),'Hovering another item does not replace selected connections');
engine.hover(null);key('Pages');
check(JSON.stringify(group('Links to'))===JSON.stringify(['post:3']),'Group selection gathers and deduplicates visible members’ outgoing links');
check(group('Linked from').includes('post:3'),'Group selection gathers member incoming links');
check(group('Entries').includes('post:1')&&!group('Belongs to').includes('type:page'),'Group aggregation omits duplicate internal membership relationships');
check(JSON.stringify([...doc.querySelectorAll('[data-graph="edges"] > line')].flatMap((el,index)=>el.classList.contains('is-near')?[index]:[]))===JSON.stringify([0,1,6,7,8,10,11]),'Group selection highlights edges involving all visible members');
toggle('Links to').click();check(!group('Links to').length&&!group('Linked from').length,'Disabling Links refreshes the selected group’s sidebar');
toggle('Links to').click();check(group('Links to').includes('post:3'),'Re-enabling Links restores selected connections');
chip('Posts').click();check(!group('Links to').length,'Hidden destination groups disappear from selected connection results');chip('Posts').click();
toggle('Entries').click();check(!group('Links to').length&&!group('Filed under').length,'Hidden entries are excluded from a selected group’s scope');toggle('Entries').click();
key('Topics');check(group('Entries').includes('post:1')&&group('Entries').includes('post:2'),'Taxonomy selection gathers connections from its visible terms');
toggle('Terms').click();check(!group('Entries').length,'Hiding Terms updates taxonomy selection results');toggle('Terms').click();
key('Post C');chip('Posts').click();check(!selected&&!doc.querySelector('.delta-graph-svg.has-selection'),'Hiding the selected item clears selection and connection focus');
doc.querySelector('[data-graph="reset"]').click();
const search=doc.querySelector('[data-graph="search"]');search.value='Post D';search.dispatchEvent(new w.Event('input'));key('Page A');
check(doc.querySelector('.delta-graph-svg.has-search.has-selection'),'Selection is marked separately from an active search');
const lines=[...doc.querySelectorAll('[data-graph="edges"] > line')];
check(w.getComputedStyle(lines[6]).display!=='none'&&w.getComputedStyle(lines[9]).display==='none','Selection displays its own links and hides unrelated links while searching');
engine.select(null);check(doc.querySelector('.delta-graph-svg.has-search:not(.has-selection)'),'Clearing selection restores the active search state');
check(w.getComputedStyle(lines[9]).display!=='none'&&w.getComputedStyle(lines[6]).display==='none','Clearing selection restores search-filtered connection visibility');
check(w.getComputedStyle(doc.querySelector('[data-graph="filters"]')).gap==='8px'&&w.getComputedStyle(doc.querySelector('[data-graph="legend"]')).gap==='8px','Content-type buttons and display toggles have matching 8px row and column spacing');
check(chip('Pages').title.includes('Cmd/Ctrl'),'Group buttons expose the isolation instruction');
check(!errors.length,'Selection and isolation operations raise no DOM errors');
// Isolation must recover from an arbitrary zoom/pan and remain centered after animation frames.
doc.querySelector('[data-graph="reset"]').click();
const svg=doc.querySelector('[data-graph="svg"]'), view=doc.querySelector('[data-graph="view"]');
svg.dispatchEvent(new w.WheelEvent('wheel',{deltaY:-100,clientX:100,clientY:100,cancelable:true}));
chip('Pages').dispatchEvent(new w.MouseEvent('click',{ctrlKey:true,bubbles:true}));
const fitted=view.getAttribute('transform');
await new Promise(resolve=>setTimeout(resolve,60));
check(view.getAttribute('transform')===fitted,'Isolation cancels pending wheel zoom and keeps the fitted view stable');
const fitBounds=()=>{
 const transform=view.getAttribute('transform').match(/translate\(([^,]+),([^\)]+)\) scale\(([^\)]+)\)/).slice(1).map(Number);
 const points=[...doc.querySelectorAll('[data-graph="nodes"] > g')].filter(n=>n.style.display!=='none').map(n=>n.getAttribute('transform').match(/translate\(([^,]+),([^\)]+)\)/).slice(1).map(Number));
 const xs=points.map(p=>p[0]*transform[2]+transform[0]), ys=points.map(p=>p[1]*transform[2]+transform[1]);
 return {left:Math.min(...xs),right:Math.max(...xs),top:Math.min(...ys),bottom:Math.max(...ys)};
};
let bounds=fitBounds();
check(bounds.left>=0&&bounds.right<=1000&&bounds.top>=0&&bounds.bottom<=700,'All isolated content fits inside the viewport');
check(Math.abs((bounds.left+bounds.right)/2-500)<.001&&Math.abs((bounds.top+bounds.bottom)/2-350)<.001,'Isolation centers the visible content bounds');
key('Pages',{ctrlKey:true});
key('Pages',{ctrlKey:true});
bounds=fitBounds();
check(Math.abs((bounds.left+bounds.right)/2-500)<.001&&Math.abs((bounds.top+bounds.bottom)/2-350)<.001,'Keyboard hub isolation fits the group rather than centering only its hub');
await new Promise(resolve=>setTimeout(resolve,60));
bounds=fitBounds();
check(Math.abs((bounds.left+bounds.right)/2-500)<.001&&Math.abs((bounds.top+bounds.bottom)/2-350)<.001,'Isolated nodes do not drift away from their fitted center');
engine.destroy();dom.window.close();
})().catch(error=>{console.error(error);process.exitCode=1;});
