import { useEffect, useState } from "react";
import api from "../services/api";
import Modal from "../components/Modal";
import { mensagemDeErro } from "../services/erros";
import { formatarMoeda } from "../services/formatar";
import { urlImagem } from "../services/imagens";

const FORM_VAZIO = { nome: "", descricao: "", preco: "", estoque: "0" };
const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp"];
const TAMANHO_MAXIMO = 2 * 1024 * 1024; // 2 MB, o mesmo limite da API

export default function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);
  const [arquivo, setArquivo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [erroForm, setErroForm] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      const { data } = await api.get("/api/produtos");
      setProdutos(data);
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

  function abrirNovo() {
    setEditandoId(null);
    setForm(FORM_VAZIO);
    setArquivo(null);
    setPreview(null);
    setErroForm("");
    setModalAberto(true);
  }

  function abrirEdicao(produto) {
    setEditandoId(produto.id);
    setForm({
      nome: produto.nome ?? "",
      descricao: produto.descricao ?? "",
      preco: String(produto.preco),
      estoque: String(produto.estoque),
    });
    setArquivo(null);
    setPreview(urlImagem(produto.imagemUrl)); // mostra a imagem atual
    setErroForm("");
    setModalAberto(true);
  }

  function alterarCampo(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  function escolherArquivo(e) {
    const escolhido = e.target.files[0];

    if (!escolhido) {
      return;
    }

    if (!TIPOS_ACEITOS.includes(escolhido.type)) {
      setErroForm("Use uma imagem JPG, PNG ou WEBP.");
      e.target.value = "";
      return;
    }

    if (escolhido.size > TAMANHO_MAXIMO) {
      setErroForm("A imagem deve ter no máximo 2 MB.");
      e.target.value = "";
      return;
    }

    setErroForm("");
    setArquivo(escolhido);
    setPreview(URL.createObjectURL(escolhido));
  }

  async function salvar(e) {
    e.preventDefault();
    setErroForm("");
    setSalvando(true);

    const dados = {
      nome: form.nome,
      descricao: form.descricao,
      preco: Number(form.preco),
      estoque: Number(form.estoque),
    };

    let produtoSalvo = false;

    try {
      let id = editandoId;

      if (id) {
        await api.put(`/api/produtos/${id}`, dados);
      } else {
        const resposta = await api.post("/api/produtos", dados);
        id = resposta.data.id;
        // se a imagem falhar, um novo "Salvar" edita este produto em vez de criar outro
        setEditandoId(id);
      }

      produtoSalvo = true;

      if (arquivo) {
        const formData = new FormData();
        formData.append("arquivo", arquivo); // o nome do campo precisa ser "arquivo"
        await api.post(`/api/produtos/${id}/imagem`, formData);
      }

      setModalAberto(false);
      await carregar();
    } catch (err) {
      const mensagem = mensagemDeErro(err);

      setErroForm(
        produtoSalvo ? `Produto salvo, mas a imagem falhou: ${mensagem}` : mensagem
      );

      if (produtoSalvo) {
        await carregar();
      }
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(produto) {
    if (!window.confirm(`Excluir o produto "${produto.nome}"?`)) {
      return;
    }

    try {
      await api.delete(`/api/produtos/${produto.id}`);
      setErro("");
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  return (
    <div>
      <div className="pagina-topo">
        <h2>Produtos</h2>
        <button className="btn" onClick={abrirNovo}>
          + Novo produto
        </button>
      </div>

      {erro && <div className="erro">{erro}</div>}

      <div className="card">
        {carregando ? (
          <p>Carregando...</p>
        ) : produtos.length === 0 ? (
          <p>Nenhum produto cadastrado.</p>
        ) : (
          <div className="tabela-wrapper">
            <table>
              <thead>
                <tr>
                  <th></th>
                  <th>Nome</th>
                  <th>Preço</th>
                  <th>Estoque</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {produtos.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {p.imagemUrl ? (
                        <img
                          className="miniatura"
                          src={urlImagem(p.imagemUrl)}
                          alt={p.nome}
                        />
                      ) : (
                        <div className="miniatura vazia">Sem foto</div>
                      )}
                    </td>
                    <td>{p.nome}</td>
                    <td>{formatarMoeda(p.preco)}</td>
                    <td className={p.estoque <= 5 ? "estoque-baixo" : ""}>
                      {p.estoque}
                    </td>
                    <td className="acoes">
                      <button className="btn-link" onClick={() => abrirEdicao(p)}>
                        Editar
                      </button>
                      <button className="btn-link perigo" onClick={() => excluir(p)}>
                        Excluir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAberto && (
        <Modal
          titulo={editandoId ? "Editar produto" : "Novo produto"}
          onFechar={() => setModalAberto(false)}
        >
          <form className="form-grid" onSubmit={salvar}>
            <label className="col-2">
              Nome *
              <input
                name="nome"
                value={form.nome}
                onChange={alterarCampo}
                maxLength={100}
                required
              />
            </label>

            <label className="col-2">
              Descrição
              <textarea
                name="descricao"
                value={form.descricao}
                onChange={alterarCampo}
                rows={3}
              />
            </label>

            <label>
              Preço (R$) *
              <input
                type="number"
                name="preco"
                value={form.preco}
                onChange={alterarCampo}
                step="0.01"
                min="0.01"
                required
              />
            </label>

            <label>
              Estoque *
              <input
                type="number"
                name="estoque"
                value={form.estoque}
                onChange={alterarCampo}
                step="1"
                min="0"
                required
              />
            </label>

            <div className="col-2">
              <label>
                Imagem
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={escolherArquivo}
                />
              </label>
              <small className="dica">JPG, PNG ou WEBP, até 2 MB.</small>

              {preview && (
                <img className="preview" src={preview} alt="Pré-visualização" />
              )}
            </div>

            {erroForm && <div className="erro col-2">{erroForm}</div>}

            <div className="form-acoes">
              <button
                type="button"
                className="btn-secundario"
                onClick={() => setModalAberto(false)}
              >
                Cancelar
              </button>
              <button className="btn" type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}