import { useState } from "react";
import api from "./services/api";

function App() {
  const [resultado, setResultado] = useState("");

  async function testar() {
    try {
      const login = await api.post("/api/auth/login", {
        email: "voce@email.com",
        senha: "123456",
      });

      localStorage.setItem("token", login.data.token);

      const clientes = await api.get("/api/clientes");
      setResultado(`Deu certo! ${clientes.data.length} clientes encontrados.`);
    } catch (erro) {
      setResultado("Erro: " + erro.message);
      console.error(erro);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <h1>Teste de conexão</h1>
      <button onClick={testar}>Testar API</button>
      <p>{resultado}</p>
    </div>
  );
}

export default App;