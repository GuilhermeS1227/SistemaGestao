import { useEffect, useState } from "react";
import axios from "axios"; // NOVO: axios "puro", sem o token da nossa API
import api from "../services/api";
import Modal from "../components/Modal";
import { mensagemDeErro } from "../services/erros";

const FORM_VAZIO = {
  nome: "",
  email: "",
  telefone: "",
  cep: "",
  estado: "",
  endereco: "",
  cidade: "",
};

// NOVO: deixa só os números e coloca o hífen: 40020000 -> 40020-000
function formatarCep(valor) {
  const digitos = valor.replace(/\D/g, "").slice(0, 8);

  return digitos.length > 5
    ? `${digitos.slice(0, 5)}-${digitos.slice(5)}`
    : digitos;
}

export default function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [modalAberto, setModalAberto] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [form, setForm] = useState(FORM_VAZIO);
  const [erroForm, setErroForm] = useState("");
  const [salvando, setSalvando] = useState(false);

  const [buscandoCep, setBuscandoCep] = useState(false); // NOVO
  const [avisoCep, setAvisoCep] = useState(""); // NOVO

  async function carregar() {
    try {
      const { data } = await api.get("/api/clientes");
      setClientes(data);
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
    setErroForm("");
    setAvisoCep(""); // NOVO
    setModalAberto(true);
  }

  function abrirEdicao(cliente) {
    setEditandoId(cliente.id);
    setForm({
      nome: cliente.nome ?? "",
      email: cliente.email ?? "",
      telefone: cliente.telefone ?? "",
      cep: cliente.cep ?? "",
      estado: cliente.estado ?? "",
      endereco: cliente.endereco ?? "",
      cidade: cliente.cidade ?? "",
    });
    setErroForm("");
    setAvisoCep(""); // NOVO
    setModalAberto(true);
  }

  // NOVO: consulta a ViaCEP e preenche endereço, cidade e estado
  async function buscarCep(cep) {
    const digitos = cep.replace(/\D/g, "");

    setAvisoCep("");
    setBuscandoCep(true);

    try {
      // axios puro: NÃO use a instância "api", senão o token JWT iria para um site de terceiros
      const { data } = await axios.get(`https://viacep.com.br/ws/${digitos}/json/`);

      if (data.erro) {
        setAvisoCep("CEP não encontrado.");
        return;
      }

      // forma funcional: usa sempre o estado mais recente do formulário
      setForm((atual) => ({
        ...atual,
        endereco:
          [data.logradouro, data.bairro].filter(Boolean).join(" - ") ||
          atual.endereco,
        cidade: data.localidade || atual.cidade,
        estado: data.uf || atual.estado,
      }));
    } catch {
      setAvisoCep("Não foi possível consultar o CEP. Preencha manualmente.");
    } finally {
      setBuscandoCep(false);
    }
  }

  function alterarCampo(e) {
    const { name, value } = e.target;

    // NOVO: o CEP tem tratamento próprio (máscara + busca automática)
    if (name === "cep") {
      const cepFormatado = formatarCep(value);

      setForm({ ...form, cep: cepFormatado });
      setAvisoCep("");

      if (cepFormatado.length === 9) {
        buscarCep(cepFormatado);
      }

      return;
    }

    const valor = name === "estado" ? value.toUpperCase() : value;

    setForm({ ...form, [name]: valor });
  }

  async function salvar(e) {
    e.preventDefault();
    setErroForm("");
    setSalvando(true);

    try {
      if (editandoId) {
        await api.put(`/api/clientes/${editandoId}`, form);
      } else {
        await api.post("/api/clientes", form);
      }

      setModalAberto(false);
      await carregar();
    } catch (err) {
      setErroForm(mensagemDeErro(err));
    } finally {
      setSalvando(false);
    }
  }

  async function excluir(cliente) {
    if (!window.confirm(`Excluir o cliente "${cliente.nome}"?`)) {
      return;
    }

    try {
      await api.delete(`/api/clientes/${cliente.id}`);
      setErro("");
      await carregar();
    } catch (err) {
      setErro(mensagemDeErro(err));
    }
  }

  return (
    <div>
      <div className="pagina-topo">
        <h2>Clientes</h2>
        <button className="btn" onClick={abrirNovo}>
          + Novo cliente
        </button>
      </div>

      {erro && <div className="erro">{erro}</div>}

      <div className="card">
        {carregando ? (
          <p>Carregando...</p>
        ) : clientes.length === 0 ? (
          <p>Nenhum cliente cadastrado.</p>
        ) : (
          <div className="tabela-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>E-mail</th>
                  <th>Telefone</th>
                  <th>Cidade</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.id}>
                    <td>{c.nome}</td>
                    <td>{c.email}</td>
                    <td>{c.telefone}</td>
                    <td>
                      {c.cidade}
                      {c.estado ? `/${c.estado}` : ""}
                    </td>
                    <td className="acoes">
                      <button className="btn-link" onClick={() => abrirEdicao(c)}>
                        Editar
                      </button>
                      <button className="btn-link perigo" onClick={() => excluir(c)}>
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
          titulo={editandoId ? "Editar cliente" : "Novo cliente"}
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

            <label>
              E-mail
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={alterarCampo}
                maxLength={150}
              />
            </label>

            <label>
              Telefone
              <input
                name="telefone"
                value={form.telefone}
                onChange={alterarCampo}
                maxLength={20}
              />
            </label>

            <label>
              CEP
              <input
                name="cep"
                value={form.cep}
                onChange={alterarCampo}
                maxLength={9}
                placeholder="00000-000"
                inputMode="numeric"
              />
              {buscandoCep && <small className="dica">Buscando endereço...</small>}
              {avisoCep && <small className="aviso-cep">{avisoCep}</small>}
            </label>

            <label>
              Estado (UF)
              <input
                name="estado"
                value={form.estado}
                onChange={alterarCampo}
                maxLength={2}
              />
            </label>

            <label className="col-2">
              Endereço
              <input
                name="endereco"
                value={form.endereco}
                onChange={alterarCampo}
                maxLength={200}
              />
            </label>

            <label className="col-2">
              Cidade
              <input
                name="cidade"
                value={form.cidade}
                onChange={alterarCampo}
                maxLength={100}
              />
            </label>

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