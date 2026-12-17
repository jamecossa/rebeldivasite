/* Rebel Diva — reforço de segurança no navegador (formulários e ligações externas) */
(function () {
  'use strict';
  var MAX_FILES = 5, MAX_FILE_MB = 5, MIN_GAP = 10000, lastSubmit = 0;

  // ligações externas: sem acesso à janela de origem nem ao referrer
  document.querySelectorAll('a[target="_blank"]').forEach(function (a) { a.rel = 'noopener noreferrer'; });

  document.querySelectorAll('form[data-quote-form]').forEach(function (f) {
    var lim = { nome: 100, telefone: 20, email: 120, localizacao: 100, descricao: 1500 };
    var auto = { nome: 'name', telefone: 'tel', email: 'email', localizacao: 'address-level2' };
    Object.keys(lim).forEach(function (n) {
      var c = f.elements[n]; if (!c) return;
      c.maxLength = lim[n]; if (auto[n]) c.autocomplete = auto[n];
    });
    if (f.elements.telefone) { f.elements.telefone.pattern = '[0-9+\\s()\\-]{9,20}'; f.elements.telefone.inputMode = 'tel'; }
    if (f.elements.email) { f.elements.email.inputMode = 'email'; }

    // campo-armadilha para robôs (invisível para pessoas)
    var trap = document.createElement('input');
    trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
    trap.setAttribute('aria-hidden', 'true');
    trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0;';
    f.appendChild(trap);

    var msg = document.createElement('div');
    msg.setAttribute('role', 'alert'); msg.style.cssText = 'color:#ffb4a8;font-size:14px;margin-top:10px;';
    f.appendChild(msg);

    // validação dos ficheiros (apenas imagens, tamanho e quantidade limitados)
    var file = f.querySelector('input[type=file]');
    if (file) {
      file.addEventListener('change', function () {
        var ok = true, list = Array.prototype.slice.call(file.files || []);
        if (list.length > MAX_FILES) ok = false;
        list.forEach(function (x) { if (!/^image\//.test(x.type) || x.size > MAX_FILE_MB * 1048576) ok = false; });
        if (!ok) {
          file.value = '';
          var o = f.querySelector('.fd-files'); if (o) o.textContent = '';
          msg.textContent = 'Envie até ' + MAX_FILES + ' imagens, com no máximo ' + MAX_FILE_MB + ' MB cada.';
        } else { msg.textContent = ''; }
      });
    }

    // corre antes do código existente; bloqueia robôs, envios repetidos e dados inválidos
    f.addEventListener('submit', function (e) {
      var stop = function (t) { e.preventDefault(); e.stopImmediatePropagation(); if (t) msg.textContent = t; };
      if (trap.value) { stop(); return; }
      var now = Date.now();
      if (now - lastSubmit < MIN_GAP) { stop('Aguarde alguns segundos antes de enviar outra vez.'); return; }
      if (!f.checkValidity()) { stop('Verifique os campos assinalados.'); f.reportValidity(); return; }
      Array.prototype.forEach.call(f.elements, function (c) {
        if (c.type === 'text' || c.type === 'tel' || c.type === 'email' || c.tagName === 'TEXTAREA') {
          c.value = c.value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim();
        }
      });
      msg.textContent = ''; lastSubmit = now;
    }, true);
  });
})();
