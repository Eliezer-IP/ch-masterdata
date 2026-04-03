// ===== AUTENTICAÇÃO =====
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Redirecionar se já logado (na página de login)
if (window.location.pathname.includes('index') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) window.location.href = 'chat.html';
  });
}

// Redirecionar se não logado (na página de chat)
if (window.location.pathname.includes('chat')) {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (!session) window.location.href = 'index.html';
  });
}

// ===== LOGIN =====
async function doLogin() {
  const email = document.getElementById('login-email')?.value?.trim();
  const pass  = document.getElementById('login-pass')?.value;
  const errEl = document.getElementById('login-error');
  const btn   = document.getElementById('btn-login');

  if (!email || !pass) {
    showError(errEl, 'Preencha e-mail e senha.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Entrando...';
  hideMsg(errEl);

  const { error } = await supabase.auth.signInWithPassword({ email, password: pass });

  if (error) {
    showError(errEl, 'E-mail ou senha incorretos.');
    btn.disabled = false;
    btn.textContent = 'Entrar';
  } else {
    window.location.href = 'chat.html';
  }
}

// ===== REGISTRO =====
async function doRegister() {
  const nome    = document.getElementById('reg-nome')?.value?.trim();
  const empresa = document.getElementById('reg-empresa')?.value?.trim();
  const email   = document.getElementById('reg-email')?.value?.trim();
  const pass    = document.getElementById('reg-pass')?.value;
  const errEl   = document.getElementById('register-error');
  const sucEl   = document.getElementById('success-msg');
  const btn     = document.getElementById('btn-register');

  if (!nome || !email || !pass) {
    showError(errEl, 'Preencha todos os campos obrigatórios.');
    return;
  }
  if (pass.length < 6) {
    showError(errEl, 'A senha deve ter pelo menos 6 caracteres.');
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Criando conta...';
  hideMsg(errEl);

  const { data, error } = await supabase.auth.signUp({
    email,
    password: pass,
    options: { data: { nome, empresa, perfil: 'cliente' } }
  });

  if (error) {
    showError(errEl, error.message.includes('already') ? 'Este e-mail já está cadastrado.' : 'Erro ao criar conta. Tente novamente.');
    btn.disabled = false;
    btn.textContent = 'Criar conta';
    return;
  }

  // Salvar na tabela usuarios
  if (data.user) {
    await supabase.from('usuarios').upsert({
      id: data.user.id,
      email,
      nome,
      empresa,
      perfil: 'cliente'
    });
  }

  showSuccess(sucEl, 'Conta criada! Redirecionando...');
  setTimeout(() => window.location.href = 'chat.html', 1500);
}

// ===== LOGOUT =====
async function doLogout() {
  await supabase.auth.signOut();
  window.location.href = 'index.html';
}

// ===== ALTERNAR FORMULÁRIOS =====
function showRegister() {
  document.getElementById('form-login').style.display = 'none';
  document.getElementById('form-register').style.display = 'block';
  document.querySelector('.l-form h2').textContent = 'Criar conta';
  document.querySelector('.l-form > p').textContent = 'Preencha os dados para acessar o assistente';
}

function showLogin() {
  document.getElementById('form-register').style.display = 'none';
  document.getElementById('form-login').style.display = 'block';
  document.querySelector('.l-form h2').textContent = 'Bem-vindo';
  document.querySelector('.l-form > p').textContent = 'Acesse o assistente CH Master Data';
}

// ===== HELPERS =====
function showError(el, msg) { if(el){ el.textContent = msg; el.style.display = 'block'; } }
function showSuccess(el, msg) { if(el){ el.textContent = msg; el.style.display = 'block'; } }
function hideMsg(el) { if(el) el.style.display = 'none'; }
