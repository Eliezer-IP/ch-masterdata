// ===== CHAT =====
let chatHistory = [];
let userPerfil = 'cliente';
let userName = '';

// Carregar dados do usuário logado
async function loadUser() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) { window.location.href = 'index.html'; return; }

  const user = session.user;
  const meta = user.user_metadata || {};
  userName = meta.nome || user.email.split('@')[0];

  // Buscar perfil na tabela usuarios
  const { data } = await supabase
    .from('usuarios')
    .select('perfil, nome, empresa')
    .eq('id', user.id)
    .single();

  if (data) {
    userPerfil = data.perfil || 'cliente';
    userName = data.nome || userName;
  }

  // Atualizar UI
  document.getElementById('user-label').textContent = userName;
  const perfilBadge = document.getElementById('perfil-badge');
  perfilBadge.textContent = userPerfil;
  perfilBadge.className = `perfil-badge ${userPerfil}`;

  // Mensagem de boas-vindas
  const saudacao = userPerfil === 'consultor'
    ? `Olá, <strong>${userName}</strong>! Pronto para mapear um novo projeto?`
    : `Olá, <strong>${userName}</strong>! Sou o assistente da CH Master Data e estou aqui para te ajudar a preencher o mapeamento de fluxo do seu projeto de integração.<br><br>Vamos começar?`;

  addBotMsg(saudacao);
}

// ===== ENVIAR MENSAGEM =====
async function sendMsg() {
  const inp = document.getElementById('msg-inp');
  const txt = inp.value.trim();
  if (!txt) return;

  inp.value = '';
  inp.style.height = 'auto';
  addUserMsg(txt);
  document.getElementById('chips').style.display = 'none';

  chatHistory.push({ role: 'user', parts: [{ text: txt }] });
  showTyping();

  try {
    const body = {
      system_instruction: { parts: [{ text: SYSTEM_PROMPT + `\n\nPERFIL DO USUÁRIO ATUAL: ${userPerfil.toUpperCase()}\nNOME: ${userName}` }] },
      contents: chatHistory,
      generationConfig: { maxOutputTokens: 1024, temperature: 0.7 }
    };

    const res = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    hideTyping();

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error?.message || 'Erro na API');
    }

    const data = await res.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Desculpe, não consegui processar sua mensagem.';

    chatHistory.push({ role: 'model', parts: [{ text: reply }] });
    addBotMsg(formatReply(reply));

  } catch (e) {
    hideTyping();
    addBotMsg(`⚠️ Erro ao conectar com a IA: ${e.message}`);
  }
}

// ===== NOVA CONVERSA =====
function newChat() {
  chatHistory = [];
  document.getElementById('msgs').innerHTML = '';
  document.getElementById('chips').style.display = 'flex';
  addBotMsg(`Nova conversa iniciada! Como posso ajudar?`);
}

// ===== CHIPS =====
function useChip(el) {
  document.getElementById('msg-inp').value = el.textContent;
  sendMsg();
}

// ===== RENDERIZAÇÃO =====
function addBotMsg(html) {
  const m = document.getElementById('msgs');
  const d = document.createElement('div');
  d.className = 'msg bot';
  d.innerHTML = `<div class="av bot">CH</div><div class="bub">${html}</div>`;
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
}

function addUserMsg(txt) {
  const m = document.getElementById('msgs');
  const d = document.createElement('div');
  d.className = 'msg user';
  d.innerHTML = `<div class="av user">${userName.substring(0,2).toUpperCase()}</div><div class="bub">${escHtml(txt)}</div>`;
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
}

function showTyping() {
  const m = document.getElementById('msgs');
  const d = document.createElement('div');
  d.className = 'msg bot'; d.id = 'typing';
  d.innerHTML = `<div class="av bot">CH</div><div class="typing"><span></span><span></span><span></span></div>`;
  m.appendChild(d);
  m.scrollTop = m.scrollHeight;
}

function hideTyping() {
  const t = document.getElementById('typing');
  if (t) t.remove();
}

function escHtml(s) {
  return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function formatReply(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/```[\w]*\n?([\s\S]*?)```/g, '<pre>$1</pre>')
    .replace(/^### (.+)$/gm, '<strong>$1</strong>')
    .replace(/^## (.+)$/gm, '<strong>$1</strong>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>')
    .replace(/\n{2,}/g, '<br><br>')
    .replace(/\n/g, '<br>');
}

// Iniciar
loadUser();
