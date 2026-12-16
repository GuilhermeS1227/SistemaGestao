import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../services/api";
import { mensagemDeErro } from "../services/erros";
import { formatarMoeda, formatarDiaMes } from "../services/formatar";

export default function Dashboard() {
  const [dados, setDados] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    // a função fica dentro do useEffect porque só é usada aqui
    async function carregar() {
      try {
        const { data } = await api.get("/api/dashboard");
        setDados(data);
      } catch (err) {
        setErro(mensagemDeErro(err));
      }
    }

    carregar();
  }, []);

  if (erro) {
    return <div className="erro">{erro}</div>;
  }

  if (!dados) {
    return <p>Carregando...</p>;
  }

  // acrescenta o texto "dd/mm" para mostrar no eixo do gráfico
  const vendasPorDia = dados.vendasPorDia.map((d) => ({
    ...d,
    dia: formatarDiaMes(d.data),
  }));

  const indicadores = [
    { titulo: "Faturamento total", valor: formatarMoeda(dados.faturamentoTotal) },
    { titulo: "Faturamento do mês", valor: formatarMoeda(dados.faturamentoMes) },
    { titulo: "Vendas realizadas", valor: dados.totalVendas },
    { titulo: "Clientes", valor: dados.totalClientes },
    { titulo: "Produtos", valor: dados.totalProdutos },
  ];

  return (
    <div>
      <div className="pagina-topo">
        <h2>Dashboard</h2>
      </div>

      <div className="cards-indicadores">
        {indicadores.map((i) => (
          <div className="indicador" key={i.titulo}>
            <span>{i.titulo}</span>
            <strong>{i.valor}</strong>
          </div>
        ))}
      </div>

      <div className="graficos">
        <div className="card">
          <h3>Vendas nos últimos 7 dias</h3>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={vendasPorDia}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dia" />
              <YAxis tickFormatter={(valor) => `R$ ${valor}`} />
              <Tooltip
                formatter={(valor) => formatarMoeda(valor)}
                labelFormatter={(rotulo) => `Dia ${rotulo}`}
              />
              <Bar
                dataKey="total"
                name="Total vendido"
                fill="#2563eb"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Produtos mais vendidos</h3>

          {dados.produtosMaisVendidos.length === 0 ? (
            <p>Ainda não há vendas.</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={dados.produtosMaisVendidos}
                layout="vertical"
                margin={{ left: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="nome" width={130} />
                <Tooltip />
                <Bar
                  dataKey="quantidadeVendida"
                  name="Quantidade vendida"
                  fill="#16a34a"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}