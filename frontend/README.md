# Sistema de Gestão

Sistema web para gestão de **clientes, produtos e vendas**, com autenticação, upload de imagens e dashboard de indicadores.

Trabalho da disciplina de Desenvolvimento de Sistemas, SENAI.
Autor: **Guilherme Senna**

## Funcionalidades

**Obrigatórias**

- Login com JWT (autenticação com token e rotas protegidas)
- Cadastro de clientes (listar, criar, editar e excluir)
- Cadastro de produtos (CRUD completo + upload de imagem)
- Tela de vendas (carrinho, total, baixa automática de estoque e histórico)
- Dashboard com gráficos e indicadores com dados reais
- Banco de dados MySQL

**Extras**

- Busca de CEP com a API ViaCEP no cadastro de clientes
- Exportação em PDF do relatório de vendas e do comprovante de cada venda

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | C#, .NET (ASP.NET Core Web API), Entity Framework Core, JWT, BCrypt |
| Frontend | React (Vite), React Router, Axios, Recharts, jsPDF |
| Banco de dados | MySQL |

## Estrutura do repositório

```
├── backend/     API em .NET
├── frontend/    aplicação React
├── SQL/         script de criação do banco e dados de teste
└── README.md
```

## Pré-requisitos

- [.NET SDK](https://dotnet.microsoft.com/download) (versão LTS)
- [Node.js](https://nodejs.org) (versão LTS)
- [MySQL Server](https://dev.mysql.com/downloads/mysql/) 8 e, de preferência, o MySQL Workbench
- Git

## Como rodar o projeto

### 1. Baixar o projeto

```
git clone https://github.com/GuilhermeS1227/SistemaGestao.git
cd SistemaGestao
```

### 2. Criar o banco de dados

Abra o MySQL Workbench, conecte na sua instância local, abra o arquivo `SQL/script.sql` e execute o script inteiro (ícone do raio).

> **Atenção:** o script começa com `DROP DATABASE`, então ele apaga e recria o banco `sistema_gestao` do zero.

Ele cria as tabelas e alguns clientes, produtos e uma venda de exemplo.

### 3. Configurar e rodar o backend

Dentro da pasta `backend`, configure a conexão com o banco e a chave do JWT. Essas informações ficam fora do repositório, nos *user secrets* do .NET:

```
cd backend
dotnet user-secrets set
 "ConnectionStrings:DefaultConnection" "server=localhost;port=3306;database=sistema_gestao;user=root;password=SUA_SENHA_DO_MYSQL"
dotnet user-secrets set "Jwt:Key" "escolha-uma-frase-com-no-minimo-32-caracteres"
```

Troque `SUA_SENHA_DO_MYSQL` pela senha do seu usuário `root` do MySQL.

Depois, rode a API:

```
dotnet run --urls "http://localhost:5200"
```

A API fica em `http://localhost:5200`. Na primeira execução, ela cria automaticamente o usuário de teste (veja a seção **Acesso**).

### 4. Rodar o frontend

Em **outro terminal**:

```
cd frontend
npm install
npm run dev
```

Abra no navegador: **http://localhost:5173**

> O endereço da API fica no arquivo `frontend/.env` (`VITE_API_URL=http://localhost:5200`). Se o arquivo não existir, o sistema usa esse mesmo endereço por padrão.

## Acesso

Usuário de teste, criado automaticamente pelo backend quando o banco está sem usuários:

| E-mail | Senha |
|---|---|
| `voce@email.com` | `123456` |

## Dados de demonstração para o dashboard (opcional)

O script `SQL/dados_demo.sql` apaga as vendas e cria vendas dos últimos dias, para os gráficos do dashboard ficarem preenchidos. Execute-o no Workbench depois do `script.sql`.

## Observações

- O backend usa a porta **5200** e o frontend a **5173**. O CORS da API libera apenas essa origem do frontend.
- As imagens dos produtos ficam na pasta `backend/uploads` (criada automaticamente e não versionada no Git).
- As senhas são salvas com hash BCrypt e as rotas da API (exceto login e cadastro de usuário) exigem token JWT.
- O token expira em 2 horas, e depois disso o sistema volta para a tela de login.
