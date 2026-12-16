import api from "./api";

export function urlImagem(caminho) {
  return caminho ? `${api.defaults.baseURL}${caminho}` : null;
}