/* Ikonka na plochu + hraní bez internetu */
{const $=s=>document.querySelector(s),plocha=matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches||navigator.standalone;let vyzva=null;
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
document.body.classList.toggle('web',!plocha);addEventListener('beforeinstallprompt',e=>{e.preventDefault();vyzva=e});addEventListener('appinstalled',()=>document.body.classList.remove('web'));
$('#plocha').onclick=async()=>{if(vyzva){vyzva.prompt();vyzva=null;return}const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
$('#navod ol').innerHTML=(ios?['Otevři tuhle stránku v Safari.','Klepni na Sdílet (čtvereček se šipkou nahoru).','Vyber „Přidat na plochu“ (Add to Home Screen) a potvrď.']:['V Chromu klepni na tři tečky vpravo nahoře.','Vyber „Přidat na plochu“ nebo „Nainstalovat aplikaci“.']).concat('Hru pak spouštěj z ikonky. Funguje i bez internetu.').map(t=>'<li>'+t+'</li>').join('');$('#navod').hidden=false};$('#navod button').onclick=()=>$('#navod').hidden=true}
