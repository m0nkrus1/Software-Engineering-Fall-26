(function(){
var L=["kk","ru","en"];
function get(){
  try{var s=localStorage.getItem("lang");if(L.indexOf(s)>-1)return s}catch(e){}
  var q=new URLSearchParams(location.search).get("lang");if(L.indexOf(q)>-1)return q;
  var n=(navigator.language||"en").slice(0,2);return L.indexOf(n)>-1?n:"en";
}
function esc(s){var d=document.createElement("div");d.textContent=s;return d.innerHTML}
function pad(i){return(i+1<10?"0":"")+(i+1)}
function splitItem(t){
  var idx=t.indexOf(":");
  if(idx>0&&idx<100){
    return{title:t.slice(0,idx).trim(),body:t.slice(idx+1).trim()};
  }
  return{title:"",body:t};
}
function renderCards(arr){
  return arr.map(function(t,i){
    return '<li class="info-card"><span class="info-card-index">'+pad(i)+'</span><p class="info-card-body">'+esc(t)+'</p></li>';
  }).join("");
}
function renderShowcase(arr){
  return arr.map(function(t,i){
    var p=splitItem(t);
    var title=p.title?esc(p.title):("Project "+pad(i));
    return '<li class="showcase-item"><span class="showcase-num">'+pad(i)+'</span><h3 class="showcase-title">'+title+'</h3><p class="showcase-desc">'+esc(p.body)+'</p></li>';
  }).join("");
}
function set(l){
  var c=CONTENT[l];
  document.documentElement.lang=l;
  document.title=c.title;
  document.querySelector('meta[name="description"]').content=c.desc;
  document.querySelectorAll("[data-i]").forEach(function(e){e.textContent=c[e.dataset.i]});

  document.getElementById("verdicts").innerHTML=c.verdicts.map(function(r){
    return '<li class="highlight-card"><span class="highlight-title">'+esc(r[0])+'</span><span class="highlight-badge">'+esc(r[1])+'</span></li>';
  }).join("");

  document.getElementById("edu").innerHTML=c.edu.map(function(r){
    return '<div class="edu-card"><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>';
  }).join("");

  document.getElementById("subj").innerHTML=c.subj.map(function(r,i){
    return '<div class="info-card"><span class="info-card-index">'+pad(i)+'</span><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+'</dd></div>';
  }).join("");

  document.getElementById("links").innerHTML='<li><a href="mailto:'+CONTACT_EMAIL+'">'+CONTACT_EMAIL+'</a></li><li><a href="https://github.com/m0nkrus1" rel="noopener">GitHub</a></li>';
  document.getElementById("ach").innerHTML=renderCards(c.ach);
  document.getElementById("extra").innerHTML=renderCards(c.extra);
  document.getElementById("proj").innerHTML=renderShowcase(c.proj);

  document.querySelectorAll(".lang button").forEach(function(b){
    b.setAttribute("aria-pressed",b.dataset.lang===l);
  });
  var er=document.getElementById("err");
  er.textContent="";
  er.classList.remove("is-ok");
  try{localStorage.setItem("lang",l)}catch(e){}
}

document.querySelectorAll(".lang button").forEach(function(b){
  b.addEventListener("click",function(){set(b.dataset.lang)});
});

document.getElementById("form").addEventListener("submit",function(ev){
  ev.preventDefault();
  var c=CONTENT[document.documentElement.lang],n=this.name.value.trim(),m=this.msg.value.trim(),er=document.getElementById("err");
  er.classList.remove("is-ok");
  if(!n){er.textContent=c.err_name;return}
  if(!m){er.textContent=c.err_msg;return}
  er.classList.add("is-ok");
  er.textContent=c.ok;
  location.href="mailto:"+CONTACT_EMAIL+"?subject="+encodeURIComponent(n)+"&body="+encodeURIComponent(m);
});

var menuBtn=document.querySelector(".menu-toggle");
var nav=document.getElementById("site-nav");
function closeMenu(){
  nav.classList.remove("is-open");
  menuBtn.setAttribute("aria-expanded","false");
}
menuBtn.addEventListener("click",function(ev){
  ev.stopPropagation();
  var open=nav.classList.toggle("is-open");
  menuBtn.setAttribute("aria-expanded",String(open));
});
nav.querySelectorAll("a").forEach(function(a){
  a.addEventListener("click",closeMenu);
});
document.addEventListener("click",function(ev){
  if(nav.classList.contains("is-open")&&!nav.contains(ev.target)&&!menuBtn.contains(ev.target)){
    closeMenu();
  }
});
document.addEventListener("keydown",function(ev){
  if(ev.key==="Escape"&&nav.classList.contains("is-open")){
    closeMenu();
    menuBtn.focus();
  }
});

set(get());

(function initHeroCanvas(){
  var canvas=document.getElementById("hero-canvas");
  if(!canvas||!canvas.getContext)return;
  var ctx=canvas.getContext("2d");
  if(!ctx)return;
  var card=canvas.parentElement;
  var mq=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):null;
  var reduced=mq?mq.matches:false;

  // Build geodesic wireframe sphere (1-subdivision icosahedron)
  var t=(1+Math.sqrt(5))/2;
  var raw=[
    [-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],
    [0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],
    [t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]
  ];
  function norm(v){
    var l=Math.hypot(v[0],v[1],v[2])||1;
    return [v[0]/l,v[1]/l,v[2]/l];
  }
  var verts=raw.map(norm);
  var faces=[
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
  ];
  var midCache={};
  function mid(a,b){
    var key=a<b?(a+":"+b):(b+":"+a);
    if(midCache[key]!==undefined)return midCache[key];
    var va=verts[a],vb=verts[b];
    var idx=verts.length;
    verts.push(norm([(va[0]+vb[0])/2,(va[1]+vb[1])/2,(va[2]+vb[2])/2]));
    midCache[key]=idx;
    return idx;
  }
  var subFaces=[];
  faces.forEach(function(f){
    var a=mid(f[0],f[1]),b=mid(f[1],f[2]),c=mid(f[2],f[0]);
    subFaces.push([f[0],a,c],[f[1],b,a],[f[2],c,b],[a,b,c]);
  });
  var edgeSet={},edges=[];
  subFaces.forEach(function(f){
    for(var i=0;i<3;i++){
      var u=f[i],v=f[(i+1)%3];
      var key=u<v?(u+":"+v):(v+":"+u);
      if(!edgeSet[key]){edgeSet[key]=1;edges.push([u,v]);}
    }
  });

  // Subtle outer orbital ring
  var ringStart=verts.length,ringCount=36;
  for(var i=0;i<ringCount;i++){
    var ang=(i/ringCount)*Math.PI*2;
    verts.push([Math.cos(ang)*1.24,Math.sin(ang)*1.24*0.32,Math.sin(ang)*1.24*0.95]);
  }
  var ringEdges=[];
  for(var j=0;j<ringCount;j++){
    ringEdges.push([ringStart+j,ringStart+((j+1)%ringCount)]);
  }

  var w=0,h=0,dpr=1;
  function resize(){
    var rect=card.getBoundingClientRect();
    dpr=Math.min(window.devicePixelRatio||1,2);
    w=Math.max(1,Math.floor(rect.width));
    h=Math.max(1,Math.floor(rect.height));
    canvas.width=Math.floor(w*dpr);
    canvas.height=Math.floor(h*dpr);
  }
  resize();

  var rotY=0.4,rotX=0.28,targetX=0,targetY=0,curX=0,curY=0,raf=0;
  var proj=new Array(verts.length);

  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);

    var desktop=w>=760;
    var cx=desktop?w*0.77:w*0.62;
    var cy=desktop?h*0.50:h*0.48;
    var radius=desktop?Math.min(w*0.23,h*0.44):Math.min(w*0.38,h*0.34);

    // Subtle ambient glow behind the 3D object
    var grad=ctx.createRadialGradient(cx,cy,radius*0.1,cx,cy,radius*1.65);
    grad.addColorStop(0,"rgba(147, 197, 253, 0.14)");
    grad.addColorStop(0.55,"rgba(52, 211, 153, 0.04)");
    grad.addColorStop(1,"rgba(7, 7, 9, 0)");
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,w,h);

    var ax=rotX+curY*0.35;
    var ay=rotY+curX*0.45;
    var cosX=Math.cos(ax),sinX=Math.sin(ax);
    var cosY=Math.cos(ay),sinY=Math.sin(ay);
    var fov=3.4;

    for(var i=0;i<verts.length;i++){
      var v=verts[i];
      var x1=v[0]*cosY-v[2]*sinY;
      var z1=v[0]*sinY+v[2]*cosY;
      var y2=v[1]*cosX-z1*sinX;
      var z2=v[1]*sinX+z1*cosX;
      var scale=fov/(fov-z2);
      proj[i]=[cx+x1*radius*scale,cy+y2*radius*scale,z2];
    }

    ctx.lineWidth=1;
    for(var e=0;e<edges.length;e++){
      var a=proj[edges[e][0]],b=proj[edges[e][1]];
      var zAvg=(a[2]+b[2])*0.5;
      var alpha=0.07+Math.max(0,(zAvg+1)*0.5)*0.32;
      ctx.strokeStyle=zAvg>0.15?"rgba(147, 197, 253, "+alpha.toFixed(3)+")":"rgba(245, 245, 247, "+alpha.toFixed(3)+")";
      ctx.beginPath();
      ctx.moveTo(a[0],a[1]);
      ctx.lineTo(b[0],b[1]);
      ctx.stroke();
    }

    ctx.lineWidth=1;
    for(var r=0;r<ringEdges.length;r++){
      var ra=proj[ringEdges[r][0]],rb=proj[ringEdges[r][1]];
      var rz=(ra[2]+rb[2])*0.5;
      var rAlpha=0.05+Math.max(0,(rz+1.2)*0.4)*0.20;
      ctx.strokeStyle="rgba(52, 211, 153, "+rAlpha.toFixed(3)+")";
      ctx.beginPath();
      ctx.moveTo(ra[0],ra[1]);
      ctx.lineTo(rb[0],rb[1]);
      ctx.stroke();
    }

    for(var k=0;k<ringStart;k++){
      var p=proj[k];
      if(p[2]>0.2){
        var dotAlpha=Math.min(0.75,(p[2]-0.1)*0.65);
        ctx.fillStyle="rgba(245, 245, 247, "+dotAlpha.toFixed(3)+")";
        ctx.beginPath();
        ctx.arc(p[0],p[1],1.4,0,Math.PI*2);
        ctx.fill();
      }
    }
  }

  function tick(){
    rotY+=0.0032;
    rotX+=0.0011;
    curX+=(targetX-curX)*0.06;
    curY+=(targetY-curY)*0.06;
    draw();
    if(!reduced&&!document.hidden){
      raf=requestAnimationFrame(tick);
    }else{
      raf=0;
    }
  }

  function start(){
    if(reduced||document.hidden){
      draw();
      return;
    }
    if(!raf)raf=requestAnimationFrame(tick);
  }

  function stop(){
    if(raf){cancelAnimationFrame(raf);raf=0;}
  }

  card.addEventListener("pointermove",function(ev){
    if(reduced||ev.pointerType==="touch")return;
    var rect=card.getBoundingClientRect();
    targetX=((ev.clientX-rect.left)/rect.width-0.5)*2;
    targetY=((ev.clientY-rect.top)/rect.height-0.5)*2;
  });
  card.addEventListener("pointerleave",function(){
    targetX=0;targetY=0;
  });

  if(window.ResizeObserver){
    new ResizeObserver(function(){resize();draw();}).observe(card);
  }else{
    window.addEventListener("resize",function(){resize();draw();});
  }

  document.addEventListener("visibilitychange",function(){
    if(document.hidden)stop();
    else start();
  });

  if(mq&&mq.addEventListener){
    mq.addEventListener("change",function(ev){
      reduced=ev.matches;
      if(reduced){stop();draw();}
      else start();
    });
  }

  start();
})();
})();
