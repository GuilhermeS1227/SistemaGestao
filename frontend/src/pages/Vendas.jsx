import { useEffect, useState } from "react";
import api from "../services/api";
import Modal from "../components/Modal";
import { mensagemDeErro } from "../services/erros";
import { formatarMoeda, formatarDataHora } from "../services/formatar";
import { gerarPdfResumoVendas, gerarPdfComprovante } from "../services/pdf";

export default function Vendas() {
  // histórico
  const [vendas, setVendas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [detalhe, setDetalhe] = useState(null);

  // nova venda
  const [modalNovaAberto, setModalNovaAberto] = useState(false);
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [clienteId, setClienteId] = useState("");
  const [produtoId, setProdutoId] = useState("");
  const [quantidade, setQuantidade] = useState("1");
  const [carrinho, setCarrinho] = useState([]);
  const [erroForm, setErroForm] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      const { data } = await api.get("/api/vendas");
      setVendas(data);
      setErro("");
    } catch (err) {
      setErro(mensagemDeErro(err));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  async function abrirNova() {
    setSucesso("");
    setErroForm("");
    setClienteId("");
    setProdutoId("");
    setQuantidade("1");
    setCarrinho([]);
    setModalNovaAberto(true);

    // busca clientes e produtos agora, para o estoque estar atualizado
    try {
      const [resClientes, resProdutos] = await Promise.all([
        api.get("/api/clientes"),
        api.get("/api/produtos"),
      ]);

      setClientes(resClientes.data);
      setProdutos(resProdutos.data);
    } catch (err) {
      setErroForm(mensagemDeErro(err));
    }
  }

  function adicionarAoCarrinho() {
    setErroForm("");

    const produto = produtos.find((p) => p.id === Number(produtoId));
    const qtd = Number(quantidade);

    if (!produto) {
      setErroForm("Escolha um produto.");
      return;
    }

    if (!Number.isInteger(qtd) || qtd < 1) {
      setErroForm("Informe uma quantidade válida.");
      return;
    }

    const noCarrinho = carrinho.find((i) => i.produtoId === produto.id);
    const quantidadeTotal = (noCarrinho?.quantidade ?? 0) + qtd;

    if (quantidadeTotal > produto.estoque) {
      setErroForm(
        `Estoque insuficiente para "${produto.nome}". Disponível: ${produto.estoque}.`
      );
      return;
    }

    const item = {
      produtoId: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      quantidade: quantidadeTotal,
    };

    // se o produto já está no carrinho, atualiza a linha; senão, cria uma nova
    setCarrinho(
      noCarrinho
        ? carrinho.map((i) => (i.produtoId === produto.id ? item : i))
        : [...carrinho, item]
    );

    setProdutoId("");
    setQuantidade("1");
  }

  function removerDoCarrinho(id) {
    setCarrinho(carrinho.filter((i) => i.produtoId !== id));
  }

  // estado derivado: calculado a cada renderização, não é guardado
  const totalCarrinho = carrinho.reduce(
    (soma, i) => soma + i.preco * i.quantidade,
    0
  );

  async function finalizar() {
    if (!clienteId) {
      setErroForm("Escolha o cliente.");
      return;
    }

    if (carrinho.length === 0) {
      setErroForm("Adicione pelo menos um produto.");
      return;
    }

    setErroForm("");
    setSalvando(true);

    try {
      // só mandamos ids e quantidades: o preço quem define é a API
      await api.post("/api/vendas", {
        clienteId: Number(clienteId),
        itens: carrinho.map((i) => ({
          produtoId: i.produtoId,
          quantidade: i.quantidade,
        })),
      });

      setModalNovaAberto(false);
      setSucesso("Venda registrada com sucesso!");
      await carregar();
    } catch (err) {
      setErroForm(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  }

  const produtosDisponiveis = produtos.filter((p) => p.estoque > 0);

  return (
    <div>
            <div className="pagina-topo">
        <h2>Vendas</h2>
        <div className="topo-acoes">
          <button
            className="btn-secundario"
            onClick={() => gerarPdfResumoVendas(vendas)}
            disabled={vendas.length === 0}
          >
            Exportar PDF
          </button>
          <button className="btn" onClick={abrirNova}>
            + Nova venda
          </button>
        </div>
      </div>

      {erro && <div className="erro">{erro}</div>}
      {sucesso && <div className="sucesso">{sucesso}</div>}

      <div className="card">
        {carregando ? (
          <p>Carregando...</p>
        ) : vendas.length === 0 ? (
          <p>Nenhuma venda registrada.</p>
        ) : (
          <div className="tabela-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Data</th>
                  <th>Cliente</th>
                  <th>Itens</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {vendas.map((v) => (
                  <tr key={v.id}>
                    <td>#{v.id}</td>
                    <td>{formatarDataHora(v.dataVenda)}</td>
                    <td>{v.clienteNome}</td>
                    <td>{v.itens.length}</td>
                    <td>{formatarMoeda(v.total)}</td>
                    <td className="acoes">
                      <button className="btn-link" onClick={() => setDetalhe(v)}>
                        Detalhes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---------- detalhes de uma venda ---------- */}
      {detalhe && (
        <Modal titulo={`Venda #${detalhe.id}`} onFechar={() => setDetalhe(null)}>
          <p>
            <strong>Cliente:</strong> {detalhe.clienteNome}
            <br />
            <strong>Data:</strong> {formatarDataHora(detalhe.dataVenda)}
          </p>

          <div className="tabela-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Qtd</th>
                  <th>Preço</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {detalhe.itens.map((i) => (
                  <tr key={i.produtoId}>
                    <td>{i.produtoNome}</td>
                    <td>{i.quantidade}</td>
                    <td>{formatarMoeda(i.precoUnitario)}</td>
                    <td>{formatarMoeda(i.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="total-venda">Total: {formatarMoeda(detalhe.total)}</div>
        </Modal>
      )}

      {/* ---------- nova venda ---------- */}
      {modalNovaAberto && (
        <Modal
          titulo="Nova venda"
          largo
          onFechar={() => setModalNovaAberto(false)}
        >
          <label>
            Cliente *
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
              <option value="">Selecione...</option>
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                </option>
              ))}
            </select>
          </label>

          <div className="linha-adicionar">
            <label>
              Produto
              <select
                value={produtoId}
                onChange={(e) => setProdutoId(e.target.value)}
              >
                <option value="">Selecione...</option>
                {produtosDisponiveis.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome} — {formatarMoeda(p.preco)} (estoque: {p.estoque})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Qtd
              <input
                type="number"
                min="1"
                step="1"
                value={quantidade}
                onChange={(e) => setQuantidade(e.target.value)}
              />
            </label>

            <button type="button" className="btn" onClick={adicionarAoCarrinho}>
              Adicionar
            </button>
          </div>

          {carrinho.length === 0 ? (
            <p className="dica">Nenhum produto adicionado.</p>
          ) : (
            <div className="tabela-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Produto</th>
                    <th>Qtd</th>
                    <th>Preço</th>
                    <th>Subtotal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {carrinho.map((i) => (
                    <tr key={i.produtoId}>
                      <td>{i.nome}</td>
                      <td>{i.quantidade}</td>
                      <td>{formatarMoeda(i.preco)}</td>
                      <td>{formatarMoeda(i.preco * i.quantidade)}</td>
                      <td className="acoes">
                        <button
                          type="button"
                          className="btn-link perigo"
                          onClick={() => removerDoCarrinho(i.produtoId)}
                        >
                          Remover
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="total-venda">Total: {formatarMoeda(totalCarrinho)}</div>

          {erroForm && <div className="erro">{erroForm}</div>}

          <div className="form-acoes-linha">
            <button
              type="button"
              className="btn-secundario"
              onClick={() => gerarPdfComprovante(detalhe)}
            >
              Baixar comprovante (PDF)
            </button>
          </div>

          <div className="form-acoes-linha">
            <button
              type="button"
              className="btn-secundario"
              onClick={() => setModalNovaAberto(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="btn"
              onClick={finalizar}
              disabled={salvando}
            >
              {salvando ? "Finalizando..." : "Finalizar venda"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}