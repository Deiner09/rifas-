(() => {
  const $ = (id) => document.getElementById(id);
  const format = (n) => '$' + new Intl.NumberFormat('es-CO').format(n);
  let quantity = 2, mode = 'random', chosen = [], pool = [];
  const uniqueNumbers = (count, exclude = []) => {
    const numbers = new Set(exclude);
    const picked = [];
    while(picked.length < count){
      const data = new Uint32Array(1);
      crypto.getRandomValues(data);
      const number = String(data[0] % 100000).padStart(5,'0');
      if (!numbers.has(number)){numbers.add(number);picked.push(number)}
    }
    return picked;
  };
  function status(text='', confirmed=false){
    $('demo-status').textContent=text || 'Simulación: no reserva boletas reales ni procesa pagos.';
    $('demo-status').classList.toggle('confirmed',confirmed);
  }
  function render(){
    $('quantity').textContent=quantity;
    $('total').textContent=format(quantity*30000);
    $('minus').disabled=quantity<=1;$('plus').disabled=quantity>=6;
    $('numbers').replaceChildren(...(mode==='random'?chosen:[]).map(n=>{
      const el=document.createElement('span');el.className='ticket';el.textContent=n;return el;
    }));
    $('manual-numbers').replaceChildren(...pool.map(n=>{
      const b=document.createElement('button');b.type='button';b.textContent=n;b.className='manual-ticket'+(chosen.includes(n)?' selected':'');
      b.setAttribute('aria-pressed',String(chosen.includes(n)));
      b.onclick=()=>{if(chosen.includes(n)){chosen=chosen.filter(v=>v!==n);}else if(chosen.length<quantity){chosen.push(n);}else{status('Ya seleccionaste la cantidad indicada. Retira un número para cambiarlo.');return;}status();render();};
      return b;
    }));
    $('confirm').disabled=chosen.length!==quantity;
  }
  function randomize(){const old=chosen;chosen=uniqueNumbers(quantity,old);status();render()}
  function setMode(next){
    if(mode===next)return;mode=next;chosen=[];
    $('random-tab').classList.toggle('selected',mode==='random');$('manual-tab').classList.toggle('selected',mode==='manual');
    $('random-tab').setAttribute('aria-selected',String(mode==='random'));$('manual-tab').setAttribute('aria-selected',String(mode==='manual'));
    $('random-panel').hidden=mode!=='random';$('manual-panel').hidden=mode!=='manual';
    if(mode==='random'){randomize();}else{pool=uniqueNumbers(9);status('Selecciona '+quantity+' número(s) de ejemplo.');render()}
  }
  $('random-tab').onclick=()=>setMode('random');$('manual-tab').onclick=()=>setMode('manual');
  function change(delta){quantity=Math.max(1,Math.min(6,quantity+delta));if(mode==='random'){randomize()}else{chosen=chosen.slice(0,quantity);status('Selecciona '+quantity+' número(s) de ejemplo.');render()}}
  $('minus').onclick=()=>change(-1);$('plus').onclick=()=>change(1);$('shuffle').onclick=randomize;
  $('more').onclick=()=>{pool=[...chosen,...uniqueNumbers(9-chosen.length,[...pool,...chosen])];status();render()};
  $('confirm').onclick=()=>{if(chosen.length!==quantity)return;status('Selección de demostración: '+chosen.join(', ')+'. No se realizó ningún cobro ni reserva real.',true)};
  randomize();
  const sections=[...document.querySelectorAll('main > section[data-title]')];let active=0,presenting=false;
  const controls=$('present-controls'), title=$('present-label');
  function renderNav(){const id=sections[active].id;document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+id));title.textContent=sections[active].dataset.title+' · '+(active+1)+'/'+sections.length;$('prev').disabled=active===0;$('next').disabled=active===sections.length-1}
  const io=new IntersectionObserver(entries=>{let best=entries.filter(x=>x.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(best){active=sections.indexOf(best.target);renderNav()}},{rootMargin:'-15% 0px -55% 0px',threshold:[0,.1,.5]});sections.forEach(s=>io.observe(s));
  function go(n){active=Math.max(0,Math.min(sections.length-1,n));renderNav();const section=sections[active];section.setAttribute('tabindex','-1');section.focus({preventScroll:true});section.scrollIntoView({behavior:presenting?'instant':'smooth',block:'start'})}
  function exit(){presenting=false;document.body.classList.remove('presenting');controls.hidden=true;if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{});$('present').focus()}
  $('present').onclick=()=>{presenting=true;document.body.classList.add('presenting');controls.hidden=false;renderNav();if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});go(active)};
  $('prev').onclick=()=>go(active-1);$('next').onclick=()=>go(active+1);$('exit').onclick=exit;
  document.addEventListener('keydown',e=>{if(!presenting||['BUTTON','INPUT','SELECT','TEXTAREA','A','SUMMARY'].includes(document.activeElement.tagName))return;if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();go(active+1)}else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(active-1)}else if(e.key==='Escape'){exit()}});
  document.addEventListener('fullscreenchange',()=>{if(presenting&&!document.fullscreenElement){presenting=false;document.body.classList.remove('presenting');controls.hidden=true}});
  renderNav();
})();
