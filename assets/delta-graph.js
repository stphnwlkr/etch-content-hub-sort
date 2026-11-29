/**
 * Delta 0.5.0 map renderer, adapted for Etch Content Hub Sort.
 * Copyright 21Press. GPL-2.0-or-later; distributed with this GPL-3.0-or-later plugin.
 * Source: delta/assets/frontend/front-panel/chunks/MapView-CwFcTmCM.js
 * Changes: isolated DOM renderer, plugin storage namespace, local marker IDs, and steady graph highlighting.
 */
(()=>{
function jt(m,d,h,l="graph",p={}){const v="http://www.w3.org/2000/svg",x=e=>m.querySelector('[data-graph="'+e+'"]'),k=x("svg"),b=x("view"),w=x("edges"),q=x("nodes"),M=x("panel"),W=x("filters"),E=x("legend"),C=x("search"),$=x("stage"),z=!p.onSelect&&!!M,P=()=>z&&!M.hidden?M.offsetWidth:0,D=new AbortController;let J=!0;const G=(e,s,t,a={})=>e.addEventListener(s,t,{...a,signal:D.signal}),te=["#3858e9","#0a9d8f","#9b51e0","#e0633a","#c9920a","#d6336c","#2f9e44","#5c7080"],se={type:9,tax:6,term:3.5,post:3.5},Q={has:"Entries",of:"Terms",uses:"Taxonomies",in:"Filed under",parent:"Parent / child",link:"Links in content"},me=[],fe={};d.nodes.forEach(e=>{e.group in fe||(fe[e.group]=te[me.length%te.length],me.push(e.group))});const I=new Map,j=d.nodes.map((e,s)=>{const t=s/d.nodes.length*Math.PI*2,a={...e,r:se[e.kind]||7,color:fe[e.group],x:p.layout?.pos[e.id]?.[0]??Math.cos(t)*300+(Math.random()-.5)*40,y:p.layout?.pos[e.id]?.[1]??Math.sin(t)*300+(Math.random()-.5)*40,vx:0,vy:0,links:[],hidden:!1};return I.set(e.id,a),a}),oe=d.edges.map(e=>({...e,s:I.get(e.source),t:I.get(e.target)})).filter(e=>e.s&&e.t);oe.forEach(e=>{e.s.links.push({edge:e,other:e.t,dir:"out"}),e.t.links.push({edge:e,other:e.s,dir:"in"})}),j.forEach(e=>{if(e.kind==="post"){const s=e.links.filter(t=>t.edge.kind==="link"&&t.dir==="in").length;e.r=3.5+Math.min(s,6)*.7}});const _e={};j.forEach(e=>{(e.kind==="type"||e.kind==="tax")&&(_e[e.group]=e.label)});const r={hiddenGroups:new Set,selected:null,hover:null,k:1,tx:0,ty:0,alpha:1,mode:"graph"},H=(e,s={},t)=>{const a=document.createElementNS(v,e);return Object.entries(s).forEach(([g,f])=>a.setAttribute(g,f)),t&&t.appendChild(a),a},Xe=H("defs",{},k),yt=H("marker",{id:"etch-hub-graph-arrow",viewBox:"0 0 10 10",refX:9,refY:5,markerWidth:5,markerHeight:5,orient:"auto-start-reverse"},Xe);H("path",{d:"M0 1 L9 5 L0 9 z",class:"etch-hub-graph-arrow"},yt),oe.forEach(e=>{e.el=H("line",{class:"delta-graph-edge delta-graph-edge--"+e.kind},w),e.kind==="link"&&e.el.setAttribute("marker-end","url(#etch-hub-graph-arrow)")});const $e=(e,s)=>e.length>s?e.slice(0,s-1)+"…":e;j.forEach(e=>{const s=H("g",{class:"delta-graph-node delta-graph-node--"+e.kind,tabindex:0,role:"button","aria-label":e.label},q);s.style.setProperty("--c",e.color);const t=e.kind==="type"||e.kind==="tax";if(H("circle",{r:Math.max(e.r+6,11),class:"delta-graph-hit"},s),H("circle",{r:t?e.r*3.2:e.r*3.4,class:"delta-graph-halo"},s),e.kind==="term"||e.kind==="tax"){const g=e.r*1.8;H("rect",{x:-g/2,y:-g/2,width:g,height:g,transform:"rotate(45)",class:"delta-graph-shape"},s)}else H("circle",{r:e.r,class:"delta-graph-shape"},s);const a=H("text",{y:e.r+(t?20:14),"text-anchor":"middle",class:"delta-graph-label"+(t?" delta-graph-label--big":"")},s);a.textContent=$e(e.label,t?28:22),e.el=s,s.addEventListener("keydown",g=>{(g.key==="Enter"||g.key===" ")&&(g.preventDefault(),selectGraphNode(e,g,true))}),Ct(e)});let F=null;function ze(e){if(F&&(F.el.classList.remove("is-here"),F.el.querySelector(".delta-graph-here")?.remove()),F=e||null,!F)return;F.el.classList.add("is-here");const s=F.el.querySelector("text");F.el.insertBefore(H("circle",{r:F.r+4,class:"delta-graph-here"}),s)}ze(I.get(p.here));const groupChips = new Map();
    function syncGroupChips() {
      for (const [group, chip] of groupChips) {
        chip.setAttribute("aria-pressed", String(!r.hiddenGroups.has(group)));
      }
    }
    function toggleGroupIsolation(group) {
      const visible = me.filter(key => !r.hiddenGroups.has(key));
      r.hiddenGroups.clear();
      if (visible.length !== 1 || visible[0] !== group) {
        for (const key of me) if (key !== group) r.hiddenGroups.add(key);
      }
      syncGroupChips();
      ve();
      // Stop the filter's force restart so the fitted group cannot drift off center.
      cancelWheel();
      r.alpha = 0;
      j.forEach(node => { node.vx = 0; node.vy = 0; });
      ne();
    }
    function selectGraphNode(node, event, center = false) {
      const isolating = r.mode === "graph" && (node.kind === "type" || node.kind === "tax") && (event.metaKey || event.ctrlKey);
      if (isolating) {
        event.preventDefault();
        toggleGroupIsolation(node.group);
      }
      // Isolation fits every visible member; keyboard selection must not recenter just the hub.
      U(node, isolating ? false : center);
    }
    me.forEach(group => {
      const loaded = j.filter(node => node.group === group && (node.kind === "post" || node.kind === "term")).length;
      const total = (I.get("type:" + group) || I.get("tax:" + group))?.total || 0;
      const count = total > loaded ? loaded + " of " + total.toLocaleString() : loaded;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "delta-graph-chip";
      chip.title = p.isolateHint || "";
      chip.innerHTML = '<span class="delta-graph-chip__dot"></span><span></span>';
      chip.firstChild.style.background = chip.firstChild.style.color = fe[group];
      chip.lastChild.textContent = (_e[group] || group) + " · " + count;
      chip.addEventListener("click", event => {
        if (event.metaKey || event.ctrlKey) {
          toggleGroupIsolation(group);
          return;
        }
        if (!r.hiddenGroups.delete(group)) r.hiddenGroups.add(group);
        syncGroupChips();
        ve();
      });
      groupChips.set(group, chip);
      W.appendChild(chip);
    });
    syncGroupChips();
    const Ge="etchHubGraphShow",Y={entries:!0,terms:!0,belongs:!0,links:!0,labels:!0,halos:!0};try{Object.assign(Y,JSON.parse(window.localStorage.getItem(Ge)||"{}"))}catch{}const xt=oe.filter(e=>e.kind==="link").length,Et=[["entries","Entries","delta-graph-key--circle"],["terms","Terms","delta-graph-key--square"],["belongs","Belongs to","delta-graph-key--line"],["links","Links to · "+xt,"delta-graph-key--link"],["labels","Labels","delta-graph-key--text"],["halos","Halos","delta-graph-key--halo"]];function wt(){E.replaceChildren(),Et.forEach(([e,s,t])=>{const a=document.createElement("button");a.type="button",a.className="delta-graph-switch",a.setAttribute("aria-pressed",String(Y[e])),a.innerHTML='<i class="delta-graph-key '+t+'"></i><span></span>',a.lastChild.textContent=s,a.addEventListener("click",()=>{Y[e]=!Y[e],a.setAttribute("aria-pressed",String(Y[e]));try{window.localStorage.setItem(Ge,JSON.stringify(Y))}catch{}ve()}),E.appendChild(a)})}function ve() {
      j.forEach(e => {
        e.hidden = r.hiddenGroups.has(e.group) || e.kind === "post" && !Y.entries || e.kind === "term" && !Y.terms, e.el.style.display = e.hidden ? "none" : "";
      }), oe.forEach(e => {
        e.hidden = e.s.hidden || e.t.hidden || (e.kind === "link" ? !Y.links : !Y.belongs), e.el.style.display = e.hidden ? "none" : "";
      });
      k.classList.toggle("no-labels", !Y.labels);
      k.classList.toggle("no-halos", !Y.halos);
      if (r.mode === "graph") {
        if (r.hover?.hidden) r.hover = null;
        if (r.selected?.hidden) U(null);
        else if (r.selected) $t(r.selected);
        le();
      }
      Oe(.5);
    }
    const Lt=.95,St={has:170,of:100,uses:230,in:140,parent:70,link:170},Nt={has:.05,of:.06,uses:.03,in:.025,parent:.08,link:.012},Mt=8,Ae=60,je=e=>Math.min(1,Mt/e.links.length);function Ue(){const e=j.filter(t=>!t.hidden),s=r.alpha;for(let t=0;t<e.length;t++){const a=e[t];for(let g=t+1;g<e.length;g++){const f=e[g];let L=f.x-a.x,S=f.y-a.y,u=L*L+S*S;if(u<1&&(L=Math.random()-.5,S=Math.random()-.5,u=1),u>36e4)continue;const o=(2600+(a.r+f.r)*60)/u*s,O=Math.sqrt(u),B=L/O*o,ie=S/O*o;a.vx-=B,a.vy-=ie,f.vx+=B,f.vy+=ie}a.vx-=a.x*.0035*s,a.vy-=a.y*.0035*s}oe.forEach(t=>{if(t.s.hidden||t.t.hidden)return;const a=t.t.x-t.s.x,g=t.t.y-t.s.y,f=Math.sqrt(a*a+g*g)||1,L=(f-St[t.kind])*Nt[t.kind]*s,S=a/f*L,u=g/f*L,o=je(t.s),O=je(t.t);t.s.vx+=S*o,t.s.vy+=u*o,t.t.vx-=S*O,t.t.vy-=u*O}),e.forEach(t=>{if(t.fixed){t.vx=0,t.vy=0;return}t.vx*=.82,t.vy*=.82;const a=Math.sqrt(t.vx*t.vx+t.vy*t.vy);a>Ae&&(t.vx*=Ae/a,t.vy*=Ae/a),t.x+=t.vx,t.y+=t.vy})}function Fe(){oe.forEach(e=>{if(e.hidden)return;let s=e.t.x,t=e.t.y;if(e.kind==="link"){const a=e.t.x-e.s.x,g=e.t.y-e.s.y,f=Math.sqrt(a*a+g*g)||1;s-=a/f*(e.t.r+4),t-=g/f*(e.t.r+4)}e.el.setAttribute("x1",e.s.x),e.el.setAttribute("y1",e.s.y),e.el.setAttribute("x2",s),e.el.setAttribute("y2",t)}),j.forEach(e=>{e.hidden||e.el.setAttribute("transform","translate("+e.x+","+e.y+")")})}let xe=!1;function Ye(){if(J){if(A()){xe=!1;return}Ue(),Fe(),r.alpha*=.985,r.alpha>.02?requestAnimationFrame(Ye):xe=!1}}function Oe(e){r.alpha=Math.max(r.alpha,e),xe||(xe=!0,requestAnimationFrame(Ye))}function be(){let e=16*r.k;for(;e<11;)e*=2;$.style.backgroundSize=e+"px "+e+"px",$.style.backgroundPosition=r.tx-e/2+"px "+(r.ty-e/2)+"px",b.setAttribute("transform","translate("+r.tx+","+r.ty+") scale("+r.k+")"),k.classList.toggle("is-near-zoom",r.k>=1.15),k.classList.toggle("is-lines",r.k>=Lt)}function Te(e,s,t){const a=Math.min(3,Math.max(.25,r.k*t));r.tx=e-(e-r.tx)/r.k*a,r.ty=s-(s-r.ty)/r.k*a,r.k=a,be()}const Ee=e=>({x:e.x,y:e.y});function ne(){const e=A()?A().shown:j.filter(o=>!o.hidden);if(!e.length)return;const s=e.map(o=>Ee(o).x),t=e.map(o=>Ee(o).y),a=Math.min(...s)-(A()?40:60),g=Math.max(...s)+(A()?250:60),f=Math.min(...t)-60,L=Math.max(...t)+60,S=k.getBoundingClientRect(),u=S.width-P();r.k=Math.min(1.4,Math.min(u/(g-a),S.height/(L-f))),A()&&(r.k=Math.max(r.k,Math.min(.8,u/(g-a)))),r.tx=u/2-(a+g)/2*r.k,r.ty=S.height/2-(f+L)/2*r.k,be()}// Normalize wheel units and coalesce trackpad events to avoid event-rate-dependent zoom.
let wheelFrame = 0, wheelDelta = 0, wheelX = 0, wheelY = 0;
const flushWheel = () => {
  wheelFrame = 0;
  if (!J) return;
  Te(wheelX, wheelY, Math.exp(-Math.max(-120, Math.min(120, wheelDelta)) * .0005));
  wheelDelta = 0;
};
const cancelWheel = () => { cancelAnimationFrame(wheelFrame); wheelFrame = 0; wheelDelta = 0; };
D.signal.addEventListener("abort", cancelWheel, {once: true});
G(k,"wheel",e=>{
  e.preventDefault();
  const bounds = k.getBoundingClientRect();
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? bounds.height : 1;
  if(A()&&!e.ctrlKey&&!e.metaKey){r.tx-=e.deltaX*unit;r.ty-=e.deltaY*unit;be();return}
  wheelDelta += e.deltaY * unit;
  wheelX = e.clientX - bounds.left; wheelY = e.clientY - bounds.top;
  if (!wheelFrame) wheelFrame = requestAnimationFrame(flushWheel);
},{passive:!1});let Z=null;G(k,"pointerdown",e=>{e.target.closest(".delta-graph-node")||(Z={x:e.clientX,y:e.clientY,tx:r.tx,ty:r.ty,moved:!1},k.setPointerCapture(e.pointerId),k.classList.add("is-panning"))}),G(k,"pointermove",e=>{if(!Z)return;const s=e.clientX-Z.x,t=e.clientY-Z.y;Math.abs(s)+Math.abs(t)>3&&(Z.moved=!0),r.tx=Z.tx+s,r.ty=Z.ty+t,be()}),G(k,"pointerup",()=>{Z&&!Z.moved&&U(null),Z=null,k.classList.remove("is-panning")});function Ct(e){let s=null;e.el.addEventListener("pointerdown",t=>{t.stopPropagation(),s={x:t.clientX,y:t.clientY,nx:e.x,ny:e.y,moved:!1},e.el.setPointerCapture(t.pointerId)}),e.el.addEventListener("pointermove",t=>{if(!s)return;const a=(t.clientX-s.x)/r.k,g=(t.clientY-s.y)/r.k;Math.abs(a)+Math.abs(g)>3&&(s.moved=!0,e.fixed=!0),s.moved&&(e.x=s.nx+a,e.y=s.ny+g,Oe(.3))}),e.el.addEventListener("pointerup",event=>{if(s&&!s.moved)selectGraphNode(e,event);e.fixed=!1,s=null})}G(x("zoom-in"),"click",()=>{const e=k.getBoundingClientRect();Te(e.width/2,e.height/2,1.25)}),G(x("zoom-out"),"click",()=>{const e=k.getBoundingClientRect();Te(e.width/2,e.height/2,.8)}),G(x("fit"),"click",ne);
// Native buttons support Tab, Enter and Space; shortcuts work only within the SVG.
G(k,"keydown",event=>{
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (["+", "=", "-", "_"].includes(event.key)) {
    event.preventDefault(); event.stopPropagation(); cancelWheel();
    const bounds = k.getBoundingClientRect();
    Te(bounds.width/2, bounds.height/2, ["+", "="].includes(event.key) ? 1.25 : .8);
  }
});
const resetView = () => {
  cancelWheel();
  r.hover = null; U(null);
  C.value = ""; C.dispatchEvent(new Event("input"));
  r.hiddenGroups.clear();
  syncGroupChips();
  Object.assign(Y, {entries:true,terms:true,belongs:true,links:true,labels:true,halos:true});
  try { window.localStorage.setItem(Ge, JSON.stringify(Y)); } catch {}
  if (A()) { qe(A().root, 0); Ie(); } else { wt(); }
  ve();
  if (!A()) { r.alpha = 0; j.forEach(node => { const position = openingPositions.get(node.id); if (position) { node.x = position[0]; node.y = position[1]; node.vx = 0; node.vy = 0; node.fixed = false; } }); Fe(); }
  ne();
};
if (x("reset")) G(x("reset"), "click", resetView);function ke(e) {
      r.hover = e, le();
    }
    function selectionScope(node) {
      const scope = new Set([node]);
      if (node.kind === "type" || node.kind === "tax") {
        const memberKind = node.kind === "type" ? "post" : "term";
        for (const member of j) {
          if (member.kind === memberKind && member.group === node.group && !member.hidden) scope.add(member);
        }
      }
      return scope;
    }
    function le() {
      const focus = r.selected || r.hover;
      const scope = r.selected && r.mode === "graph" ? selectionScope(r.selected) : new Set(focus ? [focus] : []);
      const nearby = new Set(scope);
      k.classList.toggle("has-focus", !!focus && r.mode === "graph");
      k.classList.toggle("has-selection", !!r.selected && r.mode === "graph");
      for (const edge of oe) {
        const related = !edge.hidden && (scope.has(edge.s) || scope.has(edge.t));
        edge.el.classList.toggle("is-near", related);
        if (related) {
          nearby.add(edge.s);
          nearby.add(edge.t);
        }
      }
      for (const node of j) {
        node.el.classList.toggle("is-near", nearby.has(node));
        node.el.classList.toggle("is-selected", node === r.selected);
      }
      if (A()) A().shown.forEach(node => node.el?.classList.toggle("is-selected", node.ref === r.selected));
    }
    function we(e){const s=k.getBoundingClientRect(),t=s.width-P();r.tx=t/2-Ee(e).x*r.k,r.ty=s.height/2-Ee(e).y*r.k,be()}const V=e=>String(e).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]),Ve={type:"Post type",post:"Entry",tax:"Taxonomy",term:"Term",skill:"Skill",rule:"Rule",guardrail:"Guardrail",ability:"Ability",group:"Group"};function Qe(e) {
      const groups = {};
      const scope = r.mode === "graph" ? selectionScope(e) : new Set([e]);
      for (const member of scope) {
        for (const link of member.links) {
          const { edge, other, dir } = link;
          if (other.hidden || (r.mode === "graph" && edge.hidden)) continue;
          // Keep the hub's own groups and add member relationships without repeating internal hierarchy.
          if (member !== e && scope.has(other) && edge.kind !== "link") continue;
          let title = link.title || Q[edge.kind];
          if (!link.title) {
            if (edge.kind === "link") title = dir === "out" ? "Links to" : "Linked from";
            else if (edge.kind === "parent") title = dir === "out" ? "Parent" : "Children";
            else if (edge.kind === "in" && dir === "in") title = "Entries";
            else if (dir === "in" && ["has", "of", "uses"].includes(edge.kind)) title = "Belongs to";
          }
          (groups[title] ||= new Set()).add(other);
        }
      }
      return Object.fromEntries(Object.entries(groups).map(([title, nodes]) => [title, [...nodes]]));
    }
    const Ke=e=>e.kind==="term"||e.kind==="tax",Je=e=>p.onLoadMore(e.id,e.kind,e.group,e.loaded+e.more);function $t(e){if(p.onSelect){if(!e){p.onSelect(null);return}p.onSelect({id:e.id,kind:e.kind,kindName:Ve[e.kind],label:e.label,color:Le(e),description:e.description,thumb:e.thumb,meta:Object.entries(e.meta||{}).map(([s,t])=>[s,String(t)]),edit:e.edit,editLabel:e.editLabel||(e.kind==="post"?"Edit":e.kind==="term"?"Edit term":"Manage"),view:e.view,add:e.add,more:e.more&&p.onLoadMore?e.more:void 0,groups:Object.entries(Qe(e)).map(([s,t])=>({title:s,items:t.map(a=>({id:a.id,label:a.label,color:Le(a),square:Ke(a)}))})),loadMore:e.more&&p.onLoadMore?()=>Je(e):void 0})}}function U(e,s){if(!z){r.selected=e,$t(e),e&&s&&(A()?st(e):we(e)),le();return}const t=!M.hidden;if(r.selected=e,$.classList.toggle("has-panel",!!e),!e){M.hidden=!0,M.innerHTML="",le(),t&&A()&&ne();return}const a=Object.entries(e.meta||{}).map(([L,S])=>"<div><dt>"+V(L)+"</dt><dd>"+V(S)+"</dd></div>").join(""),g=Object.entries(Qe(e)).map(([L,S])=>'<section class="delta-graph-rel"><h4>'+V(L)+" <span>"+S.length+"</span></h4><ul>"+S.map(u=>'<li><button type="button" data-goto="'+V(u.id)+'"><i style="background:'+Le(u)+'" class="'+(Ke(u)?"is-square":"")+'"></i>'+V(u.label)+"</button></li>").join("")+"</ul></section>").join("");M.innerHTML='<div class="delta-graph-panel__top"><span class="delta-graph-kind"><i style="background:'+Le(e)+'"></i>'+V(Ve[e.kind])+'</span><button type="button" class="delta-graph-close" aria-label="Close panel">×</button></div>'+(e.thumb?'<img class="delta-graph-thumb" src="'+V(e.thumb)+'" alt="">':"")+'<h3 class="delta-graph-title">'+V(e.label)+"</h3>"+(e.description?'<p class="delta-graph-desc">'+V(e.description)+"</p>":"")+'<dl class="delta-graph-meta">'+a+'</dl><div class="delta-graph-actions">'+(e.edit?'<a class="button button-primary" href="'+V(e.edit)+'">'+(e.editLabel||(e.kind==="post"?"Edit":e.kind==="term"?"Edit term":"Manage"))+"</a>":"")+(e.view?'<a class="button" href="'+V(e.view)+'" target="_blank" rel="noopener">View on site ↗</a>':"")+(e.add?'<a class="button" href="'+V(e.add)+'">Add new</a>':"")+(e.more&&p.onLoadMore?'<button type="button" class="button" data-more>Load '+e.more+" more</button>":"")+"</div>"+(g||(A()?"":'<p class="delta-graph-empty">No connections.</p>')),M.hidden=!1,M.scrollTop=0,M.querySelector(".delta-graph-close").addEventListener("click",()=>U(null));const f=M.querySelector("[data-more]");f&&f.addEventListener("click",()=>{f.disabled=!0,f.textContent="Loading…",Je(e)}),M.querySelectorAll("[data-goto]").forEach(L=>{const S=I.get(L.dataset.goto);L.addEventListener("click",()=>U(S,!0)),L.addEventListener("mouseenter",()=>ke(S)),L.addEventListener("mouseleave",()=>ke(null))}),A()?(t||ne(),s&&(st(e),le())):s&&we(e),le()}p.keys!==!1&&document.addEventListener("keydown",e=>{e.key==="Escape"&&r.selected&&U(null)},{signal:D.signal});const Ze=()=>A()?[...at(A().root,new Set)].filter(e=>e.kind!=="group"):j.filter(e=>!e.hidden),Pe=x("hint");function At(e){if(!Pe)return;const s=p.onSearchSite&&r.mode!=="agent",t=!!e&&Ze().some(g=>g.label.toLowerCase().includes(e));let a="";e&&s&&e===(d.search||"").toLowerCase()?a=(t?"Showing matches from the whole site.":"No title on the site matches.")+" Clear the box and press Enter to go back.":e&&s&&!t?a="Not on the map. Press Enter to search the whole site.":!e&&s&&d.search&&(a="Press Enter to leave the site search."),Pe.textContent=a,Pe.hidden=!a}G(C,"input",()=>{const e=C.value.trim().toLowerCase();At(e),k.classList.toggle("has-search",!!e),A()&&A().shown.forEach(s=>s.el&&s.el.classList.toggle("is-match",!!e&&s.ref.label.toLowerCase().includes(e))),j.forEach(s=>{const t=!!e&&s.label.toLowerCase().includes(e);s.el.classList.toggle("is-match",t)}),oe.forEach(s=>s.el.classList.toggle("is-search-related",!!e&&(s.s.label.toLowerCase().includes(e)||s.t.label.toLowerCase().includes(e))))}),G(C,"keydown",e=>{if(e.key!=="Enter")return;const s=C.value.trim().toLowerCase(),t=s&&Ze().find(g=>g.label.toLowerCase().includes(s)),a=p.onSearchSite&&r.mode!=="agent";a&&!s&&d.search?p.onSearchSite(""):t?U(t,!0):a&&s.length>=2&&s!==(d.search||"").toLowerCase()&&p.onSearchSite(C.value.trim())});const He={publish:{label:"Published",color:"var(--delta-accent)"},draft:{label:"Draft",color:"#d9a21b"},pending:{label:"Draft",color:"#d9a21b"},future:{label:"Scheduled",color:"#0a9d8f"},private:{label:"Private",color:"var(--delta-muted)"}},et={on:{label:"On",color:"var(--delta-accent)"},custom:{label:"Customised",color:"#d9a21b"},off:{label:"Off",color:"var(--delta-muted)"}},Ot=e=>e.enabled===!1?"off":e.customized?"custom":"on",Tt=[w,q],ce=(e,s)=>({ref:e,kids:s||[],closed:!1,x:0,y:0,el:null}),qe=(e,s)=>{e.closed=s>0&&e.kids.length>0,e.kids.forEach(t=>qe(t,s+1))},tt=(e,s)=>s.map(t=>'<span><i class="delta-graph-key delta-graph-key--circle" style="background:'+e[t].color+'"></i>'+e[t].label+"</span>").join(""),ee={map:{layer:x("map"),root:null,shown:[],sort:!0,color:e=>(He[e.status]||He.publish).color,legend:()=>tt(He,["publish","draft","future","private"])},agent:{layer:x("agent"),root:null,shown:[],sort:!1,color:e=>et[Ot(e)].color,legend:()=>tt(et,["on","custom","off"])}},A=()=>ee[r.mode],Le=e=>A()?A().color(e):e.color;(function(){const s=new Map,t=(u,o)=>{s.has(u)||s.set(u,[]),s.get(u).push(o)},a=(d.tree||[]).map(u=>{const o={...u,color:fe[u.group],links:[]};return I.set(o.id,o),o}),g={...d.parents||{}};a.forEach(u=>{u.parent&&(g[u.id]=u.parent)});const f=I.get("post:"+d.front)||{id:"root",kind:"type",label:d.site||"Home",meta:{},links:[],view:d.home},L={post:I.get("post:"+d.blog),product:I.get("post:"+d.shop)};[...j,...a].forEach(u=>{if(u.kind!=="post"||u===f)return;const o=u.links.find(B=>B.edge.kind==="parent"&&B.dir==="out"),O=o?o.other:I.get(g[u.id]);if(O&&O!==u)t(O,u);else if(u.group==="page")t(f,u);else{const B=L[u.group]||I.get("type:"+u.group);t(B,u),B&&B.kind==="type"&&!(s.get(f)||[]).includes(B)&&t(f,B)}});const S=u=>ce(u,(s.get(u)||[]).map(S));ee.map.root=S(f),qe(ee.map.root,0)})(),(function(){const s=h||{contexts:[],abilityCount:0},t=(o,O)=>({id:"grp:"+o,kind:"group",label:O,meta:{},links:[]}),a=Number(s.abilityCount)||0,g={id:"ab:all",kind:"ability",label:"Abilities · "+a,description:"What the agent can do. The Abilities screen lists them by category and switches each one on or off.",meta:{Abilities:a},edit:s.abilitiesUrl,editLabel:"Open Abilities",links:[]};I.set(g.id,g);const f=s.contexts.map(o=>{const O={id:"ctx:"+o.name,kind:o.kind,label:o.title||o.name,enabled:o.enabled,customized:o.customized,description:o.description,meta:{Name:o.name,State:o.enabled?"On":"Off",Source:o.builtin?o.customized?"Built-in, customised":"Built-in":"Custom",Length:o.words+" words"},edit:s.contextsUrl+"&tab="+(o.kind==="rule"?"rules":"skills")+"&edit="+encodeURIComponent(o.id>0?o.id:o.name),editLabel:o.kind==="rule"?"Open rule":"Open skill",links:[]};return I.set(O.id,O),O}),L=(s.guardrails||[]).map(o=>{const O={id:"gr:"+o.name,kind:"guardrail",label:o.title||o.name,enabled:o.enabled,description:o.description,meta:{Name:o.name,State:o.enabled?"On":"Off",Source:"Theme",Length:o.words+" words"},edit:(s.guardrailsUrl||s.contextsUrl)+"&focus="+encodeURIComponent(o.name),editLabel:"Open guardrail",links:[]};return I.set(O.id,O),O}),S=(o,O,B)=>{const ie=t(o,O);return ie.meta.Items=B.length,ce(ie,B)},u=ce(t("agent","Delta agent"),[S("skills","Skills",f.filter(o=>o.kind==="skill").map(o=>ce(o))),S("rules","Rules",f.filter(o=>o.kind==="rule").map(o=>ce(o))),S("guardrails","Guardrails",L.map(o=>ce(o))),ce(g)]);u.ref.meta={Skills:u.kids[0].kids.length,Rules:u.kids[1].kids.length,Guardrails:L.length,Abilities:a},ee.agent.root=u,qe(u,0)})();function Ie(){const e=A();if(!e)return;const s=120,t=30,a=32,g=8,f=12,L=6,S=i=>10+(i.closed?"+"+i.kids.length:"−").length*6;let u=0;e.shown=[],e.layer.replaceChildren();const o=i=>i.closed?[]:i.kids;(function i(N,T){N.depth=T;const R=o(N);e.sort&&R.sort((_,X)=>(X.kids.length?1:0)-(_.kids.length?1:0)||_.ref.label.localeCompare(X.ref.label)),R.length?(R.forEach(_=>i(_,T+1)),N.y=(R[0].y+R[R.length-1].y)/2,u+=.7):N.y=u++*t,e.shown.push(N)})(e.root,0);const O=e.shown.map(i=>{const N=H("g",{class:"delta-graph-node delta-graph-node--map"+(i.kids.length?" is-branch":""),visibility:"hidden"},e.layer),T=H("text",{class:"delta-graph-label delta-graph-label--map"},N);return T.textContent=$e(i.ref.label,38),{t:i,g:N,text:T}});O.forEach(i=>{i.t.labelWidth=i.text.getComputedTextLength()}),O.forEach(i=>i.g.remove()),e.shown.forEach(i=>{const N=i.kids.length>0&&i!==e.root;i.pillX=f+i.labelWidth+L,i.outX=N?i.pillX+S(i)+4:f+i.labelWidth+8});const B=[0],ie=[],Ht=Math.max(...e.shown.map(i=>i.depth));for(let i=0;i<Ht;i++){const N=Math.max(0,...e.shown.filter(T=>T.depth===i&&o(T).length).map(T=>T.outX));B[i+1]=Math.max(B[i]+s,B[i]+N+22+a),ie[i]=B[i+1]-a}e.shown.forEach(i=>{i.x=B[i.depth]}),e.shown.forEach(i=>{o(i).forEach(N=>{const T=i.x+i.outX,R=ie[i.depth],_=N.y-i.y,X=Math.min(g,Math.abs(_)/2),Se=Math.sign(_),Ne=X<.5?"M"+T+" "+i.y+" H"+N.x:"M"+T+" "+i.y+" H"+(R-X)+" Q"+R+" "+i.y+","+R+" "+(i.y+Se*X)+" V"+(N.y-Se*X)+" Q"+R+" "+N.y+","+(R+X)+" "+N.y+" H"+N.x;H("path",{class:"delta-graph-edge delta-graph-branch",d:Ne},e.layer)})});const ot=e.shown.map(i=>{const N=i.ref,T=i.kids.length>0,R=H("g",{class:"delta-graph-node delta-graph-node--map"+(T?" is-branch":"")+(N.kind==="group"?" is-group":""),tabindex:0,role:"button","aria-label":N.label,transform:"translate("+i.x+","+i.y+")"},e.layer);R.style.setProperty("--c",e.color(N));const _=T?5:3;H("circle",{r:_*2.4,class:"delta-graph-halo"},R),H("circle",{r:_,class:"delta-graph-shape"},R);const X=H("text",{x:12,y:3,class:"delta-graph-label delta-graph-label--map"},R);return X.textContent=$e(N.label,38),i.el=R,{t:i,n:N,g:R,text:X,branch:T}});ot.forEach(i=>{i.box=i.text.getBBox()}),ot.forEach(({t:i,n:N,g:T,branch:R,box:_})=>{const X=Math.min(-9,_.x-4),Se=Math.max(9,_.x+_.width+4),Ne=Math.min(-10,_.y-3);if(T.insertBefore(H("rect",{class:"delta-graph-hit",x:X,y:Ne,width:Se-X,height:10-Ne}),T.firstChild),T.addEventListener("click",()=>U(N)),T.addEventListener("keydown",ae=>{(ae.key==="Enter"||ae.key===" ")&&(ae.preventDefault(),U(N))}),R&&i!==e.root){const ae=H("g",{class:"delta-graph-toggle",tabindex:0,role:"button","aria-label":(i.closed?"Open ":"Close ")+N.label},T),qt=i.closed?"+"+i.kids.length:"−",ct=S(i),dt=i.pillX;H("rect",{x:dt,y:-8,width:ct,height:16,rx:8},ae);const It=H("text",{x:dt+ct/2,y:3,"text-anchor":"middle"},ae);It.textContent=qt;const ht=re=>{re.stopPropagation(),i.closed=!i.closed,Ie(),le(),ne()};ae.addEventListener("click",ht),ae.addEventListener("pointerdown",re=>re.stopPropagation()),ae.addEventListener("keydown",re=>{(re.key==="Enter"||re.key===" ")&&(re.preventDefault(),ht(re))})}})}function st(e){const s=A();if(!s||s.shown.some(g=>g.ref===e))return;const t=[],a=g=>g.ref===e||(t.push(g),g.kids.some(a))?!0:(t.pop(),!1);a(s.root)&&(t.forEach(g=>g.closed=!1),Ie(),ne())}function at(e,s){return s.add(e.ref),e.kids.forEach(t=>at(t,s)),s}function nt(e){e!==r.mode&&r.selected&&U(null),r.hover=null,r.mode=e;const s=!!ee[e];if(Tt.forEach(t=>t.style.display=s?"none":""),Object.entries(ee).forEach(([t,a])=>a.layer.style.display=t===e?"":"none"),$.classList.toggle("is-map",s),W.hidden=s,s)E.innerHTML=A().legend(),Ie();else{wt();const t=Pt();le(),ne(),Oe(t&&!p.layout?.15:0);return}le(),ne()}let lt=!1;function Pt(){if(lt)return!1;if(lt=!0,p.layout)r.alpha=0;else for(let e=0;e<260;e++)Ue(),r.alpha*=.99;return ve(),Fe(),!0}ve(),nt(ee[l]?l:"graph"),C.value=d.search||"",C.dispatchEvent(new Event("input")),p.select&&I.has(p.select)?U(I.get(p.select),!1):F&&!A()&&(p.layout&&(r.k=p.layout.k),we(F));p.fitOnOpen&&ne();const openingPositions = new Map(j.map(node => [node.id, [node.x, node.y]]));let it=$.clientWidth,rt=$.clientHeight;return window.addEventListener("resize",()=>{(Math.abs($.clientWidth-it)>8||Math.abs($.clientHeight-rt)>8)&&(it=$.clientWidth,rt=$.clientHeight,ne())},{signal:D.signal}),{setMode:e=>{e!==r.mode&&(nt(ee[e]?e:"graph"),C.dispatchEvent(new Event("input")))},select:(e,s)=>U(e===null?null:I.get(e)||null,s),hover:e=>ke(e===null?null:I.get(e)||null),setHere:e=>{const s=I.get(e)||null;s!==F&&(ze(s),s&&!s.hidden&&!A()&&we(s))},layout:()=>({pos:Object.fromEntries(j.map(e=>[e.id,[Math.round(e.x),Math.round(e.y)]])),k:r.k}),destroy:()=>{J=!1,D.abort(),[w,q,ee.map.layer,ee.agent.layer,W,E,M].forEach(e=>e&&e.replaceChildren()),Xe.remove(),M&&(M.hidden=!0),$.classList.remove("has-panel","is-map"),$.style.backgroundSize="",$.style.backgroundPosition="",k.setAttribute("class","delta-graph-svg")}}}
window.etchHubDeltaGraph=jt;
})();
