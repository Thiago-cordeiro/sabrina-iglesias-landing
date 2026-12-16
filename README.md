# HOFIN

Site institucional com catálogo de empreendimentos e painel administrativo.

## Desenvolvimento

```bash
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000) para ver o site. Para usar o painel, preencha as variáveis de `.env.example` em `.env.local` e configure o Turso com a tabela `usuarios` usada pelo projeto.

## Estrutura

```text
public/                        Imagens e arquivos estáticos
src/
├── app/
│   ├── (public)/              Páginas / e /empreendimentos
│   └── admin/                 Painel, incluindo (auth)/login
├── components/
│   ├── layout/                Cabeçalho, navegação, rodapé e transições
│   └── ui/                    Componentes de interface reutilizáveis
├── config/                    Contatos e navegação do site
├── lib/                       Conexão com o banco
├── modules/
│   ├── auth/                  Login, ações e acesso aos usuários
│   ├── landing/               Seções e conteúdo da página inicial
│   └── properties/            Catálogo, tipos e componentes de imóveis
├── styles/                    Estilos compartilhados pelo login e painel
└── proxy.ts                   Controle de acesso administrativo
scripts/                       Comandos de manutenção de administradores
tests/
├── unit/                      Senhas e limite de tentativas
├── integration/               Autenticação com libSQL em memória
├── e2e/                       Páginas e fluxo de acesso via HTTP
└── fixtures/                  Esquema SQL usado pelos testes
```

O alias `@/` aponta para `src/`. O catálogo público usa dados ilustrativos e o formulário do painel funciona em modo de demonstração.

## Comandos

- `npm run build` gera o build de produção.
- `npm run lint` verifica o código com ESLint.
- `npm run test:auth` roda os testes unitários e de integração.
- `npm run test:auth:http` sobe um servidor local isolado e testa o fluxo de acesso.
- `npm run admin:create -- email@exemplo.com` cria uma conta administrativa.
- `npm run admin:reset-password -- email@exemplo.com` redefine a senha de uma conta administrativa.
