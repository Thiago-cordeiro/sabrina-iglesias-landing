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

O alias `@/` aponta para `src/`. O catálogo público usa dados ilustrativos. O painel cadastra imóveis e imagens no Turso, usando as tabelas `imoveis`, `tipos_imoveis` e `imagens_imoveis` existentes.

## Administração de imóveis

- A página `/admin/imoveis` lista os imóveis do banco. Os filtros de busca, tipo e situação são enviados pela URL e aplicados no servidor.
- `/admin/imoveis/novo` e `/admin/imoveis/[id]/editar` compartilham o formulário de imóveis. O cadastro usa `POST /api/admin/imoveis` e a edição usa `PUT /api/admin/imoveis/[id]`.
- `property.service.ts` verifica o acesso administrativo, valida os campos e converte o valor em reais para centavos.
- `property.repository.ts` consulta, insere e atualiza os imóveis com parâmetros SQL, utilizando a conexão de `src/lib/db.ts`.
- O banco preenche `id`, `criado_em` e `atualizado_em` automaticamente. Descrição, rua, número, andar e pavimentos são opcionais.
- O CEP é consultado pelo ViaCEP no formulário para preencher cidade, bairro e rua. Apenas o endereço é enviado ao cadastro.
- A API devolve `201` no cadastro e `200` na edição, com o ID do imóvel, ou uma mensagem de erro. O envio usa dados de formulário (`FormData`).
- Depois do cadastro, o painel abre a galeria na edição do imóvel. As fotos JPG, PNG e WebP (até 10 MB cada) são enviadas ao Cloudflare R2 e vinculadas ao imóvel em `imagens_imoveis`. A primeira foto recebe a marcação de principal automaticamente; é possível alterar a principal e a ordem na galeria.
- A rota `/api/admin/imoveis/[id]/imagens` lista (`GET`), adiciona (`POST`) e atualiza (`PATCH`) as imagens. As credenciais do bucket ficam no servidor. `R2_PUBLIC_URL` deve apontar para o endereço público de leitura dos objetos.

## Comandos

- `npm run build` gera o build de produção.
- `npm run lint` verifica o código com ESLint.
- `npm run test:auth` roda os testes unitários e de integração.
- `npm run test:auth:http` sobe um servidor local isolado e testa o fluxo de acesso.
- `npm run admin:create -- email@exemplo.com` cria uma conta administrativa.
- `npm run admin:reset-password -- email@exemplo.com` redefine a senha de uma conta administrativa.

## Carga de dados para homologação

O script `scripts/seed-properties.mjs` usa seis imóveis fictícios e doze imagens arquitetônicas geradas por IA, em `scripts/seed-assets/`. Os registros ficam ativos no catálogo; execute a carga somente com o `.env` apontando para o banco e o bucket de homologação, e não use esses anúncios em produção.

```bash
node scripts/seed-properties.mjs --dry-run
node scripts/seed-properties.mjs --apply
node --test tests/integration/seed-properties.test.mjs
```

O primeiro comando revisa os imóveis e valida as imagens sem acessar os serviços externos. O segundo envia as imagens para o prefixo `imoveis/homologacao-v1/` no R2 e associa as imagens aos imóveis no Turso. Imóveis já cadastrados com o mesmo nome e cidade são ignorados.
