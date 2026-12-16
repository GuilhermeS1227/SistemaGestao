USE sistema_gestao;

-- Workbench bloqueia DELETE sem WHERE; desligamos só durante o script
SET SQL_SAFE_UPDATES = 0;

-- 1) APAGA TUDO (itens primeiro, depois as vendas)
DELETE FROM itens_venda;
DELETE FROM vendas;
ALTER TABLE itens_venda AUTO_INCREMENT = 1;
ALTER TABLE vendas AUTO_INCREMENT = 1;

-- 2) Venda de teste original (Maria Silva)
INSERT INTO vendas (cliente_id, total) VALUES (1, 239.80);
SET @v = LAST_INSERT_ID();
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 1, 1, 49.90);
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 2, 1, 189.90);

-- 3) Vendas de demonstração dos últimos dias
INSERT INTO vendas (cliente_id, data_venda, total) VALUES (1, DATE_SUB(NOW(), INTERVAL 6 DAY), 99.80);
SET @v = LAST_INSERT_ID();
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 1, 2, 49.90);

INSERT INTO vendas (cliente_id, data_venda, total) VALUES (2, DATE_SUB(NOW(), INTERVAL 5 DAY), 799.00);
SET @v = LAST_INSERT_ID();
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 3, 1, 799.00);

INSERT INTO vendas (cliente_id, data_venda, total) VALUES (3, DATE_SUB(NOW(), INTERVAL 3 DAY), 239.80);
SET @v = LAST_INSERT_ID();
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 1, 1, 49.90);
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 2, 1, 189.90);

INSERT INTO vendas (cliente_id, data_venda, total) VALUES (1, DATE_SUB(NOW(), INTERVAL 2 DAY), 189.90);
SET @v = LAST_INSERT_ID();
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 2, 1, 189.90);

INSERT INTO vendas (cliente_id, data_venda, total) VALUES (2, DATE_SUB(NOW(), INTERVAL 1 DAY), 898.80);
SET @v = LAST_INSERT_ID();
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 1, 2, 49.90);
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 3, 1, 799.00);

INSERT INTO vendas (cliente_id, data_venda, total) VALUES (3, DATE_SUB(NOW(), INTERVAL 1 DAY), 49.90);
SET @v = LAST_INSERT_ID();
INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) VALUES (@v, 1, 1, 49.90);

SET SQL_SAFE_UPDATES = 1;

-- 4) Conferência: total e soma_itens precisam ser iguais em todas as linhas
SELECT v.id, v.data_venda, v.total, COALESCE(SUM(i.quantidade * i.preco_unitario), 0) AS soma_itens
FROM vendas v
LEFT JOIN itens_venda i ON i.venda_id = v.id
GROUP BY v.id, v.data_venda, v.total
ORDER BY v.id;

UPDATE produtos SET estoque = 30 WHERE id = 1;
UPDATE produtos SET estoque = 15 WHERE id = 2;
UPDATE produtos SET estoque = 8  WHERE id = 3;