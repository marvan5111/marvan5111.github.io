/* ---- Settings ----
   CONTACT_ENDPOINT: paste your Formspree form URL here (https://formspree.io/f/xxxxxxxx) to send messages straight to your inbox.
   Left empty, the form opens the visitor's email app with the message filled in, so it still works. */
var CONTACT_ENDPOINT = "";
var CONTACT_EMAIL = "cmmarvanmahamood@gmail.com";

(function(){
  var d=document, root=d.documentElement;
  root.classList.remove('nojs');

  // theme toggle
  var tb=d.getElementById('theme');
  function dark(){var t=root.getAttribute('data-theme');return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches}
  function label(){if(tb)tb.textContent=dark()?'light':'dark'}
  try{var s=localStorage.getItem('theme');if(s)root.setAttribute('data-theme',s)}catch(e){}
  label();
  if(tb)tb.addEventListener('click',function(){
    var n=dark()?'light':'dark';root.setAttribute('data-theme',n);
    try{localStorage.setItem('theme',n)}catch(e){}label();
  });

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
