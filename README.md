# Sistema de Organização de Treino

Aplicação web para praticantes de musculação planejarem, executarem e
acompanharem seus treinos. Projeto da disciplina de Desenvolvimento de
Interface Gráfica (UEPB).

Professora: Laryssa Kellen Filgueira Milanez

## Integrantes
- Lorenna Vitoria Silva Gomes

## Tecnologias
- HTML5
- CSS3
- JavaScript
- localStorage (persistência dos dados no navegador)

## Como instalar e executar
1. Baixe o projeto: `git clone https://github.com/LoreXZ/AppTreino.git`
   (ou clique em **Code > Download ZIP** e descompacte).
2. Abra o arquivo `index.html` no navegador.
3. Entre com um dos usuários de teste.

Não é preciso instalar servidor nem dependências.

## Usuários de teste
| Perfil | E-mail | Senha |
|---|---|---|
| Aluno | aluno@treino.com | 12345678 |
| Instrutor (também aluno) | instrutor@treino.com | 12345678 |
| Administrador | admin@treino.com | 12345678 |

## Funcionalidades
- **Acesso:** login, cadastro, redefinição de senha e seleção de perfil
- **Aluno:** treino do dia, registro de séries e cargas, anexo de vídeo,
  resumo, histórico, evolução e medidas
- **Instrutor:** vínculo de alunos, ajuste de plano, análise de vídeos,
  comentários, treinos do dia e catálogo de exercícios
- **Administrador:** gestão de usuários e do catálogo de exercícios

## Limitações
- A redefinição de senha é simulada, sem envio de e-mail.
- Os dados ficam salvos apenas no navegador utilizado.
- Os vídeos são descartados ao recarregar a página.

## Estrutura (MVC)
```
index.html                    telas
css/estilo.css                estilos
js/models/model.js            Model: dados e persistência
js/controllers/controller.js  Controller: acesso e treino
js/controllers/gestao.js      Controller: planos, catálogo e medidas
js/views/view.js              View: acesso e treino
js/views/telas.js             View: histórico, instrutor e administrador
```

## Telas
![Login](screenshots/login.png)
![Meu Treino](screenshots/treino.png)
![Execução](screenshots/execucao.png)
![Resumo](screenshots/resumo.png)
![Instrutor](screenshots/instrutor.png)
![Administrador](screenshots/admin.png)

## Protótipo
[Protótipo navegável no Figma](https://www.figma.com/proto/Akx2sWOPk8ShNqxJlrfkZe/telas-app-treino?node-id=3-13&starting-point-node-id=3%3A13&page-id=1%3A16&scaling=min-zoom)
