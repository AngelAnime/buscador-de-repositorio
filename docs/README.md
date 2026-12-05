# Buscador de Repositórios do GitHub

Aplicação web para buscar repositórios públicos no GitHub por palavra-chave e descobrir projetos populares.

## Visão geral

A interface permite pesquisar projetos em português ou inglês, ordenar os resultados pela quantidade de estrelas e abrir os repositórios em uma nova aba.

## Funcionalidades

- Busca por palavra-chave ao enviar o formulário ou pressionar **Enter**.
- Exibição de até 10 repositórios ordenados por estrelas.
- Cartões com autor, avatar, nome, descrição, linguagem principal e contagem de estrelas.
- Links para abrir o repositório pelo nome ou pelo avatar.
- Cancelamento automático de uma busca anterior quando uma nova pesquisa é iniciada.
- Estados visuais para busca inicial, carregamento, lista vazia, erro e limite de requisições.
- Contagem compacta de estrelas em português.
- Layout responsivo em tema escuro.
- Suporte a leitores de tela com regiões acessíveis e mensagens de estado.
- Respeito à preferência de movimento reduzido do usuário.

## Tecnologias

- HTML5 semântico
- CSS3 com tema escuro e layout responsivo
- JavaScript moderno, sem frameworks
- [GitHub REST API](https://docs.github.com/en/rest/search/search#search-repositories)
- Google Fonts para `DM Sans` e `Space Grotesk`

## Como executar

Não é necessário instalar dependências ou configurar variáveis de ambiente.

1. Clone o repositório:

```bash
git clone https://github.com/AngelAnime/buscador-de-repositorio.git
cd buscador-de-repositorio
```

2. Abra o arquivo `index.html` diretamente no navegador ou execute a pasta com uma extensão de servidor local, como Live Server.

## Como funciona

Ao enviar o formulário, o JavaScript monta uma requisição para a API de busca do GitHub:

```text
https://api.github.com/search/repositories?q=TERMO&sort=stars&per_page=10
```

A resposta é renderizada no navegador. Uma requisição em andamento é cancelada com `AbortController` antes de iniciar uma nova busca.

Caso o limite de requisições da API pública seja atingido, a interface informa que é necessário tentar novamente após alguns minutos.

## Estrutura do projeto

```text
.
├── assets/
│   ├── script.js
│   └── style.css
├── docs/
│   └── README.md
├── .gitignore
└── index.html
```

## Privacidade

Os termos pesquisados são enviados diretamente à API do GitHub. O projeto não possui servidor próprio, banco de dados, autenticação ou armazenamento de credenciais.
