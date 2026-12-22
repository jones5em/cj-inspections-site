/* Shared add-ons: mobile call/quote bar, text-us chat widget, booking calendar.
   The site is static (GitHub Pages), so messages leave the visitor's own phone as a
   pre-filled text to the business line; on a computer they fall back to email. */
(function(){
  var PHONE = '+17407169080', PHONE_PRETTY = '(740) 716-9080', EMAIL = 'contact@caudilljones.com';
  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isPhone = isIOS || /Android|Mobile/i.test(ua);
  var base = document.body.getAttribute('data-home') || '';      // '' on the home page, 'index.html' elsewhere

  function smsLink(body){ return 'sms:' + PHONE + (isIOS ? '&' : '?') + 'body=' + encodeURIComponent(body); }
  function mailLink(subject, body){ return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body); }
  function send(subject, body){ window.location.href = isPhone ? smsLink(body) : mailLink(subject, body); }
  window.CJ = { send: send, isPhone: isPhone, PHONE_PRETTY: PHONE_PRETTY };

  var ICON_PHONE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';

  // ---------- mobile sticky bar ----------
  var bar = document.createElement('div'); bar.className = 'mbar';
  bar.innerHTML = '<a class="call" href="tel:' + PHONE + '">' + ICON_PHONE + 'Call</a><a class="quote" href="' + base + '#book">Get a Quote</a>';
  document.body.appendChild(bar);
  setTimeout(function(){ bar.classList.add('show'); }, 600);

  // ---------- chat widget ----------
  var fab = document.createElement('button'); fab.className = 'chat-fab'; fab.type = 'button';
  fab.setAttribute('aria-label', 'Text us'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/></svg>';
  var chat = document.createElement('div'); chat.className = 'chat'; chat.setAttribute('role', 'dialog'); chat.setAttribute('aria-label', 'Text Caudill & Jones');
  chat.innerHTML =
    '<div class="chat-top"><img src="images/logo-mark.svg" alt=""><div><strong>Caudill &amp; Jones</strong><small>Usually replies within a few hours</small></div>' +
    '<button type="button" aria-label="Close chat"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<div class="chat-body"><div class="bubble">Hi! Have a roof, site or property you need looked at? Send us a message and it comes straight to our phone.</div></div>' +
    '<form novalidate><input name="name" autocomplete="name" placeholder="Your name" aria-label="Your name">' +
    '<textarea name="msg" required placeholder="What do you need inspected, and where?" aria-label="Message"></textarea>' +
    '<div class="row"><button class="btn btn-gold" type="submit">' + (isPhone ? 'Send as text' : 'Send by email') + '</button></div>' +
    '<p class="fine">' + (isPhone ? 'Opens your messages app with this note addressed to ' : 'On a phone this sends as a text. Or text us at ') + PHONE_PRETTY + '.</p></form>';
  document.body.appendChild(fab); document.body.appendChild(chat);
  function openChat(o){ chat.classList.toggle('open', o); fab.setAttribute('aria-expanded', o ? 'true' : 'false'); if(o){ setTimeout(function(){ chat.querySelector('textarea').focus(); }, 250); } }
  fab.addEventListener('click', function(){ openChat(!chat.classList.contains('open')); });
  chat.querySelector('.chat-top button').addEventListener('click', function(){ openChat(false); fab.focus(); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && chat.classList.contains('open')){ openChat(false); fab.focus(); } });
  chat.querySelector('form').addEventListener('submit', function(e){
    e.preventDefault();
    var f = e.target, msg = f.msg.value.trim(); if(!msg){ f.msg.focus(); return; }
    var name = f.name.value.trim();
    var body = (name ? name + ' here. ' : '') + msg + '\n(sent from caudilljones.com)';
    var b = document.createElement('div'); b.className = 'bubble me'; b.textContent = msg; chat.querySelector('.chat-body').appendChild(b);
    var r = document.createElement('div'); r.className = 'bubble'; r.textContent = isPhone ? 'Your messages app is opening. Hit send and we\u2019ll text you back.' : 'Your email app is opening. Hit send and we\u2019ll get right back to you.';
    chat.querySelector('.chat-body').appendChild(r);
    f.msg.value = '';
    send('Website message' + (name ? ' from ' + name : ''), body);
  });

  // ---------- booking calendar (home page only) ----------
  var cal = document.getElementById('cal'); if(!cal) return;
  var SLOTS = {   // Mon–Sat. Thermal surveys fly after sunset, so evenings are offered every day.
    weekday: [['8:00 AM','Daylight'],['10:30 AM','Daylight'],['1:00 PM','Daylight'],['3:30 PM','Daylight'],['After sunset','Thermal flights']],
    saturday: [['9:00 AM','Daylight'],['11:30 AM','Daylight'],['After sunset','Thermal flights']]
  };
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var today = new Date(); today.setHours(0,0,0,0);
  var first = new Date(today); first.setDate(first.getDate() + 2);                 // 48 h lead time
  var last = new Date(today); last.setDate(last.getDate() + 60);
  var view = new Date(today.getFullYear(), today.getMonth(), 1);
  var picked = null, slot = null;
  var grid = document.getElementById('cal-grid'), title = document.getElementById('cal-title');
  var prev = document.getElementById('cal-prev'), next = document.getElementById('cal-next');
  var slotsEl = document.getElementById('slots'), slotsTitle = document.getElementById('slots-title');
  var summary = document.getElementById('book-summary'), form = document.getElementById('book-form'), done = document.getElementById('book-done');
  function fmt(d){ return d.toLocaleDateString('en-US', {weekday:'long', month:'long', day:'numeric'}); }
  function open(d){ return d >= first && d <= last && d.getDay() !== 0; }
  function drawCal(){
    title.textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
    prev.disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
    next.disabled = new Date(view.getFullYear(), view.getMonth()+1, 1) > last;
    var html = ['S','M','T','W','T','F','S'].map(function(d){ return '<div class="dow" aria-hidden="true">'+d+'</div>'; }).join('');
    var start = view.getDay(), days = new Date(view.getFullYear(), view.getMonth()+1, 0).getDate();
    for(var i=0;i<start;i++) html += '<div></div>';
    for(var n=1;n<=days;n++){
      var d = new Date(view.getFullYear(), view.getMonth(), n), ok = open(d);
      var cls = (+d === +today ? 'today ' : '') + (picked && +d === +picked ? 'sel' : '');
      html += '<button type="button" class="'+cls+'" data-d="'+(+d)+'"'+(ok?'':' disabled')+' aria-label="'+fmt(d)+(ok?'':' (unavailable)')+'"'+(picked && +d===+picked?' aria-pressed="true"':'')+'>'+n+'</button>';
    }
    grid.innerHTML = html;
  }
  function drawSlots(){
    if(!picked){ slotsTitle.textContent = 'Pick a date to see times'; slotsEl.innerHTML = ''; return; }
    slotsTitle.textContent = 'Available on ' + fmt(picked);
    var list = picked.getDay() === 6 ? SLOTS.saturday : SLOTS.weekday;
    slotsEl.innerHTML = list.map(function(s){ var on = slot === s[0];
      return '<button type="button" class="'+(on?'sel':'')+'" data-s="'+s[0]+'"'+(on?' aria-pressed="true"':'')+'>'+s[0]+'<small>'+s[1]+'</small></button>'; }).join('');
  }
  function drawSummary(){
    summary.querySelector('span').textContent = picked && slot ? fmt(picked) + ' \u00b7 ' + slot : 'Choose a date and time on the calendar';
  }
  grid.addEventListener('click', function(e){ var b = e.target.closest('button[data-d]'); if(!b || b.disabled) return;
    picked = new Date(+b.getAttribute('data-d')); slot = null; drawCal(); drawSlots(); drawSummary(); });
  slotsEl.addEventListener('click', function(e){ var b = e.target.closest('button[data-s]'); if(!b) return;
    slot = b.getAttribute('data-s'); drawSlots(); drawSummary(); });
  prev.addEventListener('click', function(){ view = new Date(view.getFullYear(), view.getMonth()-1, 1); drawCal(); });
  next.addEventListener('click', function(){ view = new Date(view.getFullYear(), view.getMonth()+1, 1); drawCal(); });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(!picked || !slot){ summary.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:300}); return; }
    var f = form; if(!f.checkValidity()){ f.reportValidity(); return; }
    var body = 'Booking request\n' + fmt(picked) + ', ' + slot + '\nService: ' + f.service.value + '\nSite: ' + f.site.value +
      '\nName: ' + f.name.value + '\nPhone: ' + f.phone.value + (f.notes.value ? '\nNotes: ' + f.notes.value : '') + '\n(sent from caudilljones.com)';
    form.style.display = 'none'; done.classList.add('show');
    done.querySelector('[data-when]').textContent = fmt(picked) + ' at ' + slot;
    done.querySelector('[data-resend]').onclick = function(){ send('Booking request: ' + fmt(picked), body); };
    send('Booking request: ' + fmt(picked) + ', ' + slot, body);
  });
  done.querySelector('[data-again]').addEventListener('click', function(){ done.classList.remove('show'); form.style.display=''; });
  drawCal(); drawSlots(); drawSummary();
})();
