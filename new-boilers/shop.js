
(function(){
  var D = window.BG_SHOP; if (!D) return;
  var box = document.getElementById('cfg'); if (!box) return;
  var sb = box.querySelector('[name=brand]'), sm = box.querySelector('[name=model]'), sk = box.querySelector('[name=kw]'),
      si = box.querySelector('[name=install]'), tot = box.querySelector('[data-total]'), pay = box.querySelector('.paybtn'),
      book = box.querySelector('[data-book]');
  function fmt(v){ return '£' + Math.round(v).toLocaleString('en-GB'); }
  function models(){ return D.models.filter(function(m){ return !sb || !sb.value || m.brand === sb.value; }); }
  function fillModels(keep){
    if (!sm) return; var cur = keep || sm.value; sm.innerHTML = '';
    models().forEach(function(m){ var o = document.createElement('option'); o.value = m.key; o.textContent = m.full; sm.appendChild(o); });
    if (cur && [].some.call(sm.options, function(o){ return o.value === cur; })) sm.value = cur;
  }
  function cur(){ var k = sm ? sm.value : D.models[0].key; return D.models.filter(function(m){ return m.key === k; })[0]; }
  function fillSizes(){
    var m = cur(); sk.innerHTML = '';
    (m.sizes.length ? m.sizes : [{kw: '', price: null}]).forEach(function(s){
      var o = document.createElement('option'); o.value = s.kw; o.textContent = s.kw ? s.kw + ' kW' : 'Size confirmed at survey'; sk.appendChild(o); });
    si.innerHTML = '';
    D.installs.forEach(function(i){ if (m.type === 'system' && i.labour === 'combi') return;
      var o = document.createElement('option'); o.value = i.id; o.textContent = i.name; si.appendChild(o); });
  }
  function update(){
    var m = cur(), s = m.sizes.filter(function(x){ return String(x.kw) === sk.value; })[0],
        ins = D.installs.filter(function(i){ return i.id === si.value; })[0];
    var lab = D.labour[ins ? ins.labour : m.type];
    var addSum = [].reduce.call(box.querySelectorAll('[name=addon]:checked'), function(a, c){ return a + (+c.getAttribute('data-price') || 0); }, 0);
    tot.textContent = s ? 'from ' + fmt(lab + s.price + addSum) : 'from ' + fmt(lab + addSum) + ' + boiler';
    var pn = box.querySelector('[data-paynote]');
    if (pn) { pn.hidden = !(s && addSum); pn.textContent = s && addSum ? 'Pay now covers the boiler + installation (' + fmt(lab + s.price) + '). Your add-ons (' + fmt(addSum) + ') are added to your final invoice on installation day.' : ''; }
    var ex = [], q = function(n){ var el = box.querySelector('[name=' + n + ']'); return el ? el.value : ''; };
    ex.push('Flue: ' + q('flue')); ex.push('Controls: ' + q('controls')); ex.push('Cylinder: ' + q('cylinder'));
    var ad = [].map.call(box.querySelectorAll('[name=addon]:checked'), function(c){ return c.value; }); if (ad.length) ex.push('Add-ons: ' + ad.join(', '));
    var summary = m.full + (s ? ' ' + s.kw + 'kW' : '') + ' / ' + (ins ? ins.name : '') + (s ? ' / from ' + fmt(lab + s.price) : '') + ' / ' + ex.join(' / ');
    if (book) { var f = document.getElementById('qf'); var h = f && f.querySelector('[name=boiler_choice]'); if (h) h.value = summary;
      var d = document.getElementById('details'); if (d && !d.dataset.touched) d.value = 'I would like: ' + summary; }
    var link = D.pay[m.key + '|' + (s ? s.kw : '') + '|' + (ins ? ins.id : '')];
    if (pay) { if (link) { pay.href = link; pay.classList.add('on'); } else pay.classList.remove('on'); }
  }
  var d0 = document.getElementById('details'); if (d0) d0.addEventListener('input', function(){ d0.dataset.touched = 1; });
  if (sb) sb.addEventListener('change', function(){ fillModels(); fillSizes(); update(); });
  if (sm) sm.addEventListener('change', function(){ fillSizes(); update(); });
  sk.addEventListener('change', update); si.addEventListener('change', update);
  [].forEach.call(box.querySelectorAll('[name=flue],[name=controls],[name=cylinder],[name=addon]'), function(x){ x.addEventListener('change', update); });
  if (sb && box.getAttribute('data-brand')) sb.value = box.getAttribute('data-brand');
  fillModels(box.getAttribute('data-model')); fillSizes(); update();
  // shop filters
  var fb = document.querySelectorAll('.filters button');
  [].forEach.call(fb, function(b){ b.addEventListener('click', function(){
    [].forEach.call(fb, function(x){ x.classList.remove('on'); }); b.classList.add('on');
    var f = b.getAttribute('data-f');
    [].forEach.call(document.querySelectorAll('.mcard'), function(c){
      c.style.display = (f === 'all' || c.getAttribute('data-brand') === f || c.getAttribute('data-type') === f) ? '' : 'none'; });
  }); });
})();
