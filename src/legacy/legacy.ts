// @ts-nocheck
import chargingVideo from "../assets/ev-charging.mp4.asset.json";
import interiorVideo from "../assets/ev-interior.mp4.asset.json";
import { pillarsForPage, localHref } from "./pillars";
import { catalogueModels, vehicleQuoteSelection, canPrefillVehicle } from "./vehicle-selection";
import chargingPoster from "../assets/ev-charging-poster.jpg.asset.json";
import interiorPoster from "../assets/ev-interior-poster.jpg.asset.json";
import mercedesArtwork from "../assets/vehicles/mercedes-vehicle-showcase.png.asset.json";
/* Ported verbatim from the supplied GetEnergy site script; only routing and form submission are wired to the app. */

/* Developer settings: switch on once a licensed payment provider, a token/VTU
   aggregator and customer accounts are connected, then implement startPayment(). */
export var CONFIG={paymentsLive:false,accountsLive:false,boardEndpoint:null,
  email:{sales:"ccgetenergy@gmail.com",support:"ccgetenergy@gmail.com",careers:"ccgetenergy@gmail.com",training:"ccgetenergy@gmail.com"}};
function startPayment(request){ /* INTEGRATION POINT */ }

/* Vehicle billboards share one catalogue and bind only inside the mounted page. */
var BB_BRANDS = [
  ["byd","BYD","China","EV, Plug-in hybrid","Atto 3, Dolphin, Seal, Song Plus DM-i","suv",0],
  ["tesla","Tesla","USA","EV","Model 3, Model Y","sedan",0],
  ["toyota","Toyota","Japan","Hybrid, Plug-in hybrid, EV","Prius, Corolla Cross Hybrid, RAV4 Hybrid, bZ4X","suv",0],
  ["chery","Chery","China","Hybrid, Plug-in hybrid, EV","Tiggo 7 Pro, Tiggo 8 Pro (hybrid versions)","suv",0],
  ["hyundai","Hyundai","South Korea","EV, Hybrid","IONIQ 5, IONIQ 6, Kona Electric, Tucson Hybrid","suv",0],
  ["kia","Kia","South Korea","EV, Hybrid, Plug-in hybrid","EV6, EV9, Niro, Sportage Hybrid","suv",0],
  ["changan","Changan","China","EV, Plug-in hybrid","UNI-K iDD, Deepal S07","suv",0],
  ["volkswagen","Volkswagen","Germany","EV","ID.3, ID.4","suv",0],
  ["mercedes-benz","Mercedes-Benz","Germany","EV, Plug-in hybrid","EQA, EQB, EQE, EQS","sedan",0],
  ["lexus","Lexus","Japan","Hybrid, EV","RX Hybrid, NX Hybrid, RZ","suv",0],
  ["nissan","Nissan","Japan","EV","Leaf, Ariya","sedan",0],
  ["honda","Honda","Japan","Hybrid","CR-V Hybrid, Accord Hybrid","sedan",0],
  ["toyota-other","Toyota","Japan","Petrol, Diesel, CNG-ready","Corolla, Camry, Hilux, Hiace","sedan",1],
  ["honda-other","Honda","Japan","Petrol, CNG-ready","Accord, Civic, CR-V","sedan",1],
  ["lexus-other","Lexus","Japan","Petrol","RX, ES, GX","suv",1],
  ["mercedes-other","Mercedes-Benz","Germany","Petrol, Diesel","C-Class, E-Class, GLE, Sprinter","sedan",1],
  ["ford","Ford","USA","Petrol, Diesel, CNG-ready","Ranger, Explorer, Transit","pickup",1],
  ["peugeot","Peugeot","France","Petrol, Diesel, CNG-ready","301, 3008, Partner","sedan",1],
  ["hyundai-other","Hyundai","South Korea","Petrol, CNG-ready","Elantra, Tucson, Santa Fe","suv",1],
  ["kia-other","Kia","South Korea","Petrol, CNG-ready","Rio, Cerato, Sportage","sedan",1],
  ["mitsubishi","Mitsubishi","Japan","Petrol, Diesel","L200, Pajero Sport","pickup",1],
  ["isuzu","Isuzu","Japan","Diesel","D-Max, NPR trucks","pickup",1],
  ["innoson-ivm","Innoson (IVM)","Nigeria","Petrol, Diesel","IVM G5, IVM Fox","suv",1],
  ["nissan-other","Nissan","Japan","Petrol, Diesel","Almera, Navara, Patrol","pickup",1]
];
function bindBillboard(root) {
  if(root.dataset.bound)return;
  root.dataset.bound="1";
  var page=root.closest("[data-page]"),isEV=page&&page.dataset.page==="ev";
  var names=["EV & Hybrid Vehicles","Other Vehicles"],id="bb-"+(isEV?"ev":"home");
  root.innerHTML='<div class="bb-stage"><div class="bb-screen"><div class="bb-top"><i aria-hidden="true"></i><span>NOW SHOWING</span><b></b></div><div class="bb-content" aria-live="polite" aria-atomic="true"></div><span class="bb-sweep" aria-hidden="true"></span></div><div class="bb-posts" aria-hidden="true"><i></i><i></i></div></div><div class="bb-list"><div class="bb-tabs" role="tablist" aria-label="Vehicle types">'+names.map(function(n,i){return '<button type="button" role="tab" id="'+id+'-tab-'+i+'" aria-controls="'+id+'-panel-'+i+'" data-bb-tab="'+i+'">'+n+'</button>'}).join("")+'</div>'+names.map(function(n,i){return '<div role="tabpanel" id="'+id+'-panel-'+i+'" aria-labelledby="'+id+'-tab-'+i+'"><div class="bb-grid">'+BB_BRANDS.filter(function(b){return b[6]===i}).map(function(b){return '<button class="btn bb-brand" type="button" data-bb-brand="'+b[0]+'" aria-pressed="false">'+b[1]+'</button>'}).join("")+'</div>'+(i?'<p class="bb-other">Petrol and diesel vehicles we can help source — plus CNG conversion and fleet support. <a href="/cng-conversion">CNG conversion →</a></p>':'')+'</div>'}).join("")+'</div><p class="bb-disclaimer">Brand names are trademarks of their owners and describe vehicles GetEnergy can help source through partners. GetEnergy is not an authorised dealer for these brands unless stated. Availability, price and delivery are confirmed in a written quotation.</p>';
  if(!isEV){
    root.querySelector(".bb-posts").remove();
    var other=root.querySelector(".bb-other");if(other)other.remove();
    root.querySelector(".bb-disclaimer").textContent="Brands are trademarks of their owners. GetEnergy sources through partners and is not an authorised dealer unless stated. Price, availability and delivery confirmed by written quotation.";
    var actions=document.createElement("div");actions.className="bb-home-actions";
    actions.innerHTML='<a class="btn green" data-bb-home-quote>Request a Vehicle Quote →</a><a class="btn outline" href="/auto">See GET AUTO cars and prices →</a><p class="bb-home-note">Vehicles are sourced through partners. Availability, pricing and delivery are confirmed by written quotation.</p>';
    root.insertBefore(actions,root.querySelector(".bb-disclaimer"));
  }
  var clip="charging",watchOpen=false,watchPlaying=false;
  var selected,selectedModel="",stopped=isEV||root.classList.contains("bb-home"),visible=false,hover=false,focused=false,timer=null,sweepTimer=null;
  var motion=matchMedia("(prefers-reduced-motion: reduce)");
  var content=root.querySelector(".bb-content"),screen=root.querySelector(".bb-screen");
  var tabs=[].slice.call(root.querySelectorAll("[data-bb-tab]"));
  function playback(){
    var video=root.querySelector(".bb-video");
    if(video&&(!root.isConnected||!visible||document.hidden))video.pause();
  }
  function prefill(b){
    if(!isEV)return;
    var field=page.querySelector("#ev-vehicle");
    if(field&&canPrefillVehicle(field.value,field.dataset.bbPrefill)){
      field.value=vehicleQuoteSelection(b[1],b[4],selectedModel);field.dataset.bbPrefill=field.value;
      field.dispatchEvent(new Event("input",{bubbles:true}));
    }
  }
  function select(b,fill,animate){
    var previousVideo=root.querySelector(".bb-video");if(previousVideo)previousVideo.pause();
    if(!b)return;
    if(!selected||selected[0]!==b[0])selectedModel="";
    selected=b;
    tabs.forEach(function(t,i){var on=i===b[6];t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1;root.querySelector("#"+id+"-panel-"+i).hidden=!on});
    root.querySelector(".bb-top b").textContent=names[b[6]];
    root.querySelectorAll("[data-bb-brand]").forEach(function(t){t.setAttribute("aria-pressed",String(t.dataset.bbBrand===b[0]))});
    var chery=b[0]==="chery",mercedes=b[0]==="mercedes-benz",image=mercedes?mercedesArtwork.url:chery?interiorPoster.url:chargingPoster.url;
    var media=(chery||mercedes)?'<img class="bb-preview" src="'+image+'" alt="'+(mercedes?"Owner-supplied Mercedes-Benz EV and plug-in hybrid promotional artwork":"Illustrative Chery vehicle preview")+'" width="1365" height="768" loading="lazy">':'<video class="bb-video" muted playsinline controls preload="none" poster="'+image+'" aria-label="Illustrative electric vehicle charging preview"><source src="'+chargingVideo.url+'" type="video/mp4"></video><img class="bb-preview bb-fallback" hidden src="'+image+'" alt="Illustrative vehicle at a charging station" width="960" height="540" loading="lazy">';
    content.innerHTML='<h3 class="bb-name">'+b[1]+'</h3><p class="bb-country">'+b[2]+'</p><div class="bb-chips">'+b[3].split(", ").map(function(p){return '<span class="'+(/EV|Hybrid|hybrid/.test(p)?'clean':'')+'">'+p+'</span>'}).join("")+'</div><p class="bb-models"><b>Featured models:</b> '+b[4]+'</p><figure class="bb-media">'+media+'<figcaption>'+(mercedes?'Mercedes-Benz vehicle showcase · Illustrative promotional artwork.':chery?'Chery vehicle preview · Illustrative image.':'Vehicle charging preview · Illustrative footage, not a brand-specific model.')+'</figcaption></figure><label class="bb-model-label" for="'+id+'-model">Model of interest<select id="'+id+'-model" data-bb-model><option value="">Brand enquiry — model to confirm</option>'+catalogueModels(b[4]).map(function(m){return '<option>'+m+'</option>'}).join("")+'</select></label><div class="bb-foot"><p>Price, availability and delivery confirmed by written quotation.</p><a class="btn green" data-bb-quote href="/ev?brand='+b[0]+'#ev-form">Request a Vehicle Quote →</a><a class="bb-sales" href="mailto:sales@getenergy.ng">sales@getenergy.ng</a></div>';
    if(!isEV){
      content.querySelector(".bb-model-label").remove();content.querySelector(".bb-foot").remove();
      var mediaFigure=content.querySelector(".bb-media"),inside=clip==="inside",poster=inside?interiorPoster.url:chargingPoster.url;
      var preview='<img class="bb-preview" src="'+image+'" alt="'+(mercedes?'Mercedes-Benz illustrative promotional artwork':chery?'Illustrative Chery vehicle preview':'General mobility illustration, not the selected model')+'" width="1365" height="768" loading="lazy"><figcaption>'+(chery?'Chery vehicle preview · Illustrative image.':mercedes?'Mercedes-Benz vehicle showcase · Illustrative promotional artwork.':'Illustrative mobility image — not the selected model.')+'</figcaption>';
      var toggle='<details class="bb-watch"'+(watchOpen?' open':'')+'><summary>Watch videos</summary><div class="bb-video-toggle" role="group" aria-label="Watch mobility videos"><button class="btn" type="button" data-bb-clip="charging" aria-pressed="'+(watchPlaying&&!inside)+'">EV Charging in Action (0:23)</button><button class="btn" type="button" data-bb-clip="inside" aria-pressed="'+(watchPlaying&&inside)+'">Inside Modern EV &amp; Hybrid Mobility (0:49)</button></div>'+(watchPlaying?'<video class="bb-video" muted playsinline controls preload="none" poster="'+poster+'" aria-label="Illustrative general mobility footage"><source src="'+(inside?interiorVideo.url:chargingVideo.url)+'" type="video/mp4"></video><img class="bb-preview bb-fallback" hidden src="'+poster+'" alt="Illustrative mobility preview" width="960" height="540" loading="lazy"><p class="bb-footage-note">Illustrative general mobility footage — not footage of the selected model.</p>':'')+'</details>';
      mediaFigure.innerHTML=preview+toggle;
      mediaFigure.querySelector(".bb-watch").addEventListener("toggle",function(e){watchOpen=e.target.open;if(!watchOpen){var v=root.querySelector(".bb-video");if(v)v.pause()}});
      root.querySelector("[data-bb-home-quote]").href="/ev?brand="+b[0]+"#ev-form";
    }
    var video=root.querySelector(".bb-video"),fallback=root.querySelector(".bb-fallback");
    if(video&&fallback){var showFallback=function(){video.hidden=true;fallback.hidden=false};video.addEventListener("error",showFallback);video.querySelector("source").addEventListener("error",showFallback)}
    playback();
    try{sessionStorage.setItem("ge-bb-brand",b[0])}catch(e){}
    if(!isEV&&page){var explore=page.querySelector('.ev-media .hero-actions a[href^="/ev"]');if(explore)explore.href="/ev?brand="+b[0]}
    if(fill)prefill(b);
    clearTimeout(sweepTimer);screen.classList.remove("bb-changing");
    if(animate&&!motion.matches){void screen.offsetWidth;screen.classList.add("bb-changing");sweepTimer=setTimeout(function(){screen.classList.remove("bb-changing")},450)}
  }
  function schedule(){
    clearInterval(timer);timer=null;
    if(stopped||!visible||hover||focused||motion.matches||document.hidden)return;
    timer=setInterval(function(){
      if(!root.isConnected){clearInterval(timer);observer.disconnect();return}
      var group=BB_BRANDS.filter(function(b){return b[6]===selected[6]});
      select(group[(group.indexOf(selected)+1)%group.length],false,true);
    },6000);
  }
  function stop(){stopped=true;schedule()}
  function updateQuote(){
    var quote=root.querySelector("[data-bb-quote]");
    quote.href="/ev?brand="+selected[0]+(selectedModel?"&model="+encodeURIComponent(selectedModel):"")+"#ev-form";
    prefill(selected);
  }
  root.addEventListener("change",function(e){if(e.target.matches("[data-bb-model]")){stop();selectedModel=e.target.value;updateQuote()}});
  root.addEventListener("click",function(e){stop();var toggle=e.target.closest("[data-bb-clip]");if(toggle&&!isEV){clip=toggle.dataset.bbClip;watchOpen=true;watchPlaying=true;select(selected,false,false);root.querySelector('[data-bb-clip="'+clip+'"]').focus();return}var quote=e.target.closest("[data-bb-quote]");if(quote&&isEV){e.preventDefault();e.stopPropagation();updateQuote();var form=page.querySelector("#ev-form");if(form)form.scrollIntoView({behavior:motion.matches?"instant":"smooth"});var field=page.querySelector("#ev-vehicle");if(field)field.focus({preventScroll:true});return}var b=e.target.closest("[data-bb-brand]"),tab=e.target.closest("[data-bb-tab]");if(b)select(BB_BRANDS.find(function(x){return x[0]===b.dataset.bbBrand}),true,true);if(tab)select(BB_BRANDS.find(function(x){return x[6]===+tab.dataset.bbTab}),true,true)});
  root.addEventListener("keydown",function(e){stop();var t=e.target.closest("[data-bb-tab]");if(!t)return;var i=tabs.indexOf(t),next;if(e.key==="ArrowRight")next=(i+1)%2;if(e.key==="ArrowLeft")next=(i+1)%2;if(e.key==="Home")next=0;if(e.key==="End")next=1;if(next!==undefined){e.preventDefault();select(BB_BRANDS.find(function(b){return b[6]===next}),true,true);tabs[next].focus()}});
  root.addEventListener("mouseenter",function(){hover=true;schedule()});root.addEventListener("mouseleave",function(){hover=false;schedule()});
  root.addEventListener("focusin",function(){focused=true;schedule()});root.addEventListener("focusout",function(e){focused=root.contains(e.relatedTarget);schedule()});
  var observer=new IntersectionObserver(function(es){if(!root.isConnected){observer.disconnect();clearInterval(timer);return}visible=es[0].isIntersecting;playback();schedule()},{threshold:0});observer.observe(root);
  motion.addEventListener("change",function(){playback();schedule()});
  document.addEventListener("visibilitychange",function(){playback();schedule()});
  var requested=isEV?new URLSearchParams(location.search).get("brand"):null,saved;
  try{saved=sessionStorage.getItem("ge-bb-brand")}catch(e){}
  select(isEV?(BB_BRANDS.find(function(b){return b[0]===requested})||BB_BRANDS.find(function(b){return b[0]===saved})||BB_BRANDS[0]):BB_BRANDS[0],isEV,false);
  if(isEV){var model=new URLSearchParams(location.search).get("model");if(catalogueModels(selected[4]).indexOf(model)>=0){selectedModel=model;root.querySelector("[data-bb-model]").value=model;updateQuote()}}
  if(isEV&&(location.hash==="#ev-form"||location.hash==="#vehicle-showroom")){var form=page.querySelector(location.hash);if(form)requestAnimationFrame(function(){form.scrollIntoView({behavior:"instant"})})}
}

