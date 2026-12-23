CREATE TABLE tipos_imoveis (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE
);

CREATE TABLE imoveis (
  id INTEGER PRIMARY KEY,
  tipo_id INTEGER NOT NULL REFERENCES tipos_imoveis(id),
  nome TEXT NOT NULL,
  descricao TEXT,
  cidade TEXT NOT NULL,
  bairro TEXT NOT NULL,
  rua TEXT,
  numero TEXT,
  metros_quadrados REAL NOT NULL,
  vagas_garagem INTEGER NOT NULL DEFAULT 0,
  quartos INTEGER NOT NULL DEFAULT 0,
  andar INTEGER,
  pavimentos INTEGER,
  banheiros INTEGER NOT NULL DEFAULT 0,
  tem_piscina INTEGER NOT NULL DEFAULT 0,
  tem_churrasqueira INTEGER NOT NULL DEFAULT 0,
  tem_quadra INTEGER NOT NULL DEFAULT 0,
  tem_parquinho INTEGER NOT NULL DEFAULT 0,
  permite_animais INTEGER NOT NULL DEFAULT 0,
  valor_centavos INTEGER NOT NULL,
  ativo INTEGER NOT NULL DEFAULT 1,
  criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE imagens_imoveis (
  id INTEGER PRIMARY KEY,
  imovel_id INTEGER NOT NULL REFERENCES imoveis(id),
  storage_key TEXT NOT NULL UNIQUE,
  ordem INTEGER NOT NULL DEFAULT 0,
  principal INTEGER NOT NULL DEFAULT 0 CHECK (principal IN (0, 1)),
  criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX imagem_principal_por_imovel ON imagens_imoveis(imovel_id) WHERE principal = 1;
