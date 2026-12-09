

-- -----------------------------------------------------
-- Usuários (quem faz login no sistema)
-- A senha NUNCA é salva em texto puro: guardamos o hash.
-- -----------------------------------------------------
CREATE TABLE usuarios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  senha_hash  VARCHAR(255) NOT NULL,
  criado_em   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- Clientes (os campos de endereço serão preenchidos pelo ViaCEP)
-- -----------------------------------------------------
CREATE TABLE clientes (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(100) NOT NULL,
  email     VARCHAR(150),
  telefone  VARCHAR(20),
  cep       VARCHAR(9),
  endereco  VARCHAR(200),
  cidade    VARCHAR(100),
  estado    CHAR(2),
  criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- Produtos (imagem_url guarda o caminho do arquivo enviado)
-- Dinheiro sempre em DECIMAL, nunca em FLOAT/DOUBLE.
-- -----------------------------------------------------
CREATE TABLE produtos (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nome       VARCHAR(100) NOT NULL,
  descricao  TEXT,
  preco      DECIMAL(10,2) NOT NULL,
  estoque    INT NOT NULL DEFAULT 0,
  imagem_url VARCHAR(255),
  criado_em  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------
-- Vendas (cabeçalho: quem comprou, quando e quanto deu)
-- -----------------------------------------------------
CREATE TABLE vendas (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id  INT NOT NULL,
  data_venda  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total       DECIMAL(10,2) NOT NULL DEFAULT 0,
  CONSTRAINT fk_vendas_cliente
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
);

-- -----------------------------------------------------
-- Itens da venda (liga vendas e produtos: relação N:N)
-- preco_unitario guarda o preço NA HORA da venda,
-- assim mudar o preço do produto depois não altera o histórico.
-- -----------------------------------------------------
CREATE TABLE itens_venda (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  venda_id        INT NOT NULL,
  produto_id      INT NOT NULL,
  quantidade      INT NOT NULL,
  preco_unitario  DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_itens_venda
    FOREIGN KEY (venda_id) REFERENCES vendas(id) ON DELETE CASCADE,
  CONSTRAINT fk_itens_produto
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

-- =====================================================
-- Dados de teste
-- (o usuário será criado pela API, via /auth/register,
--  porque o hash da senha precisa ser gerado pelo backend)
-- =====================================================

INSERT INTO clientes (nome, email, telefone, cep, endereco, cidade, estado) VALUES
  ('Maria Silva',  'maria@email.com',  '(71) 99999-1111', '40020-000', 'Rua A, 100', 'Salvador', 'BA'),
  ('João Santos',  'joao@email.com',   '(71) 99999-2222', '41820-000', 'Rua B, 200', 'Salvador', 'BA'),
  ('Ana Oliveira', 'ana@email.com',    '(71) 99999-3333', '42800-000', 'Rua C, 300', 'Camaçari', 'BA');

INSERT INTO produtos (nome, descricao, preco, estoque) VALUES
  ('Mouse sem fio',     'Mouse óptico 1600 DPI',        49.90, 30),
  ('Teclado mecânico',  'Teclado ABNT2 com switch azul', 189.90, 15),
  ('Monitor 24"',       'Monitor Full HD 75Hz',         799.00, 8);

INSERT INTO vendas (cliente_id, total) VALUES (1, 239.80);

INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES
  (1, 1, 1, 49.90),
  (1, 2, 1, 189.90);