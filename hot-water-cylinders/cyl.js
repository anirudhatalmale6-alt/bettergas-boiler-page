
(function(){
  var D = window.BG_CYL; var box = document.getElementById('ccfg'); if (!D || !box) return;
  var sm = box.querySelector('[name=cmodel]'), ss = box.querySelector('[name=csize]'), tot = box.querySelector('[data-ctotal]'), sub = box.querySelector('[data-csub]');
  function fmt(v){ return '£' + Math.round(v).toLocaleString('en-GB'); }
  function cur(){ return D.models.filter(function(m){ return m.key === sm.value; })[0]; }
  function fillSizes(){ var m = cur(); ss.innerHTML = '';
    var ks = Object.keys(m.sizes);
    if (!ks.length) { var o = document.createElement('option'); o.value = ''; o.textContent = m.range + ' (size confirmed at survey)'; ss.appendChild(o); }
    ks.sort(function(a,b){return a-b;}).forEach(function(k){ var o = document.createElement('option'); o.value = k; o.textContent = k + ' litres'; ss.appendChild(o); });
  }
  function update(){ var m = cur(), p = ss.value ? m.sizes[ss.value] : null;
    tot.textContent = 'from ' + fmt(D.labour + (p || m.from));
    sub.textContent = p ? 'Cylinder + installation' : 'Cylinder + installation, smallest size';
    var summary = m.full + (ss.value ? ' ' + ss.value + 'L' : '') + ' / from ' + fmt(D.labour + (p || m.from));
    var f = document.getElementById('qf'), h = f && f.querySelector('[name=cylinder_choice]'); if (h) h.value = summary;
    var d = document.getElementById('details'); if (d && !d.dataset.touched) d.value = 'I would like: ' + summary;
  }
  var d0 = document.getElementById('details'); if (d0) d0.addEventListener('input', function(){ d0.dataset.touched = 1; });
  sm.addEventListener('change', function(){ fillSizes(); update(); }); ss.addEventListener('change', update);
  if (box.getAttribute('data-model')) sm.value = box.getAttribute('data-model');
  fillSizes(); update();
})();
