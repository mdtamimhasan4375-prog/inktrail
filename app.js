(function(){
"use strict";
const D=window.IT_DATA;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem("it_"+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem("it_"+k,JSON.stringify(v))}};
const params=new URLSearchParams(location.search);
const page=document.body.dataset.page||"home";
if(store.get("theme","light")==="dark")document.documentElement.dataset.theme="dark";
function hash(str){let h=5381;for(let i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;return "h"+h.toString(36)}
const users=()=>store.get("users",[]);
const currentUser=()=>{const s=store.get("session",null);return s?users().find(u=>u.email===s)||null:null};
const topicById=id=>D.topics.find(t=>t.id===id);
function authorById(id){const a=D.authors.find(x=>x.id===id);if(a)return a;const u=users().find(x=>x.id===id);
 if(u)return{id:u.id,name:u.name,role:"Contributor",avatar:"images/author-mira.jpg",bio:u.bio||"InkTrail contributor.",location:u.location||"",followers:12,joined:"2026"};
 return{id:"guest",name:"InkTrail Staff",role:"Editorial",avatar:"images/author-noah.jpg",bio:"",location:"",followers:0,joined:""}}
function allArticles(){const mine=store.get("myArticles",[]);return [...mine,...D.articles]}
const articleById=id=>allArticles().find(a=>a.id===id);
const bookmarks=()=>store.get("bookmarks",[]);
const clapped=()=>store.get("claps",{});
function clapCount(a){return a.claps+(clapped()[a.id]||0)}
const fmt=n=>n>=1000?(n/1000).toFixed(1).replace(/\.0$/,"")+"k":String(n);
function toast(msg){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";document.body.appendChild(t)}t.textContent=msg;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3400)}
function modal(html){let m=$(".modal-bg");if(!m){m=document.createElement("div");m.className="modal-bg";m.innerHTML='<div class="modal"></div>';document.body.appendChild(m);m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")})}
 m.querySelector(".modal").innerHTML=html;m.classList.add("open");return m}
const closeModal=()=>{const m=$(".modal-bg");if(m)m.classList.remove("open")};
function requireLogin(action){if(currentUser())return true;
 modal(`<h3>Sign in to ${esc(action)}</h3><p class="meta">Join 412,000 readers who start their morning with InkTrail. Free accounts include five articles a month.</p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><a class="btn" href="signup.html">Create free account</a><a class="btn ghost" href="login.html">Sign in</a></div>`);return false}
function notifications(){return store.get("notifications",[
 {id:"n1",text:"Mira Chowdhury published “Cinema Is Not Dead. It Moved to Tuesday.”",time:"2 hrs ago",read:false,link:"article.html?id=a8"},
 {id:"n2",text:"Your Sunday newsletter is ready: 6 stories picked for you",time:"Yesterday",read:false,link:"articles.html"},
 {id:"n3",text:"Welcome to InkTrail — follow three topics to personalise your front page",time:"2 days ago",read:true,link:"topics.html"}])}
const todayStr=new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
function header(active){
 const u=currentUser();const unread=notifications().filter(n=>!n.read).length;
 const links=[["index.html","Front Page","home"],["articles.html","Stories","articles"],["topics.html","Topics","topics"],["authors.html","Writers","authors"],["search.html","Search","search"],["subscribe.html","Subscribe","subscribe"]];
 return `<div class="topbar"><div class="wrap"><span>${todayStr} · Vol. X · No. 48</span>
 <span>${u?`Good reading, <b>${esc(u.name.split(" ")[0])}</b> · <a href="dashboard.html">Dashboard</a>${unread?` (${unread} new)`:""}`:`<a href="login.html">Sign in</a> · <a href="signup.html">Create free account</a>`}</span></div></div>
 <div class="masthead"><a class="logo" href="index.html">Ink<span>Trail</span></a><p>Stories worth your morning — culture, technology, travel, food and ideas.</p></div>
 <nav class="nav"><div class="wrap">${links.map(l=>`<a href="${l[0]}" class="${active===l[2]?"active":""}">${l[1]}</a>`).join("")}
 <span class="spacer"></span><a href="write.html">✎ Write</a>
 <button class="iconbtn" id="themeBtn" title="Toggle theme">${store.get("theme","light")==="dark"?"☀ Light":"☾ Dark"}</button>
 ${u?`<button class="iconbtn" id="logoutBtn">Sign out</button>`:`<a class="btn small" href="subscribe.html">Subscribe</a>`}
 </div></nav>`;
}
function footer(){
 return `<footer><div class="wrap"><div class="foot-grid">
 <div><div style="font-size:1.9rem;font-weight:700">Ink<span style="color:var(--accent)">Trail</span></div>
 <p class="meta">An independent magazine for curious readers. Published daily from Dhaka, Berlin and Edinburgh since 2016.</p>
 <p class="meta">412,000 subscribers · 38 staff writers · Reader-funded</p></div>
 <div><h4>Read</h4><a href="articles.html">Latest stories</a><a href="topics.html">Topics</a><a href="authors.html">Our writers</a><a href="search.html">Search the archive</a></div>
 <div><h4>Magazine</h4><a href="about.html">About InkTrail</a><a href="subscribe.html">Subscribe</a><a href="write.html">Write for us</a><a href="faq.html">FAQ</a></div>
 <div><h4>Support</h4><a href="contact.html">Contact the editors</a><a href="dashboard.html">Your dashboard</a><a href="login.html">Sign in</a><a href="signup.html">Create account</a></div>
 </div><p class="meta" style="margin-top:34px;border-top:1px solid var(--line);padding-top:18px">© 2026 InkTrail Magazine. All stories are original works by our writers. Photography via Pexels (free licence).</p></div></footer>`;
}
function bindChrome(){
 const tb=$("#themeBtn");if(tb)tb.onclick=()=>{const next=store.get("theme","light")==="dark"?"light":"dark";store.set("theme",next);document.documentElement.dataset.theme=next==="dark"?"dark":"";tb.textContent=next==="dark"?"☀ Light":"☾ Dark";toast(next==="dark"?"Evening edition — dark theme on":"Morning edition — light theme on")};
 const lo=$("#logoutBtn");if(lo)lo.onclick=()=>{store.set("session",null);toast("Signed out. See you at breakfast.");setTimeout(()=>location.href="index.html",600)};
}
function byline(a,small){const au=authorById(a.author);
 return `<div class="byline"><a href="author.html?id=${au.id}"><img src="${au.avatar}" alt="${esc(au.name)}"></a>
 <div><a href="author.html?id=${au.id}"><b>${esc(au.name)}</b></a><div class="meta">${a.date} · ${a.read} min read${small?"":" · "+fmt(a.views)+" reads"}</div></div></div>`}
function card(a){const t=topicById(a.cat);const on=bookmarks().includes(a.id);
 return `<article class="card"><a href="article.html?id=${a.id}"><img src="${a.img}" alt="${esc(a.title)}" loading="lazy"></a>
 <div class="pad"><span class="kicker">${t?t.name:"Story"}</span>
 <h3><a href="article.html?id=${a.id}">${esc(a.title)}</a></h3><p>${esc(a.deck)}</p>
 <div class="cardfoot"><span class="meta">${esc(authorById(a.author).name)} · ${a.read} min</span>
 <span><span class="meta">👏 ${fmt(clapCount(a))}</span> <button class="bookmark ${on?"on":""}" data-bookmark="${a.id}" title="Save to reading list">${on?"🔖":"☆"}</button></span></div>
 </div></article>`}
function bindBookmarks(root){(root||document).querySelectorAll("[data-bookmark]").forEach(b=>b.onclick=e=>{e.preventDefault();
 if(!requireLogin("save stories"))return;const id=b.dataset.bookmark;let list=bookmarks();
 if(list.includes(id)){list=list.filter(x=>x!==id);toast("Removed from your reading list")}else{list.unshift(id);toast("Saved to your reading list 🔖")}
 store.set("bookmarks",list);b.classList.toggle("on",list.includes(id));b.textContent=list.includes(id)?"🔖":"☆"})}
function newsletterBlock(){return `<div class="newsletter"><span class="kicker" style="color:#e8a87c">The Sunday Trail</span>
 <h2>One thoughtful email, every Sunday morning</h2><p>Six stories our editors loved, one poem, zero noise. Read by 186,000 subscribers.</p>
 <form id="nlForm"><input type="email" id="nlEmail" placeholder="you@example.com" aria-label="Email address"><button class="btn" type="submit">Join free</button></form></div>`}
function bindNewsletter(){const f=$("#nlForm");if(!f)return;f.onsubmit=e=>{e.preventDefault();const v=$("#nlEmail").value.trim();
 if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){toast("Please enter a valid email address");return}
 const list=store.get("newsletter",[]);if(list.includes(v)){toast("You're already on the Sunday list ✓");return}
 list.push(v);store.set("newsletter",list);f.innerHTML=`<p style="color:#fff;font-weight:700">Welcome aboard ✓ First edition arrives Sunday, 7am.</p>`;toast("Subscribed to The Sunday Trail")}}
function render(html,active){$("#app").innerHTML=header(active)+html+footer();bindChrome();bindBookmarks();bindNewsletter()}

/* ---------- HOME ---------- */
function homePage(){
 const arts=allArticles();const lead=arts.find(a=>a.id==="a1")||arts[0];
 const rail=arts.filter(a=>a.featured&&a.id!==lead.id).slice(0,4);
 const latest=arts.slice(0,6);
 const mostRead=[...arts].sort((x,y)=>y.views-x.views).slice(0,5);
 const editors=arts.filter(a=>["a17","a10","a3"].includes(a.id));
 render(`<div class="wrap">
 <div class="lead-grid"><article class="lead-story"><span class="kicker">The Lead Story · ${topicById(lead.cat).name}</span>
 <h1><a href="article.html?id=${lead.id}">${esc(lead.title)}</a></h1><p class="deck">${esc(lead.deck)}</p>
 ${byline(lead)}<a href="article.html?id=${lead.id}"><img src="${lead.img}" alt="${esc(lead.title)}"></a>
 <p class="caption">Inside Rahman Books, where the Thursday reading circle now needs a waiting list.</p></article>
 <aside class="rail"><span class="kicker">Editors' Picks</span>
 ${rail.map(a=>`<div class="rail-item"><span class="kicker">${topicById(a.cat).name}</span>
 <h3><a href="article.html?id=${a.id}">${esc(a.title)}</a></h3><p class="meta">${esc(authorById(a.author).name)} · ${a.read} min read · 👏 ${fmt(clapCount(a))}</p></div>`).join("")}
 <a class="btn ghost small" href="articles.html" style="margin-top:16px">All stories →</a></aside></div>
 <section class="section"><div class="section-head"><h2>Latest stories</h2><a href="articles.html" class="meta" style="color:var(--accent);font-weight:700">Browse the archive →</a></div>
 <div class="grid">${latest.map(card).join("")}</div></section>
 <section class="section" style="padding-top:0"><div class="section-head"><h2>Explore topics</h2><a href="topics.html" class="meta" style="color:var(--accent);font-weight:700">All topics →</a></div>
 <div class="grid">${D.topics.slice(0,6).map(t=>`<a class="topic-card" href="articles.html?cat=${t.id}"><img src="${t.img}" alt="${t.name}"><div class="overlay"><h3>${t.name}</h3><p>${t.desc}</p><p class="meta" style="color:#e8dcc4">${fmt(t.followers)} followers</p></div></a>`).join("")}</div></section>
 <div class="grid2" style="align-items:start">
 <section><div class="section-head"><h2>Most read this week</h2></div>
 ${mostRead.map((a,i)=>`<div class="listrow"><span class="rank">${i+1}</span><div><span class="kicker">${topicById(a.cat).name}</span>
 <h4><a href="article.html?id=${a.id}">${esc(a.title)}</a></h4><span class="meta">${esc(authorById(a.author).name)} · ${fmt(a.views)} reads</span></div></div>`).join("")}</section>
 <section><div class="section-head"><h2>Long reads for the weekend</h2></div>
 ${editors.map(a=>`<div class="listrow"><img src="${a.img}" alt=""><div><span class="kicker">${topicById(a.cat).name} · ${a.read} min</span>
 <h4><a href="article.html?id=${a.id}">${esc(a.title)}</a></h4><span class="meta">${esc(a.deck.slice(0,90))}…</span></div></div>`).join("")}
 <div style="margin-top:20px"><span class="kicker">Trending tags</span><div style="margin-top:10px">
 ${["AI","slow travel","cities","running","reading","cafés","careers","design process"].map(t=>`<a class="tag" href="search.html?q=${encodeURIComponent(t)}">#${t}</a>`).join("")}</div></div>
 </section></div>
 ${newsletterBlock()}
 <section class="section"><div class="section-head"><h2>Meet the writers</h2><a href="authors.html" class="meta" style="color:var(--accent);font-weight:700">All writers →</a></div>
 <div class="grid">${D.authors.slice(0,3).map(au=>authorCard(au)).join("")}</div></section>
 </div>`,"home");
}
function authorCard(au){const following=store.get("followAuthors",[]).includes(au.id);
 const count=allArticles().filter(a=>a.author===au.id).length;
 return `<article class="card author-card"><a href="author.html?id=${au.id}"><img src="${au.avatar}" alt="${esc(au.name)}"></a>
 <span class="kicker">${esc(au.role)}</span><h3><a href="author.html?id=${au.id}">${esc(au.name)}</a></h3>
 <p>${esc(au.bio)}</p><p class="meta">${esc(au.location)} · ${fmt(au.followers)} followers · ${count} stories</p>
 <button class="btn ${following?"ghost":""} small" data-follow-author="${au.id}">${following?"Following ✓":"Follow"}</button></article>`}
function bindFollowAuthors(){$$("[data-follow-author]").forEach(b=>b.onclick=()=>{if(!requireLogin("follow writers"))return;
 const id=b.dataset.followAuthor;let list=store.get("followAuthors",[]);
 if(list.includes(id)){list=list.filter(x=>x!==id);toast("Unfollowed "+authorById(id).name)}else{list.push(id);toast("Following "+authorById(id).name+" — new stories will reach your dashboard")}
 store.set("followAuthors",list);b.textContent=list.includes(id)?"Following ✓":"Follow";b.classList.toggle("ghost",list.includes(id))})}

/* ---------- ARTICLES BROWSE ---------- */
function articlesPage(){
 let cat=params.get("cat")||"all",sort=params.get("sort")||"newest",q=(params.get("q")||"").toLowerCase();
 render(`<div class="wrap"><section class="section">
 <span class="kicker">The Archive</span><h1 id="browseTitle">${cat==="all"?"All stories":topicById(cat)?topicById(cat).name:"Stories"}</h1>
 <p class="deck" id="browseDesc">${cat!=="all"&&topicById(cat)?topicById(cat).desc:"Every story our writers have published, newest first."}</p>
 <div class="chips" id="catChips"><button class="chip ${cat==="all"?"on":""}" data-cat="all">All topics</button>
 ${D.topics.map(t=>`<button class="chip ${cat===t.id?"on":""}" data-cat="${t.id}">${t.name}</button>`).join("")}</div>
 <div class="toolbar"><input id="browseQ" type="search" placeholder="Search titles, tags, writers…" value="${esc(params.get("q")||"")}">
 <select id="browseSort"><option value="newest">Newest first</option><option value="read">Most read</option><option value="claps">Most clapped</option><option value="short">Shortest read</option><option value="long">Longest read</option></select>
 <span class="meta" id="browseCount"></span></div>
 <div class="grid" id="browseGrid"></div><div id="browseEmpty"></div>
 </section>${newsletterBlock()}</div>`,"articles");
 $("#browseSort").value=sort;
 function draw(){
  let list=allArticles().filter(a=>(cat==="all"||a.cat===cat)&&(!q||(a.title+" "+a.deck+" "+a.tags.join(" ")+" "+authorById(a.author).name).toLowerCase().includes(q)));
  if(sort==="read")list.sort((x,y)=>y.views-x.views);else if(sort==="claps")list.sort((x,y)=>clapCount(y)-clapCount(x));
  else if(sort==="short")list.sort((x,y)=>x.read-y.read);else if(sort==="long")list.sort((x,y)=>y.read-x.read);
  $("#browseCount").textContent=list.length+" stor"+(list.length===1?"y":"ies");
  $("#browseGrid").innerHTML=list.map(card).join("");
  $("#browseEmpty").innerHTML=list.length?"":`<div class="empty"><h3>No stories match that search</h3><p>Try a different word, or browse a topic above.</p><button class="btn ghost small" id="clearBrowse">Clear search</button></div>`;
  bindBookmarks($("#browseGrid"));
  const cb=$("#clearBrowse");if(cb)cb.onclick=()=>{q="";$("#browseQ").value="";draw()};
 }
 $$("#catChips .chip").forEach(c=>c.onclick=()=>{cat=c.dataset.cat;$$("#catChips .chip").forEach(x=>x.classList.toggle("on",x===c));
  $("#browseTitle").textContent=cat==="all"?"All stories":topicById(cat).name;
  $("#browseDesc").textContent=cat==="all"?"Every story our writers have published, newest first.":topicById(cat).desc;draw()});
 $("#browseQ").oninput=e=>{q=e.target.value.toLowerCase();draw()};
 $("#browseSort").onchange=e=>{sort=e.target.value;draw()};
 draw();
}

/* ---------- ARTICLE ---------- */
function articleBody(a){
 const t=topicById(a.cat);
 const paras=[a.lede,
 `It is easy to miss how much has changed until you stand inside it. ${a.points[0]} — a detail that sounds small until you realise it reorganises everything around it: who shows up, who pays, who stays, and who quietly decides this is now part of their week.`,
 `The people closest to the story are careful not to oversell it. They talk about trade-offs, about the months when nothing worked, about the version of this that failed first. That honesty is precisely why it is working now. ${a.points[1]}.`,
 `There is a wider lesson here for anyone watching from the outside. We tend to credit big moments — launches, announcements, sudden viral weeks — when the real change is usually a rhythm: the same small decision, repeated until it becomes a culture. ${a.points[2]}.`,
 `Whether this lasts is a fair question, and nobody interviewed for this piece pretended to know. What they did know, and said in different words, is that the alternative — waiting for permission, or for the old way to start working again — had already been tried.`,
 `For now, the story continues the way the best ${t?t.name.toLowerCase():"magazine"} stories do: not with a conclusion, but with a next chapter already being written by the people living it.`];
 return `<p>${esc(paras[0])}</p><p>${esc(paras[1])}</p><div class="pullquote">“${esc(a.pull)}”</div>
 <h3>What changed, and why it stuck</h3><p>${esc(paras[2])}</p><p>${esc(paras[3])}</p>
 <h3>The part nobody puts in the headline</h3><p>${esc(paras[4])}</p><p>${esc(paras[5])}</p>`;
}
function articlePage(){
 const a=articleById(params.get("id"))||D.articles[0];const au=authorById(a.author);const t=topicById(a.cat);
 const u=currentUser();
 // reading history + free allowance
 let hist=store.get("history",[]);hist=[a.id,...hist.filter(x=>x!==a.id)].slice(0,30);store.set("history",hist);
 const sub=store.get("subscription",null);const isMember=sub&&sub.plan!=="reader";
 let readThisMonth=store.get("readMonth",[]);
 if(u&&!isMember&&!readThisMonth.includes(a.id))readThisMonth.push(a.id);
 store.set("readMonth",readThisMonth);
 const locked=u&&!isMember&&readThisMonth.length>5&&readThisMonth.indexOf(a.id)>=5;
 const related=allArticles().filter(x=>x.cat===a.cat&&x.id!==a.id).slice(0,3);
 const more=allArticles().filter(x=>x.author===a.author&&x.id!==a.id).slice(0,2);
 const seedComments=(D.commentsSeed[a.id]||[]);
 const myComments=store.get("comments",{})[a.id]||[];
 const comments=[...myComments,...seedComments];
 const liked=store.get("commentLikes",{});
 const saved=bookmarks().includes(a.id);const myClaps=clapped()[a.id]||0;
 const fontSize=store.get("fontSize",1.14);
 render(`<div class="progress" id="readProgress"></div>
 <article class="article"><a class="kicker" href="articles.html?cat=${a.cat}">${t?t.name:"Story"}</a>
 <h1>${esc(a.title)}</h1><p class="deck">${esc(a.deck)}</p>${byline(a)}
 <img class="hero" src="${a.img}" alt="${esc(a.title)}">
 <p class="caption">Photograph for InkTrail via Pexels. ${esc(a.title)} — reported by ${esc(au.name)}.</p>
 <div class="actionbar">
 <button id="clapBtn" class="${myClaps?"on":""}">👏 <span id="clapCount">${fmt(clapCount(a))}</span>${myClaps?` (+${myClaps} yours)`:""}</button>
 <button id="saveBtn" class="${saved?"on":""}">${saved?"🔖 Saved":"☆ Save"}</button>
 <button id="shareBtn">↗ Share</button>
 <span style="flex:1"></span>
 <button id="fontDown" title="Smaller text">A−</button><button id="fontUp" title="Larger text">A+</button>
 </div>
 ${locked?`<div style="position:relative"><div class="article-body" style="max-height:320px;overflow:hidden;mask-image:linear-gradient(#000 40%,transparent)">${articleBody(a)}</div>
 <div class="formcard" style="margin-top:-60px;position:relative;text-align:center"><span class="kicker">Member story</span>
 <h3>You've read your 5 free stories this month</h3><p class="meta">Join as a Member for unlimited reading, the reading club and member-only essays.</p>
 <a class="btn" href="subscribe.html">See membership — from $6/month</a></div></div>`
 :`<div class="article-body" id="articleBody" style="font-size:${fontSize}rem">${a.body?esc(a.body).split(/\n+/).map(p=>`<p>${p}</p>`).join(""):articleBody(a)}</div>`}
 <div style="margin:30px 0">${a.tags.map(tag=>`<a class="tag" href="search.html?q=${encodeURIComponent(tag)}">#${esc(tag)}</a>`).join("")}</div>
 <div class="card" style="padding:26px;flex-direction:row;gap:20px;align-items:center;flex-wrap:wrap">
 <img src="${au.avatar}" alt="${esc(au.name)}" style="width:84px;height:84px;border-radius:50%;object-fit:cover;aspect-ratio:1">
 <div style="flex:1;min-width:220px"><span class="kicker">Written by</span><h3 style="margin:4px 0"><a href="author.html?id=${au.id}">${esc(au.name)}</a></h3>
 <p class="meta" style="margin:0">${esc(au.bio)}</p></div>
 <button class="btn ${store.get("followAuthors",[]).includes(au.id)?"ghost":""} small" data-follow-author="${au.id}">${store.get("followAuthors",[]).includes(au.id)?"Following ✓":"Follow"}</button></div>
 <section style="margin-top:44px"><div class="section-head"><h2>Responses (${comments.length})</h2></div>
 <div class="field"><label for="commentText">Join the conversation</label>
 <textarea id="commentText" rows="3" placeholder="Share a thoughtful response…"></textarea>
 <div class="err">Please write at least a few words.</div></div>
 <button class="btn small" id="postComment">Post response</button>
 <div id="commentList" style="margin-top:18px">${comments.map((c,i)=>commentHtml(c,i,liked)).join("")||`<p class="meta">No responses yet — yours could start the conversation.</p>`}</div>
 </section>
 ${more.length?`<section style="margin-top:44px"><div class="section-head"><h2>More from ${esc(au.name.split(" ")[0])}</h2></div>
 ${more.map(x=>`<div class="listrow"><img src="${x.img}" alt=""><div><h4><a href="article.html?id=${x.id}">${esc(x.title)}</a></h4><span class="meta">${x.date} · ${x.read} min read</span></div></div>`).join("")}</section>`:""}
 </article>
 <div class="wrap"><section class="section" style="padding-top:0"><div class="section-head"><h2>Keep reading</h2></div>
 <div class="grid">${related.map(card).join("")}</div></section>${newsletterBlock()}</div>`,"articles");
 bindFollowAuthors();
 window.onscroll=()=>{const h=document.documentElement;const p=h.scrollTop/(h.scrollHeight-h.clientHeight)*100;const bar=$("#readProgress");if(bar)bar.style.width=p+"%"};
 $("#clapBtn").onclick=()=>{if(!requireLogin("clap for stories"))return;const c=clapped();c[a.id]=(c[a.id]||0)+1;store.set("claps",c);
  $("#clapCount").textContent=fmt(clapCount(a));$("#clapBtn").classList.add("on");
  if(c[a.id]===1)toast("Thanks for the applause 👏");else if(c[a.id]%10===0)toast(c[a.id]+" claps — "+au.name.split(" ")[0]+" will feel that")};
 $("#saveBtn").onclick=()=>{if(!requireLogin("save stories"))return;let list=bookmarks();
  if(list.includes(a.id)){list=list.filter(x=>x!==a.id);toast("Removed from your reading list")}else{list.unshift(a.id);toast("Saved to your reading list 🔖")}
  store.set("bookmarks",list);$("#saveBtn").textContent=list.includes(a.id)?"🔖 Saved":"☆ Save";$("#saveBtn").classList.toggle("on",list.includes(a.id))};
 $("#shareBtn").onclick=async()=>{const url=location.href;
  if(navigator.share){try{await navigator.share({title:a.title,text:a.deck,url})}catch(e){}}
  else{try{await navigator.clipboard.writeText(url);toast("Link copied — share it with a fellow reader")}catch(e){toast(url)}}};
 const setFont=d=>{let s=Math.min(1.4,Math.max(.95,store.get("fontSize",1.14)+d));store.set("fontSize",s);const b=$("#articleBody");if(b)b.style.fontSize=s+"rem";toast("Text size adjusted")};
 $("#fontUp").onclick=()=>setFont(.07);$("#fontDown").onclick=()=>setFont(-.07);
 $("#postComment").onclick=()=>{if(!requireLogin("respond"))return;const ta=$("#commentText");const v=ta.value.trim();
  const field=ta.closest(".field");
  if(v.length<3){field.classList.add("invalid");return}field.classList.remove("invalid");
  const all=store.get("comments",{});all[a.id]=[{name:currentUser().name,text:v,time:"Just now",likes:0},...(all[a.id]||[])];
  store.set("comments",all);toast("Response posted ✓");setTimeout(()=>location.reload(),500)};
 $$("[data-like-comment]").forEach(b=>b.onclick=()=>{if(!requireLogin("like responses"))return;
  const key=a.id+"_"+b.dataset.likeComment;const l=store.get("commentLikes",{});l[key]=!l[key];store.set("commentLikes",l);
  const base=parseInt(b.dataset.base,10);b.textContent="♥ "+(base+(l[key]?1:0));b.style.color=l[key]?"var(--accent)":""});
}
function commentHtml(c,i,liked){const initials=c.name.split(" ").map(w=>w[0]).slice(0,2).join("");
 return `<div class="comment"><div class="avatar">${esc(initials)}</div><div style="flex:1">
 <b>${esc(c.name)}</b> <span class="meta">· ${esc(c.time)}</span><p>${esc(c.text)}</p>
 <button class="iconbtn" data-like-comment="${i}" data-base="${c.likes}" style="${liked&&liked[params.get("id")+"_"+i]?"color:var(--accent)":""}">♥ ${c.likes+(liked&&liked[params.get("id")+"_"+i]?1:0)}</button></div></div>`}

/* ---------- TOPICS / AUTHORS ---------- */
function topicsPage(){
 const followed=store.get("followTopics",[]);
 render(`<div class="wrap"><section class="section"><span class="kicker">Sections</span><h1>Topics</h1>
 <p class="deck">Follow the sections you love and your front page and dashboard will put them first.</p>
 <div class="grid" style="margin-top:28px">${D.topics.map(t=>{const n=allArticles().filter(a=>a.cat===t.id).length;const on=followed.includes(t.id);
 return `<div><a class="topic-card" href="articles.html?cat=${t.id}"><img src="${t.img}" alt="${t.name}">
 <div class="overlay"><h3>${t.name}</h3><p>${t.desc}</p><p class="meta" style="color:#e8dcc4">${n} stories · ${fmt(t.followers)} followers</p></div></a>
 <button class="btn ${on?"ghost":""} small" data-follow-topic="${t.id}" style="margin-top:12px">${on?"Following ✓":"Follow "+t.name}</button></div>`}).join("")}</div>
 </section>${newsletterBlock()}</div>`,"topics");
 $$("[data-follow-topic]").forEach(b=>b.onclick=()=>{if(!requireLogin("follow topics"))return;
  const id=b.dataset.followTopic;let list=store.get("followTopics",[]);
  if(list.includes(id)){list=list.filter(x=>x!==id);toast("Unfollowed "+topicById(id).name)}else{list.push(id);toast("Following "+topicById(id).name+" ✓")}
  store.set("followTopics",list);b.textContent=list.includes(id)?"Following ✓":"Follow "+topicById(id).name;b.classList.toggle("ghost",list.includes(id))});
}
function authorsPage(){
 render(`<div class="wrap"><section class="section"><span class="kicker">The Masthead</span><h1>Our writers</h1>
 <p class="deck">Thirty-eight staff writers and hundreds of contributors. Here are the bylines you'll meet most often.</p>
 <div class="grid" style="margin-top:28px">${D.authors.map(authorCard).join("")}</div></section>${newsletterBlock()}</div>`,"authors");
 bindFollowAuthors();
}
function authorPage(){
 const au=authorById(params.get("id"));const stories=allArticles().filter(a=>a.author===au.id);
 const following=store.get("followAuthors",[]).includes(au.id);
 render(`<div class="wrap"><section class="section" style="text-align:center;max-width:760px;margin:0 auto">
 <img src="${au.avatar}" alt="${esc(au.name)}" style="width:140px;height:140px;border-radius:50%;object-fit:cover;margin:0 auto">
 <span class="kicker" style="display:block;margin-top:18px">${esc(au.role)}</span><h1>${esc(au.name)}</h1>
 <p class="deck">${esc(au.bio)}</p>
 <p class="meta">${esc(au.location)} · Writing for InkTrail since ${au.joined} · ${fmt(au.followers)} followers · ${stories.length} stories</p>
 <button class="btn ${following?"ghost":""} small" data-follow-author="${au.id}" style="margin-top:14px">${following?"Following ✓":"Follow "+esc(au.name.split(" ")[0])}</button>
 </section>
 <section class="section" style="padding-top:0"><div class="section-head"><h2>Stories by ${esc(au.name.split(" ")[0])}</h2></div>
 ${stories.length?`<div class="grid">${stories.map(card).join("")}</div>`:`<div class="empty"><h3>No published stories yet</h3><p>Follow ${esc(au.name.split(" ")[0])} to be notified of the first one.</p></div>`}
 </section>${newsletterBlock()}</div>`,"authors");
 bindFollowAuthors();
}

/* ---------- SEARCH ---------- */
function searchPage(){
 let q=(params.get("q")||"").toLowerCase();
 render(`<div class="wrap"><section class="section" style="max-width:860px;margin:0 auto">
 <span class="kicker">The Archive</span><h1>Search InkTrail</h1>
 <div class="toolbar"><input id="searchQ" type="search" placeholder="Try “slow travel”, “AI”, “cafés”…" value="${esc(params.get("q")||"")}">
 <select id="searchSort"><option value="relevance">Best match</option><option value="newest">Newest</option><option value="read">Most read</option></select></div>
 <div style="margin:8px 0 20px">${["AI","slow travel","cities","running","reading","cafés","careers","music","libraries","hiring"].map(t=>`<a class="tag" href="search.html?q=${encodeURIComponent(t)}">#${t}</a>`).join("")}</div>
 <div id="searchResults"></div></section></div>`,"search");
 function draw(){
  const sort=$("#searchSort").value;
  let list=allArticles().filter(a=>!q||(a.title+" "+a.deck+" "+a.tags.join(" ")+" "+authorById(a.author).name+" "+(topicById(a.cat)||{}).name).toLowerCase().includes(q));
  const authors=q?D.authors.filter(au=>(au.name+" "+au.role).toLowerCase().includes(q)):[];
  if(sort==="read")list.sort((x,y)=>y.views-x.views);
  $("#searchResults").innerHTML=
   (authors.length?`<h3>Writers</h3>${authors.map(au=>`<div class="listrow"><img src="${au.avatar}" alt="" style="width:56px;height:56px;border-radius:50%"><div><h4><a href="author.html?id=${au.id}">${esc(au.name)}</a></h4><span class="meta">${esc(au.role)} · ${fmt(au.followers)} followers</span></div></div>`).join("")}`:"")+
   `<p class="meta" style="margin-top:18px">${list.length} stor${list.length===1?"y":"ies"}${q?` matching “${esc(q)}”`:" in the archive"}</p>`+
   (list.length?list.map(a=>`<div class="listrow"><img src="${a.img}" alt=""><div><span class="kicker">${topicById(a.cat)?topicById(a.cat).name:"Story"}</span>
    <h4><a href="article.html?id=${a.id}">${esc(a.title)}</a></h4><span class="meta">${esc(authorById(a.author).name)} · ${a.date} · ${a.read} min · ${fmt(a.views)} reads</span></div></div>`).join("")
   :`<div class="empty"><h3>Nothing in the archive matches “${esc(q)}”</h3><p>Try a shorter word, or browse <a href="topics.html" style="color:var(--accent);font-weight:700">topics</a> instead.</p></div>`);
 }
 $("#searchQ").oninput=e=>{q=e.target.value.toLowerCase();draw()};
 $("#searchSort").onchange=draw;draw();
}

/* ---------- AUTH ---------- */
function fieldHtml(id,label,type,placeholder,err){return `<div class="field"><label for="${id}">${label}</label>
 <input id="${id}" type="${type}" placeholder="${placeholder}" autocomplete="${type==="password"?"current-password":id}"><div class="err">${err}</div></div>`}
function validate(id,ok){const el=$("#"+id);el.closest(".field").classList.toggle("invalid",!ok);return ok}
const emailOk=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
function signupPage(){
 render(`<div class="wrap"><div class="formcard"><span class="kicker">Join InkTrail</span><h2>Create your free account</h2>
 <p class="meta">Five free articles a month, the Sunday newsletter and a reading list that follows you.</p>
 <form id="signupForm" novalidate>
 ${fieldHtml("suName","Full name","text","e.g. Ayesha Rahman","Please enter your name (at least 2 characters).")}
 ${fieldHtml("suEmail","Email address","email","you@example.com","Please enter a valid email address.")}
 ${fieldHtml("suPass","Password","password","At least 8 characters","Password needs at least 8 characters.")}
 ${fieldHtml("suPass2","Confirm password","password","Repeat your password","Passwords do not match.")}
 <div class="field"><label>Topics you love (pick any)</label><div class="chips" style="margin:6px 0">
 ${D.topics.map(t=>`<button type="button" class="chip" data-topic-pick="${t.id}">${t.name}</button>`).join("")}</div></div>
 <button class="btn" type="submit" style="width:100%">Create free account</button>
 <p class="meta" style="text-align:center;margin-top:16px">Already a reader? <a href="login.html" style="color:var(--accent);font-weight:700">Sign in</a></p>
 </form></div></div>`,"");
 const picked=new Set();
 $$("[data-topic-pick]").forEach(c=>c.onclick=()=>{const id=c.dataset.topicPick;picked.has(id)?picked.delete(id):picked.add(id);c.classList.toggle("on")});
 $("#signupForm").onsubmit=e=>{e.preventDefault();
  const name=$("#suName").value.trim(),email=$("#suEmail").value.trim().toLowerCase(),p1=$("#suPass").value,p2=$("#suPass2").value;
  let ok=validate("suName",name.length>=2)&validate("suEmail",emailOk(email))&validate("suPass",p1.length>=8)&validate("suPass2",p1===p2&&p2.length>0);
  if(!ok)return;
  if(users().some(u=>u.email===email)){toast("That email already has an account — try signing in");return}
  const salt=Math.random().toString(36).slice(2,8);
  const list=users();list.push({id:"u"+Date.now(),name,email,salt,passHash:hash(salt+p1),joined:new Date().toLocaleDateString("en-GB",{month:"long",year:"numeric"}),bio:"",location:""});
  store.set("users",list);store.set("session",email);
  if(picked.size)store.set("followTopics",[...new Set([...store.get("followTopics",[]),...picked])]);
  store.set("subscription",{plan:"reader",since:new Date().toISOString().slice(0,10)});
  toast("Welcome to InkTrail, "+name.split(" ")[0]+" ✓");setTimeout(()=>location.href="dashboard.html",700)};
}
function loginPage(){
 render(`<div class="wrap"><div class="formcard"><span class="kicker">Welcome back</span><h2>Sign in</h2>
 <p class="meta">Your reading list, bookmarks and Sunday newsletter are waiting.</p>
 <form id="loginForm" novalidate>
 ${fieldHtml("liEmail","Email address","email","you@example.com","Please enter a valid email address.")}
 ${fieldHtml("liPass","Password","password","Your password","Please enter your password.")}
 <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px">
 <label class="meta"><input type="checkbox" id="liRemember" checked> Remember me</label>
 <a href="forgot.html" class="meta" style="color:var(--accent);font-weight:700">Forgot password?</a></div>
 <button class="btn" type="submit" style="width:100%">Sign in</button>
 <p class="meta" style="text-align:center;margin-top:16px">New to InkTrail? <a href="signup.html" style="color:var(--accent);font-weight:700">Create a free account</a></p>
 </form></div></div>`,"");
 $("#loginForm").onsubmit=e=>{e.preventDefault();
  const email=$("#liEmail").value.trim().toLowerCase(),pass=$("#liPass").value;
  let ok=validate("liEmail",emailOk(email))&validate("liPass",pass.length>0);if(!ok)return;
  const u=users().find(x=>x.email===email);
  if(!u){toast("No account with that email — create a free one");return}
  if(u.passHash!==hash(u.salt+pass)){toast("That password doesn't match. Try again or reset it.");$("#liPass").closest(".field").classList.add("invalid");return}
  store.set("session",email);toast("Welcome back, "+u.name.split(" ")[0]+" ✓");
  setTimeout(()=>location.href=params.get("next")||"dashboard.html",700)};
}
function forgotPage(){
 render(`<div class="wrap"><div class="formcard"><span class="kicker">Account help</span><h2>Reset your password</h2>
 <p class="meta">Enter your account email and we'll prepare a reset. You'll set the new password right here.</p>
 <form id="forgotForm" novalidate>
 ${fieldHtml("fpEmail","Email address","email","you@example.com","Please enter a valid email address.")}
 <div id="resetFields" style="display:none">
 ${fieldHtml("fpPass","New password","password","At least 8 characters","Password needs at least 8 characters.")}
 ${fieldHtml("fpPass2","Confirm new password","password","Repeat your new password","Passwords do not match.")}</div>
 <button class="btn" type="submit" style="width:100%" id="fpBtn">Find my account</button>
 <p class="meta" style="text-align:center;margin-top:16px">Remembered it? <a href="login.html" style="color:var(--accent);font-weight:700">Sign in</a></p>
 </form></div></div>`,"");
 let found=null;
 $("#forgotForm").onsubmit=e=>{e.preventDefault();
  if(!found){const email=$("#fpEmail").value.trim().toLowerCase();
   if(!validate("fpEmail",emailOk(email)))return;
   found=users().find(u=>u.email===email);
   if(!found){toast("No account with that email address");return}
   $("#resetFields").style.display="block";$("#fpBtn").textContent="Set new password";
   toast("Account found for "+found.name.split(" ")[0]+" — choose a new password");return}
  const p1=$("#fpPass").value,p2=$("#fpPass2").value;
  let ok=validate("fpPass",p1.length>=8)&validate("fpPass2",p1===p2);if(!ok)return;
  const list=users();const u=list.find(x=>x.email===found.email);
  u.salt=Math.random().toString(36).slice(2,8);u.passHash=hash(u.salt+p1);store.set("users",list);
  toast("Password updated ✓ Sign in with your new password");setTimeout(()=>location.href="login.html",800)};
}

/* ---------- SUBSCRIBE ---------- */
function subscribePage(){
 const current=store.get("subscription",null);
 render(`<div class="wrap"><section class="section" style="text-align:center;max-width:760px;margin:0 auto">
 <span class="kicker">Reader-funded since 2016</span><h1>Support stories worth your morning</h1>
 <p class="deck">No paywall tricks, no advertising trackers. Readers fund InkTrail, and readers can cancel in two taps.</p></section>
 <div class="grid" style="align-items:stretch">${D.plans.map(p=>`<div class="plan ${p.popular?"pop":""}">
 ${p.popular?`<span class="kicker">Most popular</span>`:`<span class="kicker" style="color:var(--muted)">Plan</span>`}
 <h2>${p.name}</h2><div><span class="price">$${p.price}</span> <span class="meta">${p.per}</span></div>
 <ul>${p.features.map(f=>`<li>${f}</li>`).join("")}</ul>
 ${current&&current.plan===p.id?`<button class="btn ghost" disabled>Your current plan ✓</button>`
 :`<button class="btn ${p.popular?"":"ghost"}" data-plan="${p.id}">${p.price===0?"Start free":"Become a "+p.name}</button>`}
 </div>`).join("")}</div>
 <p class="meta" style="text-align:center;margin-top:22px">Students and readers in 40+ countries pay local pricing at checkout. Promo code <b>SUNDAY20</b> takes 20% off your first year.</p>
 ${newsletterBlock()}</div>`,"subscribe");
 $$("[data-plan]").forEach(b=>b.onclick=()=>checkoutModal(D.plans.find(p=>p.id===b.dataset.plan)));
}
function checkoutModal(plan){
 if(!requireLogin("subscribe"))return;
 if(plan.price===0){store.set("subscription",{plan:"reader",since:new Date().toISOString().slice(0,10)});
  toast("You're on the free Reader plan ✓");setTimeout(()=>location.reload(),700);return}
 let promo=0;
 modal(`<span class="kicker">Checkout</span><h3 style="margin:6px 0">InkTrail ${plan.name}</h3>
 <p class="meta">Billed monthly. Cancel anytime from your dashboard.</p>
 <div class="field"><label>Name on card</label><input id="coName" placeholder="e.g. Ayesha Rahman"><div class="err">Please enter the name on the card.</div></div>
 <div class="field"><label>Card number</label><input id="coCard" inputmode="numeric" placeholder="4242 4242 4242 4242" maxlength="19"><div class="err">Enter a 16-digit card number.</div></div>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
 <div class="field"><label>Expiry</label><input id="coExp" placeholder="MM/YY" maxlength="5"><div class="err">Use MM/YY.</div></div>
 <div class="field"><label>CVC</label><input id="coCvc" inputmode="numeric" placeholder="123" maxlength="4"><div class="err">3–4 digits.</div></div></div>
 <div class="field"><label>Promo code (optional)</label><input id="coPromo" placeholder="SUNDAY20"></div>
 <div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:14px;margin-bottom:16px">
 <span>Due today</span><b id="coTotal">$${plan.price.toFixed(2)}</b></div>
 <button class="btn" id="coPay" style="width:100%">Subscribe — $${plan.price.toFixed(2)}/month</button>
 <p class="meta" style="text-align:center;margin-top:12px">🔒 Payments are encrypted. We never store your card number.</p>`);
 $("#coCard").oninput=e=>{e.target.value=e.target.value.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim()};
 $("#coExp").oninput=e=>{let v=e.target.value.replace(/\D/g,"").slice(0,4);e.target.value=v.length>2?v.slice(0,2)+"/"+v.slice(2):v};
 $("#coPromo").oninput=e=>{promo=e.target.value.trim().toUpperCase()==="SUNDAY20"?.2:0;
  const total=plan.price*(1-promo);$("#coTotal").textContent="$"+total.toFixed(2);
  $("#coPay").textContent=`Subscribe — $${total.toFixed(2)}/month`+(promo?" (20% off applied ✓)":"")};
 $("#coPay").onclick=()=>{
  let ok=validate("coName",$("#coName").value.trim().length>=2)
   &validate("coCard",$("#coCard").value.replace(/\s/g,"").length===16)
   &validate("coExp",/^\d{2}\/\d{2}$/.test($("#coExp").value))
   &validate("coCvc",/^\d{3,4}$/.test($("#coCvc").value));
  if(!ok){toast("Please check the highlighted fields");return}
  const btn=$("#coPay");btn.disabled=true;btn.textContent="Processing…";
  setTimeout(()=>{store.set("subscription",{plan:plan.id,since:new Date().toISOString().slice(0,10),promo:promo?"SUNDAY20":null});
   const notifs=notifications();notifs.unshift({id:"n"+Date.now(),text:`Welcome to InkTrail ${plan.name} — unlimited reading is unlocked`,time:"Just now",read:false,link:"articles.html"});
   store.set("notifications",notifs);closeModal();
   modal(`<div style="text-align:center"><div style="font-size:3rem">🗞️</div><h3>You're a ${plan.name} now</h3>
   <p class="meta">Unlimited stories, the reading club and member essays are unlocked. Your first member newsletter arrives Sunday.</p>
   <a class="btn" href="articles.html">Start reading</a></div>`)},1100)};
}

/* ---------- WRITE ---------- */
function writePage(){
 const u=currentUser();const draft=store.get("draft",{title:"",deck:"",cat:"culture",body:""});
 render(`<div class="wrap"><div class="formcard wide"><span class="kicker">Contribute</span><h2>Write for InkTrail</h2>
 <p class="meta">About a third of our stories come from first-time contributors. Drafts save automatically on this device; editors reply to every submission within ten working days.</p>
 ${u?"":`<div class="card" style="padding:18px;margin-bottom:20px"><b>You'll need a free account to publish.</b>
 <span class="meta"> You can draft now and sign in when you're ready.</span>
 <div style="margin-top:12px;display:flex;gap:10px"><a class="btn small" href="signup.html">Create free account</a><a class="btn ghost small" href="login.html">Sign in</a></div></div>`}
 <form id="writeForm" novalidate>
 <div class="field"><label for="wTitle">Headline</label><input id="wTitle" placeholder="A headline that earns the click honestly" value="${esc(draft.title)}"><div class="err">Give your story a headline (at least 8 characters).</div></div>
 <div class="field"><label for="wDeck">Standfirst / summary</label><input id="wDeck" placeholder="One sentence that tells readers why this matters" value="${esc(draft.deck)}"><div class="err">Add a one-sentence summary (at least 20 characters).</div></div>
 <div class="field"><label for="wCat">Topic</label><select id="wCat">${D.topics.map(t=>`<option value="${t.id}" ${draft.cat===t.id?"selected":""}>${t.name}</option>`).join("")}</select></div>
 <div class="field"><label for="wBody">Your story</label><textarea id="wBody" rows="12" placeholder="Start with the scene, not the summary. Separate paragraphs with a blank line.">${esc(draft.body)}</textarea>
 <div class="err">Your story needs at least 300 characters — give it room to breathe.</div></div>
 <p class="meta" id="wordCount"></p>
 <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">
 <button class="btn" type="submit">Submit to editors & publish</button>
 <button class="btn ghost" type="button" id="saveDraft">Save draft</button>
 <button class="btn ghost" type="button" id="clearDraft">Clear</button></div>
 </form></div></div>`,"");
 const count=()=>{const w=$("#wBody").value.trim().split(/\s+/).filter(Boolean).length;
  $("#wordCount").textContent=w+" words · about "+Math.max(1,Math.round(w/200))+" min read · draft autosaves as you type"};
 const autosave=()=>store.set("draft",{title:$("#wTitle").value,deck:$("#wDeck").value,cat:$("#wCat").value,body:$("#wBody").value});
 ["wTitle","wDeck","wBody"].forEach(id=>$("#"+id).oninput=()=>{autosave();count()});$("#wCat").onchange=autosave;count();
 $("#saveDraft").onclick=()=>{autosave();toast("Draft saved on this device ✓")};
 $("#clearDraft").onclick=()=>{store.set("draft",{title:"",deck:"",cat:"culture",body:""});location.reload()};
 $("#writeForm").onsubmit=e=>{e.preventDefault();
  let ok=validate("wTitle",$("#wTitle").value.trim().length>=8)&validate("wDeck",$("#wDeck").value.trim().length>=20)&validate("wBody",$("#wBody").value.trim().length>=300);
  if(!ok){toast("A few fields need attention");return}
  if(!requireLogin("publish your story"))return;
  const words=$("#wBody").value.trim().split(/\s+/).length;
  const art={id:"mine"+Date.now(),title:$("#wTitle").value.trim(),deck:$("#wDeck").value.trim(),cat:$("#wCat").value,
   author:currentUser().id,date:new Date().toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}),
   read:Math.max(1,Math.round(words/200)),img:topicById($("#wCat").value).img,tags:["contributor"],views:1,claps:0,
   pull:$("#wDeck").value.trim(),lede:"",points:[],body:$("#wBody").value.trim()};
  const mine=store.get("myArticles",[]);mine.unshift(art);store.set("myArticles",mine);
  store.set("draft",{title:"",deck:"",cat:"culture",body:""});
  toast("Published ✓ Your story is live on InkTrail");
  setTimeout(()=>location.href="article.html?id="+art.id,800)};
}

/* ---------- DASHBOARD ---------- */
function dashboardPage(){
 const u=currentUser();
 if(!u){render(`<div class="wrap"><div class="empty" style="padding:90px 20px"><h1>Your dashboard</h1>
 <p class="deck">Sign in to see your reading list, history, follows and subscription.</p>
 <div style="display:flex;gap:10px;justify-content:center;margin-top:20px"><a class="btn" href="login.html">Sign in</a><a class="btn ghost" href="signup.html">Create free account</a></div></div></div>`,"");return}
 const tab=params.get("tab")||"overview";
 const sub=store.get("subscription",{plan:"reader"});const plan=D.plans.find(p=>p.id===sub.plan)||D.plans[0];
 const saved=bookmarks().map(articleById).filter(Boolean);
 const hist=store.get("history",[]).map(articleById).filter(Boolean);
 const mine=store.get("myArticles",[]);
 const followT=store.get("followTopics",[]),followA=store.get("followAuthors",[]);
 const notifs=notifications();const readMonth=store.get("readMonth",[]);
 const tabs=[["overview","Overview"],["reading","Reading list"],["history","History"],["stories","My stories"],["follows","Following"],["notifications","Notifications"],["settings","Settings"]];
 let content="";
 if(tab==="overview"){
  const forYou=allArticles().filter(a=>followT.includes(a.cat)||followA.includes(a.author)).slice(0,4);
  content=`<h2>Good reading, ${esc(u.name.split(" ")[0])}</h2>
  <div class="statgrid">
  <div class="stat"><b>${saved.length}</b><span class="meta">Saved stories</span></div>
  <div class="stat"><b>${hist.length}</b><span class="meta">Stories read</span></div>
  <div class="stat"><b>${followT.length+followA.length}</b><span class="meta">Following</span></div>
  <div class="stat"><b>${plan.name}</b><span class="meta">${plan.price?"$"+plan.price+"/month":"Free plan"}</span></div></div>
  ${plan.id==="reader"?`<div class="card" style="padding:22px;margin-bottom:24px"><b>${Math.min(readMonth.length,5)} of 5 free stories read this month</b>
   <div style="background:var(--line);height:10px;border-radius:99px;margin:12px 0"><div style="background:var(--accent);height:10px;border-radius:99px;width:${Math.min(100,readMonth.length/5*100)}%"></div></div>
   <a class="btn small" href="subscribe.html">Go unlimited — $6/month</a></div>`:""}
  <div class="section-head"><h2>Picked for you</h2></div>
  ${forYou.length?`<div class="grid2">${forYou.map(card).join("")}</div>`
   :`<div class="empty"><h3>Follow topics and writers to personalise this</h3><p>Your front page will learn what you love.</p>
     <a class="btn small" href="topics.html">Explore topics</a> <a class="btn ghost small" href="authors.html">Meet writers</a></div>`}`;
 }else if(tab==="reading"){
  content=`<h2>Reading list (${saved.length})</h2>`+(saved.length?saved.map(a=>`<div class="listrow"><img src="${a.img}" alt="">
   <div style="flex:1"><span class="kicker">${topicById(a.cat)?topicById(a.cat).name:"Story"}</span>
   <h4><a href="article.html?id=${a.id}">${esc(a.title)}</a></h4><span class="meta">${esc(authorById(a.author).name)} · ${a.read} min read</span></div>
   <button class="iconbtn" data-remove-save="${a.id}">Remove</button></div>`).join("")
   :`<div class="empty"><h3>Nothing saved yet</h3><p>Tap ☆ on any story to keep it here for later.</p><a class="btn small" href="articles.html">Browse stories</a></div>`);
 }else if(tab==="history"){
  content=`<h2>Reading history</h2>`+(hist.length?hist.map(a=>`<div class="listrow"><img src="${a.img}" alt="">
   <div><span class="kicker">${topicById(a.cat)?topicById(a.cat).name:"Story"}</span>
   <h4><a href="article.html?id=${a.id}">${esc(a.title)}</a></h4><span class="meta">${esc(authorById(a.author).name)} · ${a.read} min read</span></div></div>`).join("")
   +`<button class="btn ghost small" id="clearHistory" style="margin-top:18px">Clear history</button>`
   :`<div class="empty"><h3>No stories read yet</h3><a class="btn small" href="index.html">Today's front page</a></div>`);
 }else if(tab==="stories"){
  content=`<h2>My stories (${mine.length})</h2>`+(mine.length?mine.map(a=>`<div class="listrow"><img src="${a.img}" alt="">
   <div style="flex:1"><h4><a href="article.html?id=${a.id}">${esc(a.title)}</a></h4>
   <span class="meta">${a.date} · ${a.read} min · 👏 ${fmt(clapCount(a))}</span></div>
   <button class="iconbtn" data-delete-story="${a.id}">Delete</button></div>`).join("")
   :`<div class="empty"><h3>You haven't published yet</h3><p>Every InkTrail writer started with one story.</p><a class="btn small" href="write.html">Write your first story</a></div>`);
 }else if(tab==="follows"){
  content=`<h2>Following</h2><h3>Topics</h3>`+(followT.length?followT.map(id=>`<div class="listrow"><div style="flex:1">
   <h4><a href="articles.html?cat=${id}">${topicById(id).name}</a></h4><span class="meta">${topicById(id).desc}</span></div>
   <button class="iconbtn" data-unfollow-topic="${id}">Unfollow</button></div>`).join(""):`<p class="meta">No topics followed yet. <a href="topics.html" style="color:var(--accent);font-weight:700">Explore topics</a></p>`)
   +`<h3 style="margin-top:28px">Writers</h3>`+(followA.length?followA.map(id=>{const au=authorById(id);return `<div class="listrow">
   <img src="${au.avatar}" alt="" style="width:52px;height:52px;border-radius:50%"><div style="flex:1">
   <h4><a href="author.html?id=${id}">${esc(au.name)}</a></h4><span class="meta">${esc(au.role)}</span></div>
   <button class="iconbtn" data-unfollow-author="${id}">Unfollow</button></div>`}).join(""):`<p class="meta">No writers followed yet. <a href="authors.html" style="color:var(--accent);font-weight:700">Meet the writers</a></p>`);
 }else if(tab==="notifications"){
  content=`<h2>Notifications</h2>`+notifs.map(n=>`<div class="notif ${n.read?"":"unread"}">
   <a href="${n.link}">${esc(n.text)}</a><div class="meta">${n.time}</div></div>`).join("")
   +`<button class="btn ghost small" id="markRead" style="margin-top:18px">Mark all as read</button>`;
 }else if(tab==="settings"){
  content=`<h2>Settings</h2><form id="settingsForm" novalidate style="max-width:520px">
   <div class="field"><label>Display name</label><input id="setName" value="${esc(u.name)}"><div class="err">Name needs at least 2 characters.</div></div>
   <div class="field"><label>Email</label><input value="${esc(u.email)}" disabled></div>
   <div class="field"><label>Location</label><input id="setLoc" value="${esc(u.location||"")}" placeholder="City, Country"></div>
   <div class="field"><label>Bio</label><textarea id="setBio" rows="3" placeholder="A line about you, shown on your stories">${esc(u.bio||"")}</textarea></div>
   <div class="field"><label>Theme</label><select id="setTheme"><option value="light">Morning (light)</option><option value="dark">Evening (dark)</option></select></div>
   <button class="btn small" type="submit">Save settings</button></form>
   <div class="card" style="padding:22px;margin-top:30px;max-width:520px"><h3 style="margin-top:0">Subscription</h3>
   <p class="meta">Current plan: <b>${plan.name}</b>${plan.price?` — $${plan.price}/month`:" (free)"}${sub.since?` since ${sub.since}`:""}</p>
   ${plan.id!=="reader"?`<button class="btn ghost small" id="cancelSub">Cancel subscription</button>`:`<a class="btn small" href="subscribe.html">Upgrade to Member</a>`}</div>`;
 }
 render(`<div class="wrap"><div class="dash-grid">
 <aside class="side"><div style="padding:6px 14px 16px"><b style="font-size:1.1rem">${esc(u.name)}</b>
 <div class="meta">${esc(u.email)}<br>Reader since ${esc(u.joined||"2026")} · ${plan.name}</div></div>
 ${tabs.map(t=>`<a href="dashboard.html?tab=${t[0]}" class="${tab===t[0]?"on":""}">${t[1]}${t[0]==="notifications"&&notifs.some(n=>!n.read)?` (${notifs.filter(n=>!n.read).length})`:""}</a>`).join("")}
 <a href="write.html">✎ Write a story</a></aside>
 <main>${content}</main></div></div>`,"");
 $$("[data-remove-save]").forEach(b=>b.onclick=()=>{store.set("bookmarks",bookmarks().filter(x=>x!==b.dataset.removeSave));toast("Removed from reading list");location.reload()});
 const ch=$("#clearHistory");if(ch)ch.onclick=()=>{store.set("history",[]);toast("History cleared");location.reload()};
 $$("[data-delete-story]").forEach(b=>b.onclick=()=>{if(confirm("Delete this story permanently?")){
  store.set("myArticles",store.get("myArticles",[]).filter(x=>x.id!==b.dataset.deleteStory));toast("Story deleted");location.reload()}});
 $$("[data-unfollow-topic]").forEach(b=>b.onclick=()=>{store.set("followTopics",followT.filter(x=>x!==b.dataset.unfollowTopic));toast("Unfollowed");location.reload()});
 $$("[data-unfollow-author]").forEach(b=>b.onclick=()=>{store.set("followAuthors",followA.filter(x=>x!==b.dataset.unfollowAuthor));toast("Unfollowed");location.reload()});
 const mr=$("#markRead");if(mr)mr.onclick=()=>{store.set("notifications",notifs.map(n=>({...n,read:true})));toast("All caught up ✓");location.reload()};
 const sf=$("#settingsForm");
 if(sf){$("#setTheme").value=store.get("theme","light");
  sf.onsubmit=e=>{e.preventDefault();if(!validate("setName",$("#setName").value.trim().length>=2))return;
   const list=users();const me=list.find(x=>x.email===u.email);
   me.name=$("#setName").value.trim();me.location=$("#setLoc").value.trim();me.bio=$("#setBio").value.trim();
   store.set("users",list);store.set("theme",$("#setTheme").value);
   document.documentElement.dataset.theme=$("#setTheme").value==="dark"?"dark":"";
   toast("Settings saved ✓");setTimeout(()=>location.reload(),600)}}
 const cs=$("#cancelSub");if(cs)cs.onclick=()=>{if(confirm("Cancel your subscription? You'll keep access until the end of this billing period.")){
  store.set("subscription",{plan:"reader",since:sub.since});toast("Subscription cancelled — you're on the free Reader plan");setTimeout(()=>location.reload(),700)}};
}

/* ---------- STATIC PAGES ---------- */
function aboutPage(){
 render(`<div class="wrap"><section class="section" style="max-width:820px;margin:0 auto">
 <span class="kicker">About InkTrail</span><h1>A magazine for people who still read</h1>
 <img src="images/hero-library.jpg" alt="The InkTrail reading room" style="border-radius:14px;width:100%;aspect-ratio:16/9;object-fit:cover;margin:20px 0">
 <div class="article-body"><p>InkTrail began in 2016 as a Sunday email between six friends who missed long articles. A decade later we are 412,000 readers, 38 staff writers and one stubborn belief: attention is not scarce — trust is. We earn it the slow way, story by story.</p>
 <p>We are reader-funded. No advertising trackers, no sponsored stories dressed as journalism, no outrage engineered for clicks. Members pay for unlimited reading; everyone gets five stories a month and the Sunday newsletter free, forever.</p>
 <h3>How we work</h3><p>Every story is reported or argued by a named writer, edited by a human, and corrected in public when we get something wrong. About a third of what we publish comes from first-time contributors — the door is genuinely open.</p></div>
 <div class="statgrid">
 <div class="stat"><b>412k</b><span class="meta">Subscribers</span></div>
 <div class="stat"><b>38</b><span class="meta">Staff writers</span></div>
 <div class="stat"><b>6,400+</b><span class="meta">Stories published</span></div>
 <div class="stat"><b>2016</b><span class="meta">Founded</span></div></div>
 <h2>The editors</h2><div class="grid">${D.authors.slice(0,3).map(authorCard).join("")}</div>
 </section>${newsletterBlock()}</div>`,"");
 bindFollowAuthors();
}
function contactPage(){
 render(`<div class="wrap"><div class="grid2" style="padding:44px 0;align-items:start">
 <div><span class="kicker">Contact</span><h1>Write to the editors</h1>
 <p class="deck">Corrections, story tips, membership questions — a human reads everything, usually within two working days.</p>
 <img src="images/writing-desk.jpg" alt="Writing at a desk" style="border-radius:14px;width:100%;aspect-ratio:16/10;object-fit:cover;margin-top:18px">
 <p class="meta" style="margin-top:18px">InkTrail Magazine<br>14 Reading Room Lane, Dhaka<br>editors@inktrail.example · +880 1700 000000</p></div>
 <div class="formcard" style="margin:0"><form id="contactForm" novalidate>
 ${fieldHtml("ctName","Your name","text","e.g. Ayesha Rahman","Please enter your name.")}
 ${fieldHtml("ctEmail","Email address","email","you@example.com","Please enter a valid email address.")}
 <div class="field"><label for="ctTopic">Topic</label><select id="ctTopic">
 <option>Story tip</option><option>Correction</option><option>Membership & billing</option><option>Writing for InkTrail</option><option>Press</option><option>Something else</option></select></div>
 <div class="field"><label for="ctMsg">Message</label><textarea id="ctMsg" rows="6" placeholder="Tell us what's on your mind…"></textarea>
 <div class="err">Please write at least 20 characters.</div></div>
 <button class="btn" type="submit" style="width:100%">Send to the editors</button></form></div>
 </div></div>`,"");
 $("#contactForm").onsubmit=e=>{e.preventDefault();
  let ok=validate("ctName",$("#ctName").value.trim().length>=2)&validate("ctEmail",emailOk($("#ctEmail").value.trim()))&validate("ctMsg",$("#ctMsg").value.trim().length>=20);
  if(!ok)return;
  const msgs=store.get("contactMsgs",[]);msgs.push({name:$("#ctName").value.trim(),topic:$("#ctTopic").value,at:Date.now()});store.set("contactMsgs",msgs);
  e.target.innerHTML=`<div style="text-align:center;padding:30px 0"><div style="font-size:3rem">✉️</div><h3>Message received</h3>
  <p class="meta">Thank you, ${esc($("#ctName")?$("#ctName").value.split(" ")[0]:"reader")}. An editor will reply within two working days.</p>
  <a class="btn small" href="index.html">Back to the front page</a></div>`;
  toast("Message sent to the editors ✓")};
}
function faqPage(){
 let q="";
 render(`<div class="wrap"><section class="section" style="max-width:820px;margin:0 auto">
 <span class="kicker">Help</span><h1>Frequently asked questions</h1>
 <div class="toolbar"><input id="faqQ" type="search" placeholder="Search questions…"></div>
 <div id="faqList"></div>
 <div class="card" style="padding:26px;margin-top:34px;text-align:center"><h3 style="margin-top:0">Still stuck?</h3>
 <p class="meta">Our reader support team replies within two working days.</p><a class="btn small" href="contact.html">Contact the editors</a></div>
 </section></div>`,"");
 function draw(){const list=D.faqs.filter(f=>!q||(f.q+" "+f.a).toLowerCase().includes(q));
  $("#faqList").innerHTML=list.length?list.map(f=>`<div class="faq-item"><button>${esc(f.q)}<span>+</span></button><div class="ans">${esc(f.a)}</div></div>`).join("")
  :`<div class="empty"><h3>No matching questions</h3><p>Try different words, or contact us directly.</p></div>`;
  $$(".faq-item button").forEach(b=>b.onclick=()=>{const item=b.parentElement;const open=item.classList.contains("open");
   $$(".faq-item").forEach(x=>{x.classList.remove("open");x.querySelector("span").textContent="+"});
   if(!open){item.classList.add("open");b.querySelector("span").textContent="−"}})}
 $("#faqQ").oninput=e=>{q=e.target.value.toLowerCase();draw()};draw();
}

const routes={home:homePage,articles:articlesPage,article:articlePage,topics:topicsPage,authors:authorsPage,
author:authorPage,search:searchPage,login:loginPage,signup:signupPage,forgot:forgotPage,
subscribe:subscribePage,write:writePage,dashboard:dashboardPage,about:aboutPage,contact:contactPage,faq:faqPage};
(routes[page]||homePage)();
})();
