'use strict';
(function () {
  const $ = sel => document.querySelector(sel);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const eventTime = Date.parse("2027-02-21T09:30:00+01:00");
  const nextDay = Date.parse("2027-02-22T00:00:00+01:00");
  const digits = [...document.querySelectorAll('#clock span')];
  const labels = [...document.querySelectorAll('#clock small')];
  const inflections = [['dzień','dni','dni'],['godzina','godziny','godzin'],['minuta','minuty','minut'],['sekunda','sekundy','sekund']];
  function form(n) {
    return n === 1 ? 0 : (n%10 >= 2 && n%10 <= 4 && (n%100 < 12 || n%100 > 14)) ? 1 : 2;
  }
  function tick() {
    const now = Date.now();
    const s = Math.ceil((eventTime-now)/1000);
    if (s<=0) {
      $('#clock').remove();
      $('#calendar').remove();
      $('#clock-title').textContent = now<nextDay ? 'Dziś jest Chrzest Święty Felicji!' : 'Dziękujemy, że byliście z nami!';
      if (now<nextDay) setTimeout(()=>{$('#clock-title').textContent='Dziękujemy, że byliście z nami!'}, nextDay-now+50);
      return;
    }
    const parts = [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60];
    parts.forEach((v,i)=>{
      const str = String(v).padStart(2,'0');
      if(digits[i].textContent!==str) digits[i].textContent=str;
      labels[i].textContent = inflections[i][form(v)];
    });
    setTimeout(tick, 1010 - now%1000);
  }
  tick();
  function glints(selector,count) {
    const box=$(selector);
    for(let i=0;i<count;i++) {
      const star=document.createElement('i');
      const sign = i%2 ? 1:-1;
      const y=Math.random()*96+2;
      const inside=y>21 && y<80;
      const margin=selector==='.glints' && inside?(matchMedia('(orientation:portrait)').matches?42:25):16;
      const x=50 + sign*(margin+Math.random()*(49-margin));
      star.style.cssText='left:'+x+'%;top:'+y+'%;--n:'+(4+Math.random()*10)+'px;--delay:-'+Math.random()*6+'s;--t:'+(1.45+Math.random()*3.3)+'s';
      box.append(star);
    }
  }
  glints('.glints',22); glints('.stars',54);
  function petals() {
    if(reduce.matches) return;
    for(let i=0;i<27;i++) {
      const piece=document.createElement('i');
      piece.className='petal';
      piece.style.cssText='--x:'+Math.random()*100+'%;--dx:'+(Math.random()*270-135)+'px;--s:'+(10+Math.random()*15)+'px;--delay:'+Math.random()*.54+'s;--t:'+(1.64+Math.random()*1.7)+'s';
      piece.setAttribute('aria-hidden','true');
      document.body.append(piece);
      setTimeout(()=>piece.remove(),4400);
    }
  }
  function scrollToSection(link,destination) {
    link.addEventListener('click',ev=>{
      if(ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
      ev.preventDefault();
      if(destination.id==='zaproszenie') petals();
      destination.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'start'});
      if(destination.id==='zaproszenie') destination.focus({preventScroll:true});
      else $('#open').focus({preventScroll:true});
    });
  }
  scrollToSection($('#open'),$('main'));
  scrollToSection($('#return'),$('#okladka'));
  let noticeTimer;
  function notice(msg) {
    clearTimeout(noticeTimer);
    $('#notice').textContent=msg;
    noticeTimer=setTimeout(()=>$('#notice').textContent='',3200);
  }
  // An original, quiet music-box waltz, synthesized only on request.
  let ac, master, running=false, loop, index=0, start=0;
  const bass=[[50,57,62],[45,52,61],[47,54,62],[43,50,59],[50,57,66],[42,49,57],[43,50,59],[45,52,61],
              [47,54,62],[43,50,59],[50,57,62],[45,52,61],[43,50,59],[40,47,55],[45,52,61],[50,57,62]];
  const tune=[[69,0,74,0,76,78],[76,0,73,0,69,0],[71,0,74,78,81,0],[79,0,78,0,74,0],
              [76,78,81,0,78,74],[73,0,69,0,66,0],[67,71,74,0,76,0],[73,0,69,0,0,0],
              [74,0,78,0,81,83],[81,0,79,0,74,0],[78,0,76,74,69,0],[76,0,73,0,69,0],
              [71,74,79,0,78,0],[76,0,71,0,67,0],[69,0,76,0,73,0],[74,0,0,0,0,0]];
  function chime(midi,at,level) {
    const hz=440*Math.pow(2,(midi-69)/12);
    for(const [ratio,amp,duration] of [[1,1,2.7],[2.001,.23,1.35],[3.008,.055,.7]]) {
      const osc=ac.createOscillator(), vol=ac.createGain();
      osc.frequency.value=hz*ratio;
      vol.gain.setValueAtTime(.00001,at);
      vol.gain.exponentialRampToValueAtTime(amp*level,at+.025);
      vol.gain.exponentialRampToValueAtTime(.00001,at+duration);
      osc.connect(vol); vol.connect(master); osc.start(at); osc.stop(at+duration+.08);
    }
  }
  function schedule() {
    if(!running) return;
    if(start<ac.currentTime-.3) start=ac.currentTime+.06;
    while(start<ac.currentTime+.3) {
      const bar=Math.floor(index/6)%16, beat=index%6;
      if(beat%2===0) chime(bass[bar][beat/2],start,.062);
      if(tune[bar][beat]) chime(tune[bar][beat],start,.10);
      start+=.386;index=(index+1)%96;
    }
  }
  const music=$('#music');
  async function toggleMusic() {
    if(music.disabled) return;
    music.disabled=true;
    try {
      if(!ac) {
        const Audio=window.AudioContext||window.webkitAudioContext;
        ac=new Audio();
        master=ac.createGain();master.gain.value=.0001;master.connect(ac.destination);
      }
      if(!running) {
        await ac.resume();running=true;start=ac.currentTime+.03;
        master.gain.cancelScheduledValues(ac.currentTime);
        master.gain.setTargetAtTime(.62,ac.currentTime,.12);
        schedule();loop=setInterval(schedule,100);
      } else {
        running=false;clearInterval(loop);
        master.gain.setTargetAtTime(.00001,ac.currentTime,.045);
        await new Promise(resolve=>setTimeout(resolve,240));
        if(!running) await ac.suspend();
      }
      music.title=running?'Wyłącz muzykę':'Włącz muzykę';
      music.setAttribute('aria-label',music.title); music.setAttribute('aria-pressed',String(running));
    } catch {notice('Ta przeglądarka nie odtwarza melodii.');}
    finally{music.disabled=false;}
  }
  music.addEventListener('click', toggleMusic);
  document.addEventListener('visibilitychange',()=>{
    if(!ac || !running) return;
    if(document.hidden) ac.suspend().catch(()=>{});else ac.resume().catch(()=>{});
  });

  const candle=$('#candle');
  const wish=$('#wish'),msg=wish.textContent;
  candle.addEventListener('click',()=>{
    const lit=$('.votive').classList.toggle('lit');
    candle.setAttribute('aria-pressed',String(lit));
    $('.candle-label').textContent=lit?'Zgaś świecę':'Zapal świecę dla Felicji';
    wish.textContent=lit?'Felicjo, niech Bóg prowadzi Cię przez życie, a bliscy zawsze otaczają Cię miłością.':msg;
    if(lit && running) [74,78,81,86].forEach((n,i)=>chime(n,ac.currentTime+.04+i*.16,.057));
  });
  const title='Chrzest Święty Felicji';
  const text='Zapraszamy na Chrzest Święty Felicji w niedzielę 21 lutego 2027 r. o godz. 9:30 w kościele pw. św. Siostry Faustyny Kowalskiej w Naprawie (Naprawa 545). Po Mszy Świętej zapraszamy na przyjęcie w Karczmie „Pod Dębem” w Krzeczowie (Krzeczów 182).';
  const actualPage=document.querySelector('link[rel=canonical]').href;
  const linkable=location.protocol==='https:' || (location.protocol==='http:' && location.hostname!=='localhost' && location.hostname!=='127.0.0.1');
  const shareData=linkable?{title,text,url:actualPage}:{title,text};
  const full=text+(linkable?'\n\n'+actualPage:'');
  const panel=$('#share-panel'), area=$('#share-text');
  $('#share').addEventListener('click',async()=>{
    if(navigator.share && linkable) {
      try {await navigator.share(shareData);return}
      catch(e) {if(e.name==='AbortError')return}
    }
    $('#share-info').textContent=linkable?'Skopiuj treść z linkiem i prześlij ją bliskim.':'Skopiuj tekst do wiadomości lub pobierz kartkę. Żeby wysłać interaktywne zaproszenie, dołącz plik HTML.';
    area.value=full;$('#copy').textContent='Kopiuj';
    if(panel.showModal)panel.showModal();else window.prompt('Skopiuj zaproszenie',full);
  });
  $('#copy').addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(full);
      $('#copy').textContent='Skopiowano';
    } catch {
      area.focus();area.select();
      let done=false;
      try{done=document.execCommand('copy')}catch{}
      if(done)$('#copy').textContent='Skopiowano';
      else $('#share-info').textContent='Zaznaczony tekst możesz teraz skopiować ręcznie.';
    }
  });
  document.documentElement.classList.add('js');
})();
