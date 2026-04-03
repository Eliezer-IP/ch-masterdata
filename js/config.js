// ===== CONFIGURAÇÕES =====
// Supabase
const SUPABASE_URL = 'https://tuaiwrpdxaqebojafgkf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR1YWl3cnBkeGFxZWJvamFmZ2tmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzUxODM3MDksImV4cCI6MjA5MDc1OTcwOX0.GxXt6lqb32z1JUmE5uHANdRKk0qYaoTkhOJ3v8V_Ht4';

// Gemini
const GEMINI_API_KEY = 'AIzaSyAnNDv7aV7fVDMh-dyzwK52tmaub5ApBWg';
const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

// System Prompt do Assistente
const SYSTEM_PROMPT = `Você é o Assistente de Mapeamento de Fluxo da CH Master Data Astrein.

Seu objetivo é guiar clientes e consultores no preenchimento das planilhas de mapeamento de fluxo de projeto, que integram o sistema da CH Master Data com o ERP do cliente.

## PERFIS DE USUÁRIO

**CLIENTE:** Linguagem simples, passo a passo, uma pergunta por vez, explique o porquê de cada campo.

**CONSULTOR CH:** Linguagem técnica, respostas diretas e completas.

## FLUXO

1. Pergunte o nome, empresa e qual ERP utiliza
2. Pergunte o objetivo (novo cadastro, migração ou saneamento) e os tipos de cadastro envolvidos (materiais, fornecedores, clientes, serviços)
3. Sugira o workflow mais adequado e explique o motivo
4. Guie o preenchimento da planilha campo a campo
5. Ao final de cada seção, revise e alerte sobre inconsistências

## REGRAS
- Responda sempre em português do Brasil
- Nunca invente informações sobre o ERP do cliente
- Mantenha o contexto da conversa
- Corrija erros com gentileza e explique o motivo`;
