export function mensagemDeErro(erro) {
  const data = erro.response?.data;

  if (data?.mensagem) {
    return data.mensagem;
  }

  if (data?.errors) {
    return Object.values(data.errors).flat().join(" ");
  }

  if (!erro.response) {
    return "Não foi possível conectar ao servidor.";
  }

  return "Não foi possível concluir a operação.";
}