/* Rebel Diva — assistente de chat automático
 * Modo 1 (por defeito): respostas automáticas sobre a empresa (FAQ), sem servidor.
 * Modo 2 (IA): preencha CONFIG.endpoint com o endereço do servidor (ver LEIAME.md).
 * A chave da IA NUNCA vai para este ficheiro: fica só no servidor.
 */
(function () {
  'use strict';
  var CONFIG = {
    endpoint: '/api/chat', // função no mesmo site (se falhar, o chat usa respostas automáticas)
    whatsapp: '351920824528',
    maxChars: 500,           // limite por mensagem
    maxMessages: 40,         // limite por sessão
    minGapMs: 1500           // intervalo mínimo entre mensagens
  };
  if (window.REBEL_CHAT_ENDPOINT) { CONFIG.endpoint = String(window.REBEL_CHAT_ENDPOINT); }
  if (document.getElementById('rdChat')) { return; }

  /* ---------- estilos ---------- */
  var css = [
    '.rd-launch{position:fixed;right:26px;bottom:100px;z-index:160;width:56px;height:56px;border-radius:50%;border:2px solid #E3A825;background:#0a1a2e;color:#E3A825;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 26px rgba(10,26,46,.45);transition:transform .25s ease;padding:0}',
    '.rd-launch:hover{transform:scale(1.08)}',
    '.rd-launch:focus-visible,.rd-send:focus-visible,.rd-close:focus-visible,.rd-chip:focus-visible{outline:3px solid #F0C24E;outline-offset:2px}',
    '.rd-launch svg{width:26px;height:26px;fill:currentColor}',
    '.rd-tip{position:fixed;right:92px;bottom:108px;z-index:160;background:#fff;color:#0a1a2e;font:600 13px/1.3 Inter,system-ui,sans-serif;padding:9px 13px;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.2);display:none;max-width:200px}',
    '.rd-tip.show{display:block}',
    '.rd-panel{position:fixed;right:26px;bottom:100px;z-index:200;width:380px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 130px);max-height:calc(100dvh - 130px);display:none;flex-direction:column;background:#fff;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.35);overflow:hidden;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1c2a3a}',
    '.rd-panel.open{display:flex}',
    '.rd-head{background:#0a1a2e;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:12px;border-bottom:3px solid #E3A825}',
    '.rd-av{width:38px;height:38px;border-radius:50%;background:#E3A825;color:#0a1a2e;display:flex;align-items:center;justify-content:center;flex:none}',
    '.rd-av svg{width:20px;height:20px;fill:currentColor}',
    '.rd-ttl{flex:1;min-width:0;line-height:1.25}',
    '.rd-ttl strong{display:block;font-size:15px}',
    '.rd-ttl span{font-size:12px;color:#B9C6D3}',
    '.rd-close{background:transparent;border:0;color:#fff;font-size:26px;line-height:1;cursor:pointer;padding:4px 8px;border-radius:8px}',
    '.rd-log{flex:1;overflow-y:auto;padding:14px;background:#f4f6f9;display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}',
    '.rd-msg{max-width:86%;padding:10px 13px;border-radius:14px;font-size:14.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}',
    '.rd-bot{background:#fff;border:1px solid #e1e6ed;align-self:flex-start;border-bottom-left-radius:4px}',
    '.rd-user{background:#E3A825;color:#0a1a2e;align-self:flex-end;border-bottom-right-radius:4px;font-weight:500}',
    '.rd-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:9px}',
    '.rd-act{display:inline-block;background:#0a1a2e;color:#fff!important;text-decoration:none;font-size:13px;font-weight:600;padding:8px 12px;border-radius:8px}',
    '.rd-act.wa{background:#22c55e;color:#06260f!important}',
    '.rd-chips{display:flex;flex-wrap:wrap;gap:7px;padding:8px 12px 0;background:#f4f6f9}',
    '.rd-chip{background:#fff;border:1px solid #cfd7e2;color:#0a1a2e;font:600 12.5px Inter,system-ui,sans-serif;padding:7px 11px;border-radius:999px;cursor:pointer}',
    '.rd-chip:hover{background:#0a1a2e;color:#fff}',
    '.rd-form{display:flex;gap:8px;padding:10px 12px;background:#f4f6f9;border-top:1px solid #e1e6ed}',
    '.rd-in{flex:1;min-width:0;border:1px solid #cfd7e2;border-radius:10px;padding:11px 12px;font:16px Inter,system-ui,sans-serif;color:#1c2a3a;background:#fff}',
    '.rd-send{border:0;background:#0a1a2e;color:#E3A825;border-radius:10px;padding:0 16px;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}',
    '.rd-send[disabled]{opacity:.5;cursor:not-allowed}',
    '.rd-note{font-size:11px;color:#6b7a8c;padding:0 14px 10px;background:#f4f6f9;line-height:1.4}',
    '.rd-typing{display:inline-flex;gap:4px;align-items:center;height:18px}',
    '.rd-typing i{width:7px;height:7px;border-radius:50%;background:#9aa8b8;animation:rdb 1s infinite ease-in-out}',
    '.rd-typing i:nth-child(2){animation-delay:.15s}.rd-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes rdb{0%,80%,100%{transform:translateY(0);opacity:.5}40%{transform:translateY(-5px);opacity:1}}',
    '@media(max-width:520px){.rd-launch{right:16px;bottom:88px;width:52px;height:52px}.rd-tip{right:78px;bottom:94px}.rd-panel{right:8px;left:8px;bottom:8px;width:auto;max-width:none;height:min(82dvh,640px);max-height:calc(100dvh - 16px)}.rd-panel.open~.rd-launch{display:none}}',
    '@media(prefers-reduced-motion:reduce){.rd-launch,.rd-typing i{transition:none;animation:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- estrutura ---------- */
  var ICON_CHAT = 'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z';
  function svg(path) {
    var ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS(ns, 'path'); p.setAttribute('d', path); s.appendChild(p); return s;
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag); if (cls) { e.className = cls; } if (text != null) { e.textContent = text; } return e;
  }

  var root = el('div'); root.id = 'rdChat';
  var panel = el('div', 'rd-panel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Chat com o assistente da Rebel Diva');
  var head = el('div', 'rd-head');
  var av = el('div', 'rd-av'); av.appendChild(svg(ICON_CHAT));
  var ttl = el('div', 'rd-ttl'); ttl.appendChild(el('strong', null, 'Assistente Rebel Diva')); ttl.appendChild(el('span', null, (CONFIG.endpoint ? 'Assistente com IA' : 'Respostas automáticas') + ' · Obra feita, casa brilhante.'));
  var closeBtn = el('button', 'rd-close', '×'); closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Fechar chat');
  head.appendChild(av); head.appendChild(ttl); head.appendChild(closeBtn);
  var log = el('div', 'rd-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
  var chips = el('div', 'rd-chips');
  var form = el('form', 'rd-form'); form.setAttribute('autocomplete', 'off');
  var input = el('input', 'rd-in'); input.type = 'text'; input.name = 'mensagem'; input.maxLength = CONFIG.maxChars;
  input.placeholder = 'Escreva a sua pergunta…'; input.setAttribute('aria-label', 'A sua mensagem');
  var send = el('button', 'rd-send', 'Enviar'); send.type = 'submit';
  form.appendChild(input); form.appendChild(send);
  var note = el('div', 'rd-note', 'Assistente virtual. Não partilhe NIF, dados bancários ou palavras-passe. Valores só após orçamento.');
  panel.appendChild(head); panel.appendChild(log); panel.appendChild(chips); panel.appendChild(form); panel.appendChild(note);

  var launch = el('button', 'rd-launch'); launch.type = 'button';
  launch.setAttribute('aria-label', 'Abrir chat com o assistente'); launch.setAttribute('aria-expanded', 'false');
  launch.appendChild(svg(ICON_CHAT));
  var tip = el('div', 'rd-tip', 'Precisa de ajuda? Fale com o nosso assistente.');
  root.appendChild(tip); root.appendChild(panel); root.appendChild(launch);
  document.body.appendChild(root);

  /* ---------- ligações de ação ---------- */
  var WA_URL = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent('Olá! Vim do site da Rebel Diva e gostava de falar com a equipa.');
  var ACTIONS = {
    orc: { t: 'Pedir orçamento', h: 'orcamento.html' },
    srv: { t: 'Ver serviços', h: 'servicos.html' },
    prj: { t: 'Ver projetos', h: 'projetos.html' },
    ctt: { t: 'Contactos', h: 'contactos.html' },
    wa:  { t: 'WhatsApp', h: WA_URL, cls: 'wa', ext: true },
    tel: { t: 'Ligar +351 920 824 528', h: 'tel:+351920824528' }
  };

  /* ---------- base de respostas (modo automático) ---------- */
  var INTENTS = [
    { k: /(orcamento|preco|precos|quanto custa|quanto fica|quanto e|valor|valores|custo|cotacao|tabela)/,
      r: 'O orçamento é gratuito e respondemos em até 24 horas úteis. Os valores dependem do tipo de trabalho, da área e dos materiais, por isso só os indicamos depois de avaliar o pedido. Se puder, envie fotografias do espaço.', a: ['orc', 'wa'] },
    { k: /(construcao|alvenaria|reboco|pladur|pintura|acabament|obra nova|obras)/,
      r: 'Na construção civil tratamos de alvenaria, reboco, pladur, pintura e acabamentos, para particulares e empresas.', a: ['srv', 'orc'] },
    { k: /(remodel|cozinha|casa de banho|casas de banho|renov|espaco comercial|loja)/,
      r: 'Fazemos remodelações de casas, cozinhas, casas de banho e espaços comerciais.', a: ['srv', 'orc'] },
    { k: /(manutencao|reparac|avaria|conserto|arranjo)/,
      r: 'Fazemos manutenção de edifícios e pequenas reparações, para particulares e empresas. Descreva o que precisa no pedido de orçamento.', a: ['orc', 'wa'] },
    { k: /(limpeza|limpar|pos-obra|pos obra|higien)/,
      r: 'Oferecemos limpeza profissional, incluindo limpeza pós-obra, para particulares e empresas.', a: ['srv', 'orc'] },
    { k: /(servico|servicos|fazem|o que fazem|trabalham|areas)/,
      r: 'Trabalhamos em quatro áreas: Construção Civil, Remodelações, Manutenção e Limpeza Profissional, com equipa própria do início ao fim.', a: ['srv', 'orc'] },
    { k: /(horario|hora|abert|fechad|funcionam|aberto)/,
      r: 'O nosso horário de atendimento é de segunda a sexta-feira, das 09h00 às 18h00.', a: ['wa', 'ctt'] },
    { k: /(onde|morada|localiz|zona|area de atuacao|atuam|porto|paredes|distrito|fica)/,
      r: 'Estamos em Paredes (4580-047), distrito do Porto, e atendemos o Porto e a área metropolitana.', a: ['ctt'] },
    { k: /(contacto|contato|telefone|telemovel|ligar|email|e-mail|falar com)/,
      r: 'Pode falar connosco pelo telefone +351 920 824 528, por WhatsApp ou por email: info@rebeldivaunipessoal.com.', a: ['tel', 'wa'] },
    { k: /(whatsapp|zap|mensagem)/,
      r: 'Claro! Pode falar connosco diretamente por WhatsApp.', a: ['wa'] },
    { k: /(prazo|quanto tempo|demora|quando|disponib)/,
      r: 'Os prazos dependem do trabalho. Depois de avaliarmos o pedido, indicamos o prazo no orçamento.', a: ['orc', 'wa'] },
    { k: /(projeto|portfolio|trabalhos feitos|fotos|antes e depois|exemplos)/,
      r: 'Pode ver exemplos de obras realizadas na página de projetos.', a: ['prj'] },
    { k: /(obrigad|obrigado|obrigada|agradec|valeu)/,
      r: 'De nada! Se precisar de mais alguma coisa, estou aqui.', a: [] },
    { k: /(\b(ola|oi|boas|bom dia|boa tarde|boa noite)\b)/,
      r: 'Olá! Sou o assistente da Rebel Diva. Posso ajudar com serviços, pedidos de orçamento, horário e contactos. Em que posso ajudar?', a: [] }
  ];
  var FALLBACK = { r: 'Não tenho a certeza de ter percebido. Posso ajudar com serviços, orçamento, horário e contactos, ou pode falar diretamente com a equipa.', a: ['orc', 'wa'] };

  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function localReply(text) {
    var n = norm(text);
    for (var i = 0; i < INTENTS.length; i++) { if (INTENTS[i].k.test(n)) { return INTENTS[i]; } }
    return FALLBACK;
  }

  /* ---------- mensagens ---------- */
  var history = [], sent = 0, lastAt = 0, busy = false;
  function scrollDown() { log.scrollTop = log.scrollHeight; }
  function addMsg(text, who, acts) {
    var m = el('div', 'rd-msg ' + (who === 'user' ? 'rd-user' : 'rd-bot'), text);
    if (acts && acts.length) {
      var box = el('div', 'rd-acts');
      acts.forEach(function (k) {
        var d = ACTIONS[k]; if (!d) { return; }
        var a = el('a', 'rd-act' + (d.cls ? ' ' + d.cls : ''), d.t); a.href = d.h;
        if (d.ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        box.appendChild(a);
      });
      m.appendChild(box);
    }
    log.appendChild(m); scrollDown(); return m;
  }
  function typing() {
    var m = el('div', 'rd-msg rd-bot'); var t = el('span', 'rd-typing');
    t.appendChild(el('i')); t.appendChild(el('i')); t.appendChild(el('i')); m.appendChild(t);
    m.setAttribute('aria-label', 'A escrever'); log.appendChild(m); scrollDown(); return m;
  }
  function setBusy(b) { busy = b; send.disabled = b; input.disabled = b; if (!b) { input.focus(); } }

  function askAI(callback) {
    var ctrl = ('AbortController' in window) ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctrl) { ctrl.abort(); } }, 20000);
    fetch(CONFIG.endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'omit', referrerPolicy: 'no-referrer',
      body: JSON.stringify({ messages: history.slice(-10) }), signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) { if (!r.ok) { throw new Error('http ' + r.status); } return r.json(); })
      .then(function (j) { clearTimeout(timer); callback(typeof j.reply === 'string' ? j.reply.slice(0, 1500) : null); })
      .catch(function () { clearTimeout(timer); callback(null); });
  }

  function handle(text) {
    text = String(text).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, CONFIG.maxChars);
    if (!text || busy) { return; }
    var now = Date.now();
    if (now - lastAt < CONFIG.minGapMs) { return; }
    if (sent >= CONFIG.maxMessages) {
      addMsg('Atingimos o limite de mensagens desta conversa. Para continuar, fale connosco por WhatsApp.', 'bot', ['wa', 'orc']); return;
    }
    lastAt = now; sent++;
    addMsg(text, 'user'); history.push({ role: 'user', content: text });
    setBusy(true);
    var t = typing();
    var finish = function (reply, acts) {
      if (t.parentNode) { t.parentNode.removeChild(t); }
      addMsg(reply, 'bot', acts); history.push({ role: 'assistant', content: reply }); setBusy(false);
    };
    if (CONFIG.endpoint) {
      askAI(function (reply) {
        if (reply) { finish(reply, ['wa']); }
        else { var l = localReply(text); finish('De momento não consegui consultar o assistente. ' + l.r, l.a); }
      });
    } else {
      setTimeout(function () { var l = localReply(text); finish(l.r, l.a); }, 450);
    }
  }

  /* ---------- sugestões rápidas ---------- */
  ['Pedir orçamento', 'Serviços', 'Horário', 'Contactos'].forEach(function (q) {
    var c = el('button', 'rd-chip', q); c.type = 'button';
    c.addEventListener('click', function () { handle(q); }); chips.appendChild(c);
  });

  /* ---------- abrir / fechar ---------- */
  var greeted = false;
  function open() {
    panel.classList.add('open'); launch.setAttribute('aria-expanded', 'true'); tip.classList.remove('show');
    if (!greeted) {
      greeted = true;
      addMsg('Olá! Sou o assistente da Rebel Diva. Posso ajudar com serviços, orçamentos, horário e contactos. Em que posso ajudar?', 'bot');
    }
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() { panel.classList.remove('open'); launch.setAttribute('aria-expanded', 'false'); launch.focus(); }
  launch.addEventListener('click', function () { panel.classList.contains('open') ? close() : open(); });
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) { close(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; handle(v); });

  /* aviso discreto, uma vez por sessão */
  try {
    if (!sessionStorage.getItem('rdTip')) {
      setTimeout(function () { if (!panel.classList.contains('open')) { tip.classList.add('show'); setTimeout(function () { tip.classList.remove('show'); }, 8000); } try { sessionStorage.setItem('rdTip', '1'); } catch (x) {} }, 6000);
    }
  } catch (x) {}
})();
