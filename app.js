/* ---- Settings ----
   CONTACT_ENDPOINT: paste your Formspree form URL here (https://formspree.io/f/xxxxxxxx) to send messages straight to your inbox.
   Left empty, the form opens the visitor's email app with the message filled in, so it still works. */
var CONTACT_ENDPOINT = "";
var CONTACT_EMAIL = "cmmarvanmahamood@gmail.com";

(function(){
  var d=document, root=d.documentElement;
  root.classList.remove('nojs');

  // theme toggle (dark by default)
  var tb=d.getElementById('theme');
  function dark(){return root.getAttribute('data-theme')!=='light'}
  function label(){if(tb)tb.textContent=dark()?'light':'dark'}
  try{var s=localStorage.getItem('theme');if(s)root.setAttribute('data-theme',s)}catch(e){}
  label();
  if(tb)tb.addEventListener('click',function(){
    var n=dark()?'light':'dark';root.setAttribute('data-theme',n);
    try{localStorage.setItem('theme',n)}catch(e){}label();
    if(window.__recolor)window.__recolor();
  });
  var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

  // scroll progress
  var pg=d.getElementById('progress');
  function prog(){if(!pg)return;var h=d.documentElement.scrollHeight-innerHeight;pg.style.transform='scaleX('+(h>0?Math.min(1,scrollY/h):0)+')'}
  prog();addEventListener('scroll',prog,{passive:true});addEventListener('resize',prog);

  // header border on scroll
  var top=d.querySelector('.top');
  function sc(){if(top)top.classList.toggle('scrolled',window.scrollY>8)}
  sc();addEventListener('scroll',sc,{passive:true});

  // project filters
  var btns=d.querySelectorAll('.filters button'),cards=d.querySelectorAll('.card');
  btns.forEach(function(b){b.addEventListener('click',function(){
    btns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
    var f=b.getAttribute('data-f');
    cards.forEach(function(c){c.hidden=!(f==='all'||c.getAttribute('data-t').split(' ').indexOf(f)>-1)});
  })});

  // report replay
  var r=d.getElementById('report'),rp=d.getElementById('replay');
  if(r&&rp)rp.addEventListener('click',function(){r.classList.remove('play');void r.offsetWidth;r.classList.add('play')});

  // reveal on scroll
  var rv=d.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});
    rv.forEach(function(el){io.observe(el)});
  }else rv.forEach(function(el){el.classList.add('in')});

  // active nav link
  var links=d.querySelectorAll('.nav li a[href^="#"]');
  if(links.length&&'IntersectionObserver' in window){
    var map={};links.forEach(function(a){map[a.getAttribute('href').slice(1)]=a});
    var so=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){links.forEach(function(a){a.removeAttribute('aria-current')});var a=map[e.target.id];if(a)a.setAttribute('aria-current','true')}
    })},{rootMargin:'-40% 0px -55% 0px'});
    Object.keys(map).forEach(function(id){var el=d.getElementById(id);if(el)so.observe(el)});
  }


  // count-up numbers
  d.querySelectorAll('[data-count]').forEach(function(el){
    var end=parseFloat(el.getAttribute('data-count')),dec=(el.getAttribute('data-count').split('.')[1]||'').length,suf=el.getAttribute('data-suffix')||'';
    el.textContent=(0).toFixed(dec)+suf;
    function run(){
      if(calm){el.textContent=end.toFixed(dec)+suf;return}
      var t0=performance.now(),dur=1300;
      (function f(t){var k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=(end*e).toFixed(dec)+suf;if(k<1)requestAnimationFrame(f)})(t0);
    }
    if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){if(es[0].isIntersecting){run();o.disconnect()}},{threshold:.5});o.observe(el)}else run();
  });

  // typed "currently building" line
  var ty=d.getElementById('typed');
  if(ty){
    var items=['an LLM inference engine in Rust','a distributed vector search engine','a payments ledger that survives retries','a classifier I stress-test until it breaks','GPU kernels in CUDA'];
    if(calm){ty.textContent=items[0]}else{
      var i=0,j=0,del=false;
      (function tick(){
        var w=items[i];
        if(!del){j++;ty.textContent=w.slice(0,j);if(j===w.length){del=true;return void setTimeout(tick,1700)}}
        else{j--;ty.textContent=w.slice(0,j);if(j===0){del=false;i=(i+1)%items.length}}
        setTimeout(tick,del?28:55);
      })();
    }
  }

  // card spotlight
  d.querySelectorAll('.card').forEach(function(c){
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')});
  });

  // live GitHub activity (silently skipped if the API is unreachable)
  function ago(iso){
    var s=(Date.now()-new Date(iso).getTime())/1000;
    if(s<3600)return Math.max(1,Math.round(s/60))+' min ago';
    if(s<86400)return Math.round(s/3600)+' h ago';
    if(s<86400*60)return Math.round(s/86400)+' days ago';
    return Math.round(s/86400/30)+' months ago';
  }
  d.querySelectorAll('[data-repo]').forEach(function(el){
    var repo=el.getAttribute('data-repo'),key='gh:'+repo,cached=null;
    try{cached=JSON.parse(sessionStorage.getItem(key))}catch(e){}
    function show(j){if(j&&j.pushed_at){el.textContent='updated '+ago(j.pushed_at)+(j.stargazers_count?' · '+j.stargazers_count+' \u2605':'');el.classList.add('on')}}
    if(cached){show(cached);return}
    fetch('https://api.github.com/repos/'+repo,{headers:{'Accept':'application/vnd.github+json'}})
      .then(function(r){return r.ok?r.json():null}).then(function(j){if(j){try{sessionStorage.setItem(key,JSON.stringify({pushed_at:j.pushed_at,stargazers_count:j.stargazers_count}))}catch(e){}show(j)}}).catch(function(){});
  });

  // nearest-neighbour field behind the hero
  var cv=d.getElementById('field');
  if(cv&&!calm){
    var ctx=cv.getContext('2d'),W=0,H=0,dpr=Math.min(2,devicePixelRatio||1),pts=[],mx=-999,my=-999,have=false,vis=true,col={a:'#8B7CFF',b:'#22D3EE',m:'#9AA8C7'};
    function recolor(){var cs=getComputedStyle(root);col.a=cs.getPropertyValue('--accent').trim();col.b=cs.getPropertyValue('--accent2').trim();col.m=cs.getPropertyValue('--muted').trim()}
    window.__recolor=recolor;recolor();
    function size(){var r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.max(26,Math.min(70,Math.round(W/16)));pts=[];
      for(var k=0;k<n;k++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25})}
    size();addEventListener('resize',size);
    var host=cv.parentElement.parentElement;
    addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;have=my>-40&&my<H+40});
    new IntersectionObserver(function(es){vis=es[0].isIntersecting}).observe(cv);
    function frame(t){
      requestAnimationFrame(frame);if(!vis||d.hidden)return;
      ctx.clearRect(0,0,W,H);
      var qx=mx,qy=my;
      if(!have){qx=W*(.5+.38*Math.sin(t/3200));qy=H*(.38+.2*Math.cos(t/2600))}
      var i,j,p,q;
      for(i=0;i<pts.length;i++){p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
      ctx.globalAlpha=.16;ctx.strokeStyle=col.m;ctx.lineWidth=1;ctx.beginPath();
      for(i=0;i<pts.length;i++)for(j=i+1;j<pts.length;j++){var dx=pts[i].x-pts[j].x,dy=pts[i].y-pts[j].y;if(dx*dx+dy*dy<110*110){ctx.moveTo(pts[i].x,pts[i].y);ctx.lineTo(pts[j].x,pts[j].y)}}
      ctx.stroke();
      ctx.globalAlpha=.7;ctx.fillStyle=col.m;
      for(i=0;i<pts.length;i++){ctx.beginPath();ctx.arc(pts[i].x,pts[i].y,1.6,0,6.283);ctx.fill()}
      var order=pts.map(function(p){var dx=p.x-qx,dy=p.y-qy;return{p:p,d:dx*dx+dy*dy}}).sort(function(a,b){return a.d-b.d}).slice(0,5);
      ctx.globalAlpha=.9;ctx.lineWidth=1.4;
      order.forEach(function(o,k){
        ctx.strokeStyle=k%2?col.b:col.a;ctx.beginPath();ctx.moveTo(qx,qy);ctx.lineTo(o.p.x,o.p.y);ctx.stroke();
        ctx.fillStyle=k%2?col.b:col.a;ctx.beginPath();ctx.arc(o.p.x,o.p.y,3.2,0,6.283);ctx.fill();
      });
      ctx.globalAlpha=1;ctx.strokeStyle=col.b;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(qx,qy,9+2*Math.sin(t/300),0,6.283);ctx.stroke();
      ctx.fillStyle=col.m;ctx.font='11px ui-monospace,Menlo,Consolas,monospace';ctx.fillText('query \u2192 5 nearest',qx+16,qy-12);
    }
    requestAnimationFrame(frame);
  }

  // contact form
  var f=d.getElementById('contact-form');
  if(f){
    var st=d.getElementById('form-status');
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(f.website&&f.website.value)return; // honeypot
      var name=f.name.value.trim(),email=f.email.value.trim(),msg=f.message.value.trim();
      if(!name||!email||!msg){st.textContent='Please fill in all three fields.';return}
      if(CONTACT_ENDPOINT){
        st.textContent='Sending...';
        fetch(CONTACT_ENDPOINT,{method:'POST',headers:{'Accept':'application/json','Content-Type':'application/json'},body:JSON.stringify({name:name,email:email,message:msg})})
          .then(function(res){if(res.ok){f.reset();st.textContent='Sent. Thank you, I will reply by email.'}else{throw 0}})
          .catch(function(){st.textContent='Could not send. Please email '+CONTACT_EMAIL+' directly.'});
      }else{
        var sub=encodeURIComponent('Portfolio message from '+name);
        var body=encodeURIComponent(msg+'\n\n'+name+' ('+email+')');
        st.textContent='Opening your email app...';
        location.href='mailto:'+CONTACT_EMAIL+'?subject='+sub+'&body='+body;
      }
    });
  }
})();