export function initLegacy(api){

  var BILLS={
    airtime:{label:"Airtime",prov:["MTN","Airtel","Glo","9mobile"],id:"Phone number to recharge"},
    data:{label:"Data",prov:["MTN","Airtel","Glo","9mobile"],id:"Phone number to recharge",plan:"Data plan"},
    cable:{label:"Cable TV",prov:["DStv","GOtv","StarTimes","Showmax"],id:"Smartcard or IUC number",plan:"Package"},
    exams:{label:"Exams",prov:["WAEC","NECO","JAMB","NABTEB"],id:"Candidate phone number or profile code",plan:"Number of PINs"},
    water:{label:"Water",prov:null,id:"Customer account number"},
    government:{label:"Government payments",prov:["Remita"],id:"Remita retrieval reference (RRR)"},
    religious:{label:"Religious institutions",prov:null,id:"Purpose of payment"},
    betting:{label:"Betting and lottery",prov:null,id:"Betting account ID"}
  };

  /* ---------- Energy Desk ----------
     In production, CONFIG.boardEndpoint points to the backend (e.g. /api/energy-desk/today),
     which the AI desk refreshes daily. Without it, the embedded SAMPLE is shown and labelled. */
  var SAMPLE={
    live:false,
    updated:"Snapshot prepared 25 September 2026",
    news:[
      {region:"Africa",title:"African Energy Week 2026 runs in Cape Town from 12 to 16 October, with Sierra Leone's petroleum directorate joining as a strategic partner",source:"African Energy Chamber",url:"https://aecweek.com/news-media/latest-news"},
      {region:"Africa",title:"NSIA and Africa50 launch a $300 million fund for mini-grids and commercial solar in Nigeria, backed by the World Bank Group",source:"Energy News Network",url:"https://energy-news-network.com/"},
      {region:"Africa",title:"Petrobras signs eight production-sharing contracts for offshore blocks in Côte d'Ivoire",source:"Energy News Network",url:"https://energy-news-network.com/"},
      {region:"Africa",title:"Kenya's grid carries a record 2,549 MW as KenGen plans major renewable additions by 2034",source:"Energy News Network",url:"https://energy-news-network.com/"},
      {region:"Africa",title:"DR Congo and the World Bank sign financing agreements worth $2 billion",source:"Africa Energy Portal",url:"https://africa-energy-portal.org/news"},
      {region:"Africa",title:"Mozambique, Nigeria and Congo expand LNG exports as small-scale LNG networks grow",source:"African Energy Chamber",url:"https://aecweek.com/news-media/latest-news"},
      {region:"World",title:"Conflict in the Middle East keeps oil markets volatile, lifting European energy shares",source:"Energy Connects",url:"https://www.energyconnects.com/world/africa/"}
    ],
    brief:[
      "Gas is the story in Africa: LNG exports are growing in Mozambique, Nigeria and Congo.",
      "A new $300 million fund targets mini-grids and commercial solar in Nigeria, good news for distributed power demand.",
      "Oil prices remain volatile on Middle East supply risk, so watch depot prices for diesel and petrol."
    ],
    white:[
      {p:"Diesel (AGO)",depot:"—",lagos:"—",abuja:"—",ch:0},
      {p:"Petrol (PMS)",depot:"—",lagos:"—",abuja:"—",ch:0},
      {p:"Kerosene (DPK)",depot:"—",lagos:"—",abuja:"—",ch:0},
      {p:"Aviation fuel (ATK)",depot:"—",lagos:"—",abuja:"—",ch:0},
      {p:"Cooking gas (LPG), per kg",depot:"—",lagos:"—",abuja:"—",ch:0}
    ],
    eea:[
      {p:"Solar panel, 550W mono",price:"—",n:"—",ch:0},
      {p:"Hybrid inverter, 5 kVA",price:"—",n:"—",ch:0},
      {p:"Lithium battery, 5 kWh",price:"—",n:"—",ch:0},
      {p:"Diesel generator, 20 kVA",price:"—",n:"—",ch:0},
      {p:"Prepaid smart meter, single phase",price:"—",n:"—",ch:0},
      {p:"CNG conversion kit, car",price:"—",n:"—",ch:0}
    ],
    comm:[
      {m:"Brent crude ($/bbl)",v:"—",ch:0},{m:"WTI crude ($/bbl)",v:"—",ch:0},{m:"Henry Hub gas ($/MMBtu)",v:"—",ch:0},{m:"USD/NGN",v:"—",ch:0}
    ],
    stocks:[
      {c:"Seplat Energy",x:"NGX",v:"—",ch:0},{c:"Aradel Holdings",x:"NGX",v:"—",ch:0},{c:"Oando",x:"NGX",v:"—",ch:0},
      {c:"TotalEnergies Marketing Nigeria",x:"NGX",v:"—",ch:0},{c:"Conoil",x:"NGX",v:"—",ch:0},{c:"MRS Oil Nigeria",x:"NGX",v:"—",ch:0}
    ]
  };
  function chg(v){if(v===null||v===undefined||v===0)return '<span class="flat">—</span>';return '<span class="'+(v>0?"up":"down")+'">'+(v>0?"▲ ":"▼ ")+Math.abs(v).toFixed(2)+"%</span>"}
  function esc(s){var d=document.createElement("div");d.textContent=s==null?"":String(s);return d.innerHTML}
  function renderDesk(D){
    var mode=document.getElementById("desk-mode");
    mode.textContent=D.live?"Live":"Sample data";mode.classList.toggle("live",!!D.live);
    document.getElementById("desk-updated").textContent=D.updated||"";
    var nf=(document.querySelector("input[name=nf]:checked")||{}).value||"all";
    document.getElementById("desk-news").innerHTML=D.news.filter(function(n){return nf==="all"||n.region===nf}).map(function(n){
      return '<li><span class="tag">'+esc(n.region)+'</span><a href="'+esc(n.url)+'" target="_blank" rel="noopener noreferrer">'+esc(n.title)+'</a><span class="src">'+esc(n.source)+'</span></li>'}).join("")||'<li>No stories in this category yet.</li>';
    document.getElementById("desk-brief").innerHTML=D.brief.map(function(b){return "<li>"+esc(b)+"</li>"}).join("");
    document.querySelector("#desk-white tbody").innerHTML=D.white.map(function(r){return "<tr><td>"+esc(r.p)+"</td><td>"+esc(r.depot)+"</td><td>"+esc(r.lagos)+"</td><td>"+esc(r.abuja)+"</td><td>"+chg(r.ch)+"</td></tr>"}).join("");
    document.querySelector("#desk-eea tbody").innerHTML=D.eea.map(function(r){return "<tr><td>"+esc(r.p)+"</td><td>"+esc(r.price)+"</td><td>"+esc(r.n)+"</td><td>"+chg(r.ch)+"</td></tr>"}).join("");
    document.querySelector("#desk-comm tbody").innerHTML=D.comm.map(function(r){return "<tr><td>"+esc(r.m)+"</td><td>"+esc(r.v)+"</td><td>"+chg(r.ch)+"</td></tr>"}).join("");
    document.querySelector("#desk-stocks tbody").innerHTML=D.stocks.map(function(r){return "<tr><td>"+esc(r.c)+"</td><td>"+esc(r.x)+"</td><td>"+esc(r.v)+"</td><td>"+chg(r.ch)+"</td></tr>"}).join("");
    var tick=D.white.slice(0,3).map(function(r){return "<span><b>"+esc(r.p)+"</b>depot "+esc(r.depot)+" "+chg(r.ch)+"</span>"})
      .concat(D.comm.map(function(r){return "<span><b>"+esc(r.m)+"</b>"+esc(r.v)+" "+chg(r.ch)+"</span>"}))
      .concat(D.stocks.map(function(r){return "<span><b>"+esc(r.c)+"</b>"+esc(r.v)+" "+chg(r.ch)+"</span>"}));
    document.getElementById("desk-ticker").innerHTML=tick.join("");
    document.getElementById("desk-foot").innerHTML=D.live?"Updated daily by the GetEnergy AI desk from licensed news, price and market data feeds.":
      "Preview: news items are real recent stories linked to their sources. Prices, markets and stocks appear when the Energy Desk backend and its data feeds are switched on.";
  }

  // router (driven by the app router)
  var pages=[].slice.call(document.querySelectorAll("[data-page]")),links=[].slice.call(document.querySelectorAll("nav.main a"));
  var aliases={"about-us":"about","paas":"power-as-a-service","eea":"energy-ecommerce","diesel":"get-fuel","cng-ev":"cng","cng-conversion":"cng-conversion"};
  function show(name){
    pages=[].slice.call(document.querySelectorAll("[data-page]"));links=[].slice.call(document.querySelectorAll("nav.main a"));
    name=aliases[name]||name;
    var pg=pages.filter(function(p){return p.dataset.page===name})[0]||(name===null?null:pages.filter(function(p){return p.dataset.page==="notfound"})[0]);
    pages.forEach(function(p){p.classList.toggle("on",p===pg)});
    links.forEach(function(a){var n=a.getAttribute("href").replace(/^\/?/,"")||"home";if(pg&&n===pg.dataset.page)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
    // A pillar is current when one of its links matches this page; a link with a hash wins when the hash matches too.
    var navs=megas().map(function(li){var hs=[].slice.call(li.querySelectorAll(".mega-item")).map(function(a){return a.getAttribute("href")}),path=location.pathname,full=path+location.hash;
      var exact=hs.indexOf(full)>=0&&!!location.hash,loose=hs.some(function(h){return h.split("#")[0].split("?")[0]===path})||(li.dataset.mega==="academy"&&/^\/(training-certification|academy)(\/|$)/.test(path));
      return {t:li.querySelector(".mega-trigger"),exact:exact,loose:loose}});
    var anyExact=navs.some(function(x){return x.exact});
    navs.forEach(function(x){if(!x.t)return;if(anyExact?x.exact:x.loose)x.t.setAttribute("aria-current","page");else x.t.removeAttribute("aria-current")});
    if(pg&&!pg.querySelector(".pillar-bar")){var pps=pillarsForPage(pg.dataset.page);if(pps.length){var bar=document.createElement("aside");bar.className="pillar-bar";bar.setAttribute("aria-label","Business pillar");var wrap=document.createElement("div");wrap.className="wrap";
      pps.forEach(function(pp){var row=document.createElement("div");row.className="pillar-row";var b=document.createElement("b");b.textContent=pp.pillar.name;var sp=document.createElement("span");sp.textContent=pp.pillar.summary;var a=document.createElement("a");a.className="btn green";a.href=localHref(pp.enquiry.href,"/"+pg.dataset.page);a.textContent=pp.enquiry.label+" \u2192";row.appendChild(b);row.appendChild(sp);row.appendChild(a);wrap.appendChild(row)});
      var all=document.createElement("a");all.className="pillar-all";all.href="/our-services";all.textContent="All six businesses \u2192";wrap.lastChild.appendChild(all);bar.appendChild(wrap);
      var hero=pg.querySelector(".phero,.page-head");if(hero)hero.insertAdjacentElement("afterend",bar);else pg.insertBefore(bar,pg.firstChild);
      if(pg.dataset.page!=="energy-ecommerce"){var portal=document.createElement("section");portal.className="block alt svc-portal";var pw=document.createElement("div");pw.className="wrap";
        pps.forEach(function(pp){var key=pp.pillar.key;var head=document.createElement("div");head.className="head";var h=document.createElement("h2");h.textContent=pp.pillar.name;var l=document.createElement("p");l.className="lede";l.textContent=pp.pillar.summary;head.appendChild(h);head.appendChild(l);
          var top=document.createElement("div");top.className="mk-top";var ul=document.createElement("ul");ul.className="mk-cards three";
          [].forEach.call(document.querySelectorAll("#mega-"+key+" .mega-item"),function(mi){var t=mi.querySelector(".mega-t"),d=mi.querySelector(".mega-d"),chip=mi.querySelector(".mega-chip");if(!t)return;var name=t.firstChild?t.firstChild.textContent:t.textContent;var li=document.createElement("li");li.className="mk-card";var pb=document.createElement("p");pb.className="mk-brand";var s1=document.createElement("span");s1.textContent=pp.pillar.name;pb.appendChild(s1);if(chip){var tg=document.createElement("span");tg.className="mk-tag";tg.textContent=chip.textContent;pb.appendChild(tg)}var h3=document.createElement("h3");var a=document.createElement("a");a.href=localHref(mi.getAttribute("href"),"/"+pg.dataset.page);a.textContent=name;h3.appendChild(a);var ps=document.createElement("p");ps.className="mk-sum";ps.textContent=d?d.textContent:"";li.appendChild(pb);li.appendChild(h3);li.appendChild(ps);ul.appendChild(li)});
          var side=document.createElement("aside");side.className="mk-quote";var sh=document.createElement("h3");sh.textContent="Send a request";var sp2=document.createElement("p");sp2.textContent="Fill in the form and our team will contact you. Every request gets a reference.";var qb=document.createElement("a");qb.className="btn light";qb.href=localHref(pp.enquiry.href,"/"+pg.dataset.page);qb.textContent=pp.enquiry.label+" \u2192";var tr=document.createElement("a");tr.className="svc-track";tr.href="/account?service="+key;tr.textContent="Track my requests \u2192";side.appendChild(sh);side.appendChild(sp2);side.appendChild(qb);side.appendChild(tr);
          top.appendChild(ul);top.appendChild(side);pw.appendChild(head);pw.appendChild(top);
          if(pp.pillar.planned.length){var pl=document.createElement("p");pl.className="pillar-plan";pl.textContent="Planned, not yet available: "+pp.pillar.planned.join("; ")+".";pw.appendChild(pl)}});
        portal.appendChild(pw);var first=pg.querySelector(":scope > section.block");if(first)pg.insertBefore(portal,first);else pg.appendChild(portal)}}}
    if(location.pathname==="/training-certification"&&/^#(programmes|pathways)$/.test(location.hash)){var anchor=document.getElementById(location.hash.slice(1));if(anchor)requestAnimationFrame(function(){anchor.scrollIntoView()})}
    if(pg&&location.hash){var el=document.getElementById(location.hash.slice(1));if(el){el.scrollIntoView();return}}
  }
  var t=document.querySelector(".menu-toggle"),n=document.getElementById("nav");
  function setNav(o){n.classList.toggle("open",o);document.body.classList.toggle("nav-open",o);t.setAttribute("aria-expanded",o)}
  t.addEventListener("click",function(){setNav(!n.classList.contains("open"))});
  document.addEventListener("click",function(e){if(n.classList.contains("open")&&!n.contains(e.target)&&!t.contains(e.target))setNav(false)});
  // Delegation survives the shared header being replaced after navigation.
  function megas(){return [].slice.call(document.querySelectorAll("header.site .mega-nav"))}
  function setMega(li,o){li.classList.toggle("open",o);var b=li.querySelector(".mega-trigger");if(b)b.setAttribute("aria-expanded",o?"true":"false")}
  function closeDropdowns(except){megas().forEach(function(d){if(d!==except)setMega(d,false)})}
  function desk(){return window.matchMedia("(min-width:1024px)").matches}
  function activate(cat){var pn=cat.closest(".mega-panel");if(!pn)return;pn.querySelectorAll(".mega-cat").forEach(function(c){if(c===cat)c.setAttribute("aria-current","true");else c.removeAttribute("aria-current")});pn.querySelectorAll(".mega-group").forEach(function(g){g.classList.toggle("on",g.dataset.cat===cat.dataset.cat)})}
  var hoverT=0;
  document.addEventListener("mouseover",function(e){if(!desk())return;var cat=e.target.closest&&e.target.closest("header.site .mega-cat");if(cat)activate(cat);var li=e.target.closest&&e.target.closest("header.site .mega-nav");clearTimeout(hoverT);if(li&&!li.classList.contains("open"))hoverT=setTimeout(function(){closeDropdowns(li);setMega(li,true)},140)});
  document.addEventListener("mouseout",function(e){if(!desk())return;var li=e.target.closest&&e.target.closest("header.site .mega-nav");if(li&&!(e.relatedTarget&&li.contains(e.relatedTarget))){clearTimeout(hoverT);hoverT=setTimeout(function(){setMega(li,false)},220)}});
  document.addEventListener("focusin",function(e){var cat=e.target.closest&&e.target.closest("header.site .mega-cat");if(cat)activate(cat)});
  document.addEventListener("click",function(e){
    var el=e.target,trig=el.closest("header.site .mega-trigger"),acc=el.closest("header.site .mega-acc"),cat=el.closest("header.site .mega-cat");
    if(trig){clearTimeout(hoverT);var li=trig.closest(".mega-nav");closeDropdowns(li);setMega(li,!li.classList.contains("open"));return}
    if(acc){var g=acc.closest(".mega-group"),o=!g.classList.contains("acc-open");g.classList.toggle("acc-open",o);acc.setAttribute("aria-expanded",o?"true":"false");return}
    if(cat){activate(cat);return}
    megas().forEach(function(d){if(!d.contains(el))setMega(d,false)});
    if(el.closest("header.site nav.main a")){closeDropdowns();var nav=document.getElementById("nav");if(nav)nav.classList.remove("open");document.body.classList.remove("nav-open");var toggle=document.querySelector(".menu-toggle");if(toggle)toggle.setAttribute("aria-expanded","false")}
  });
  document.addEventListener("keydown",function(e){
    var cat=e.target.closest&&e.target.closest("header.site .mega-cat");
    if(cat&&(e.key==="ArrowDown"||e.key==="ArrowUp")){e.preventDefault();var cs=[].slice.call(cat.closest(".mega-rail").querySelectorAll(".mega-cat")),i=cs.indexOf(cat),n=cs[(i+(e.key==="ArrowDown"?1:cs.length-1))%cs.length];n.focus();activate(n);return}
    if(e.key==="Escape"){var open=document.querySelector("header.site .mega-nav.open");if(open){closeDropdowns();open.querySelector(".mega-trigger").focus();return}var nav=document.getElementById("nav");if(nav)nav.classList.remove("open");document.body.classList.remove("nav-open");var toggle=document.querySelector(".menu-toggle");if(toggle)toggle.setAttribute("aria-expanded","false")}});


  function check(el){
    var v=el.type==="checkbox"?(el.checked?"y":""):el.value.trim(),ok=!!v;
    if(ok&&el.type==="email")ok=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    if(ok&&el.type==="tel")ok=v.replace(/\D/g,"").length>=10;
    if(ok&&el.type==="url")ok=/^https?:\/\/\S+\.\S+/.test(v);
    if(ok&&el.dataset.digits){var r=el.dataset.digits.split(","),d=v.replace(/\D/g,"");ok=d===v.replace(/\s/g,"")&&d.length>=+r[0]&&d.length<=+r[1]}
    if(ok&&el.type==="number"&&el.min)ok=+v>=+el.min;
    if(ok&&el.minLength>0)ok=v.length>=el.minLength;
    var w=el.closest(".f");if(w)w.classList.toggle("invalid",!ok);el.setAttribute("aria-invalid",!ok);return ok;
  }
  function collect(form){
    var lines=[];
    [].forEach.call(form.querySelectorAll(".f"),function(w){
      if(w.hidden||w.closest("[hidden]"))return;
      if(w.tagName==="FIELDSET"){var leg=w.querySelector("legend").childNodes[0].textContent.trim();var vals=[].map.call(w.querySelectorAll("input:checked"),function(i){return i.value});if(vals.length)lines.push(leg+": "+vals.join(", "));return}
      var el=w.querySelector("input,select,textarea");if(!el||el.type==="password"||el.type==="checkbox"||el.value==="")return;
      var v=el.tagName==="SELECT"?el.options[el.selectedIndex].text:el.value.trim();if(!v)return;
      lines.push(w.querySelector("label").childNodes[0].textContent.trim()+": "+v);
    });return lines;
  }
  var KINDS={
    electricity:{title:"Your request has been received",to:"support",subject:"Electricity token request",pay:true,note:"A GetEnergy representative will contact you. No payment has been taken and no token has been issued."},
    equipment:{title:"Your equipment enquiry is recorded",to:"sales",subject:"Energy-saving equipment enquiry",note:"This is an enquiry, not an order. Our team will confirm available products, price, delivery, installation and warranty options before any purchase."},
    bills:{title:"Review your bill payment",to:"support",subject:"Bill payment request",pay:true,note:"Online bill payment is launching soon. Send this request to our team and we will contact you to complete it."},
    fuel:{title:"Your fuel quote request is ready",to:"sales",subject:"Fuel quote request",note:"Your request has been recorded. Our team will review your volume and location before quoting; you can also send a copy by email."},
    cngbook:{title:"Your CNG assessment request is ready",to:"sales",subject:"CNG assessment enquiry",note:"Your interest has been recorded, not booked. The proposed centres are not open yet. We will contact you about availability and next steps; you can also send a copy by email."},
    ev:{title:"Your EV proposal request is ready",to:"sales",subject:"EV proposal request",note:"Your request has been recorded. Our EV offering is in development; we will assess your requirements and contact you about feasible next steps. You can also send a copy by email."},
    paas:{title:"Your Power as a Service request is ready",to:"sales",subject:"Power as a Service request",note:"Send it to our team and we will prepare a proposal for your site."},
    training:{title:"Your training registration is ready",to:"training",subject:"Training interest",note:"Send it to our team and we will contact you about the next programme."},
    community:{title:"Your community registration is ready",to:"sales",subject:"Community electricity vending",note:"Send it to our team and we will contact your representative."},
    eea:{title:"Your pilot registration is ready",to:"sales",subject:"EEA54 pilot registration",note:"Send it to complete your registration for the Lagos pilot."},
    contact:{title:"Your message is ready to send",to:"support",subject:"Website enquiry",note:"Send it by email and we will reply within one business day."},
    careers:{title:"Your application is ready to send",to:"careers",subject:"Job application",note:"Send it by email to complete your application."},
    register:{title:"Check your email to finish",nosend:true,note:"We sent a confirmation link to your email. Click it to activate your account, then log in to track your requests."},
    whatsapp:{title:"Your WhatsApp subscription is ready",to:"sales",subject:"Energy Desk WhatsApp subscription",note:"Send it to our team to confirm your subscription. Once the Energy Desk goes live, the daily brief arrives on WhatsApp automatically."},
    invest:{title:"Your investment interest has been registered",to:"sales",subject:"GET Energy investment enquiry",note:"Your enquiry has been recorded. Our team will review your interest, the investment areas and project fit before discussing any next steps or terms."},
    login:{title:"Accounts are not open yet",nosend:true,note:"Online accounts open when our platform goes live. You can still buy tokens, pay bills and request quotes without an account."}
  };
  (function(){var bar=document.querySelector(".m-actions");if(bar){var last=scrollY,closed=false;bar.querySelector(".m-actions-x").addEventListener("click",function(){closed=true;bar.classList.add("hide")});addEventListener("scroll",function(){if(closed)return;var y=scrollY;bar.classList.toggle("hide",y>last+4&&y>200);if(y<last-4)bar.classList.remove("hide");last=y},{passive:true})}})();
  var RECEIVED=["paas","training","community","eea","contact","careers","whatsapp","bills","fuel","cngbook","ev"];
  function showResult(form,kind,lines,reference,error,trapped){
    var k=KINDS[kind];var box=document.createElement("div");box.className="result";box.setAttribute("role","status");box.tabIndex=-1;
    var body=lines.join("\n"),subj=k.subject+(lines[0]?" - "+lines[0].split(": ").slice(1).join(": "):"");
    var h='<h3></h3><p class="note"></p>'+(k.nosend?"":"<pre></pre>")+'<div class="row">';
    if(k.pay)h+='<button class="btn primary paybtn" type="button"'+(CONFIG.paymentsLive?"":" disabled")+'>Pay now</button>';
    if(!k.nosend)h+='<a class="btn navy mail" href="#">Send to our team</a><button class="btn ghost copy" type="button">Copy</button>';
    h+='<button class="btn ghost edit" type="button">'+(k.nosend?"Back":"Edit")+"</button></div>";
    box.innerHTML=h;var received=!error&&(reference||trapped)&&RECEIVED.indexOf(kind)>-1;
    box.querySelector("h3").textContent=error?(kind==="login"?"Sign-in failed":"We couldn't send this request"):received?"Request received":k.title;box.querySelector(".note").textContent=error?error:received?"Our team will contact you. Keep your reference.":k.note;
    if(received&&box.querySelector(".mail"))box.querySelector(".mail").textContent="Email us a copy";
    if(reference){var rp=document.createElement("p");rp.className="note";rp.innerHTML='Your request reference: <strong></strong>';rp.querySelector("strong").textContent=reference;box.insertBefore(rp,box.querySelector(".note"));body="Reference: "+reference+"\n"+body;}
    if(!k.nosend){box.querySelector("pre").textContent=body;box.querySelector(".mail").href="mailto:"+CONFIG.email[k.to]+"?subject="+encodeURIComponent(subj)+"&body="+encodeURIComponent(body);
      var c=box.querySelector(".copy");c.addEventListener("click",function(){if(navigator.clipboard)navigator.clipboard.writeText(body).then(function(){c.textContent="Copied"},function(){c.textContent="Select the text to copy"});else c.textContent="Select the text to copy"})}
    if(k.pay&&CONFIG.paymentsLive)box.querySelector(".paybtn").addEventListener("click",function(){startPayment({kind:kind,lines:lines})});
    box.querySelector(".edit").addEventListener("click",function(){box.remove();form.hidden=false;var f=form.querySelector("input,select");if(f)f.focus()});
    form.hidden=true;form.parentNode.insertBefore(box,form.nextSibling);box.focus();
  }
  function bind(S){
    function Q(sel){return S===document?[].filter.call(document.querySelectorAll(sel),function(e){return !e.closest("#main")}):[].slice.call(S.querySelectorAll(sel))}
  var DISCOS=["Abuja Electricity (AEDC)","Benin Electricity (BEDC)","Eko Electricity (EKEDC)","Enugu Electricity (EEDC)","Ibadan Electricity (IBEDC)","Ikeja Electric (IE)","Jos Electricity (JED)","Kaduna Electric (KAEDCO)","Kano Electricity (KEDCO)","Port Harcourt Electricity (PHED)","Yola Electricity (YEDC)","Aba Power"];
  [].forEach.call(Q("select[data-disco]"),function(s){s.innerHTML='<option value="">Select your DISCO</option>'+DISCOS.map(function(d){return "<option>"+d+"</option>"}).join("")});
  var cat=document.getElementById("bl-cat");if(cat&&!cat.dataset.bound&&(S===document?!cat.closest("#main"):S.contains(cat))){cat.dataset.bound='1';
  cat.innerHTML='<option value="">Select bill type</option>'+Object.keys(BILLS).map(function(k){return '<option value="'+k+'">'+BILLS[k].label+"</option>"}).join("");
  function setBill(k){
    var b=BILLS[k],pw=document.getElementById("bl-prov-wrap"),tw=document.getElementById("bl-provtxt-wrap"),plw=document.getElementById("bl-plan-wrap"),pt=document.getElementById("bl-provtxt");
    if(!b){pw.hidden=false;tw.hidden=true;plw.hidden=true;pt.required=false;return}
    if(b.prov){pw.hidden=false;tw.hidden=true;pt.required=false;document.getElementById("bl-prov").innerHTML=b.prov.map(function(p){return "<option>"+p+"</option>"}).join("")}
    else{pw.hidden=true;tw.hidden=false;pt.required=true}
    document.getElementById("bl-id-label").textContent=b.id;plw.hidden=!b.plan;if(b.plan)document.getElementById("bl-plan-label").textContent=b.plan;
  }
  cat.addEventListener("change",function(){setBill(cat.value)});setBill("");
  }
  var dm=document.getElementById("desk-mode");if(dm&&(S===document?!dm.closest("#main"):S.contains(dm))){
    [].forEach.call(Q("input[name=nf]"),function(r){r.addEventListener("change",function(){renderDesk(DESK)})});
    renderDesk(DESK);
    if(CONFIG.boardEndpoint){
      fetch(CONFIG.boardEndpoint).then(function(r){return r.json()}).then(function(d){DESK=d;renderDesk(d)}).catch(function(){/* keep last good data */});
      setInterval(function(){fetch(CONFIG.boardEndpoint).then(function(r){return r.json()}).then(function(d){DESK=d;renderDesk(d)}).catch(function(){})},15*60*1000);
    }
  }
  [].forEach.call(Q("[role=tablist]"),function(list){
    var tabs=[].slice.call(list.querySelectorAll("[role=tab]"));
    function sel(tab){tabs.forEach(function(b){var on=b===tab;b.setAttribute("aria-selected",on);b.tabIndex=on?0:-1;var p=document.getElementById(b.getAttribute("aria-controls"));p.hidden=!on;p.classList.toggle("on",on)})}
    tabs.forEach(function(b,i){b.addEventListener("click",function(){sel(b)});b.addEventListener("keydown",function(e){var j=null;if(e.key==="ArrowRight")j=(i+1)%tabs.length;if(e.key==="ArrowLeft")j=(i-1+tabs.length)%tabs.length;if(j!==null){e.preventDefault();sel(tabs[j]);tabs[j].focus()}})});
  });
  [].forEach.call(Q("[data-billboard]"),bindBillboard);
  /* Links such as /contact?about=trade or ?role=supplier arrive with the right choice made. */
  (function(){var q=new URLSearchParams(location.search),c=document.getElementById("ct-sub"),r=document.getElementById("e-role"),about=q.get("about"),role={buyer:"Business or corporate buyer",supplier:"Vendor, supplier or distributor"}[q.get("role")];
    if(c&&about&&!c.value)[].forEach.call(c.options,function(o){if(o.dataset.k===about)o.selected=true});
    if(r&&role&&!r.value){r.value=role;r.dataset.auto=role}})();
  (function(){var f=document.getElementById("e-need");if(!f||f.value)return;var n=new URLSearchParams(location.search).get("need");if(n){f.value=n.slice(0,200);f.dataset.auto=f.value}})();
  [].forEach.call(Q("[data-eea-need],[data-eea-quote]"),function(b){b.addEventListener("click",function(){var need=b.dataset.eeaNeed||"",role=b.dataset.eeaRole||"";if(b.hasAttribute("data-eea-quote")){var n=document.getElementById("mq-need").value.trim(),q=document.getElementById("mq-qty").value.trim();need=n?(q?n+" × "+q:n):""}var f=document.getElementById("e-need"),r=document.getElementById("e-role");if(f&&need&&(!f.value||f.value===f.dataset.auto)){f.value=need;f.dataset.auto=need}if(r&&role&&(!r.value||r.value===r.dataset.auto)){r.value=role;r.dataset.auto=role}var form=f&&f.closest("form");if(form)form.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});document.getElementById("e-name").focus({preventScroll:true})})});
  [].forEach.call(Q("[data-centre]"),function(b){b.addEventListener("click",function(){document.getElementById("cb-centre").value=b.dataset.centre;document.getElementById("book-conversion").scrollIntoView({behavior:"smooth"});document.getElementById("cb-name").focus({preventScroll:true})})});
  [].forEach.call(Q("[data-apply]"),function(b){b.addEventListener("click",function(){document.getElementById("ap-pos").value=b.dataset.apply;document.getElementById("apply").scrollIntoView({behavior:"smooth"});document.getElementById("ap-name").focus({preventScroll:true})})});
  (function(){[].forEach.call(Q('input[type=tel]'),function(i){i.setAttribute("inputmode","tel")});[].forEach.call(Q(".f"),function(f,k){var e=f.querySelector(".err"),i=f.querySelector("input,select,textarea");if(e&&i){if(!e.id)e.id="err-"+k;i.setAttribute("aria-describedby",e.id);e.setAttribute("aria-live","polite")}})})();
  (function(){var nums=[].slice.call(Q("[data-count]"));if(!nums.length||window.innerWidth>640||matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.disconnect();nums.forEach(function(el,i){var end=+el.dataset.count,t0=null;el.textContent="0";setTimeout(function(){requestAnimationFrame(function step(ts){t0=t0||ts;var p=Math.min(1,(ts-t0)/600);el.textContent=Math.round(end*(1-Math.pow(1-p,3))).toLocaleString("en-GB");if(p<1)requestAnimationFrame(step)})},i*100)})})},{threshold:.4});io.observe(nums[0].closest("section"))})();
  (function(){var vids=[].slice.call(Q("video[data-autoplay]"));if(!vids.length||!("IntersectionObserver" in window))return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var cn=navigator.connection;if(window.innerWidth<=640||(cn&&(cn.saveData||/cellular/.test(cn.type||"")||/2g|3g/.test(cn.effectiveType||""))))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting&&e.intersectionRatio>=.6){if(window.innerWidth<=640)vids.forEach(function(o){if(o!==v)o.pause()});v.muted=true;v.play().catch(function(){})}else v.pause()})},{threshold:[0,.6]});vids.forEach(function(v){io.observe(v)})})();
  [].forEach.call(Q("form.gf"),function(form){
    if(form.dataset.kind!=="login"&&form.dataset.kind!=="register"&&!form.querySelector(".privacy-line")){var pl=document.createElement("span"),sm=form.querySelector(".form-foot small"),sb=form.querySelector("[type=submit]");pl.className="privacy-line";pl.innerHTML='We keep what you send so our team can answer you. <a href="/policies/privacy">Privacy notice</a>';if(sm){sm.appendChild(document.createTextNode(" "));sm.appendChild(pl)}else if(sb){pl.style.cssText="display:block;font-size:.875rem;margin:10px 0";form.insertBefore(pl,[].filter.call(form.children,function(c){return c.contains(sb)})[0])}}
    if(form.dataset.kind!=="login"&&form.dataset.kind!=="register"&&!form.querySelector('input[name="website_url"]')){var hp=document.createElement("input");hp.type="text";hp.name="website_url";hp.tabIndex=-1;hp.autocomplete="off";hp.setAttribute("aria-hidden","true");hp.style.cssText="position:absolute;left:-10000px;width:1px;height:1px;opacity:0";form.appendChild(hp)}
    [].forEach.call(form.querySelectorAll("[required]"),function(el){el.addEventListener("blur",function(){if(el.value)check(el)})});
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var bad=[].slice.call(form.querySelectorAll("[required]")).filter(function(el){return !el.closest("[hidden]")}).filter(function(el){return !check(el)});
      if(bad.length){bad[0].focus();return}
      var kind=form.dataset.kind,lines=collect(form);
      if(kind==="eea")lines.unshift("EEA54 pilot registration");
      var btn=form.querySelector("[type=submit]");if(btn){btn.disabled=true}
      api.submit(form,kind,lines).then(function(res){
        if(btn)btn.disabled=false;
        if(res&&res.done)return;
        showResult(form,kind,lines,res&&res.reference,res&&res.error,res&&res.trapped);
      });
    });
  });
  }
  bind(document);
  return {show:show,bind:bind};
}

if(typeof document!=="undefined")document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("[data-scroll]");if(!b)return;var r=document.getElementById("sol-rail");if(r)r.scrollBy({left:+b.dataset.scroll*r.clientWidth*0.8,behavior:"smooth"})});
