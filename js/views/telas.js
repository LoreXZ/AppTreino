
function el(tag, texto = "", props = {}) {
  return Object.assign(document.createElement(tag), { textContent: texto }, props);
}
const botao = (texto, acao) => el("button", texto, { type: "button", onclick: acao });
const campo = (placeholder, value = "") => el("input", "", { placeholder, value });
const data = (iso) => new Date(iso).toLocaleDateString("pt-BR");

function pagina(titulo, voltar, ...itens) {
  $("extra").replaceChildren(el("h1", titulo), ...itens, botao("Voltar", voltar));
  mostrar("extra");
}
const inicio = () => abrirPerfil(controller.perfil);

function formulario(campos, rotulo, acao) {
  const erro = el("p", "", { className: "erro" });
  return [...campos, erro, botao(rotulo, () => { erro.textContent = acao() || ""; })];
}

function historico(aluno, voltar, extras = []) {
  const s = gestao.sessoes(aluno.email);
  const max = Math.max(1, ...s.map((x) => x.volume));
  const itens = s.flatMap((x) => [
    el("p", `${data(x.data)}: ${x.series.length} séries, ${x.volume} kg`),
    el("progress", "", { max, value: x.volume })
  ]);
  const notas = (db.comentarios[aluno.email] || []).map((c) => el("p", `Instrutor: ${c}`));
  pagina(`Histórico de ${aluno.nome}`, voltar, el("p", s.length ? `Treinos feitos: ${s.length}` : "Nenhum treino ainda."), ...itens, ...notas, ...extras);
}

function medidas() {
  const peso = campo("Peso (kg)"), cintura = campo("Cintura (cm)");
  const lista = (controller.usuario.medidas || []).map((m) => el("p", `${data(m.data)}: ${m.peso} kg, cintura ${m.cintura} cm`));
  pagina("Perfil e Medidas", inicio, el("p", controller.usuario.nome),
    ...formulario([peso, cintura], "Salvar", () => gestao.medir(peso.value, cintura.value) || medidas()), ...lista);
}

function alunos() {
  pagina("Lista de Alunos", inicio, ...gestao.alunos().map((a) => a.instrutor
    ? botao(a.nome, () => detalhe(a))
    : botao(`Vincular ${a.nome}`, () => { a.instrutor = controller.usuario.email; salvar(); alunos(); })));
}

function detalhe(a) {
  historico(a, alunos, [botao("Ajustar plano", () => plano(a)), botao("Vídeos", () => videos(a))]);
}

function plano(a) {
  const lista = gestao.treino(a.email).exercicios.map((e, i) =>
    botao(`Remover: ${e.nome} ${e.series} x ${e.repeticoes}`, () => { gestao.remover(a.email, i); plano(a); }));
  const nome = el("select");
  nome.append(...db.catalogo.map((e) => el("option", `${e.grupo} - ${e.nome}`, { value: e.nome })));
  const series = campo("Séries"), reps = campo("Repetições");
  pagina(`Plano de ${a.nome}`, () => detalhe(a), ...lista,
    ...formulario([nome, series, reps], "Adicionar exercício",
      () => gestao.adicionar(a.email, nome.value, Number(series.value), Number(reps.value)) || plano(a)));
}

function videos(a) {
  const itens = gestao.videos.filter((v) => v.email === a.email)
    .flatMap((v) => [el("p", v.exercicio), el("video", "", { src: v.url, controls: true })]);
  const texto = campo("Comentário");
  pagina("Análise de Vídeos", () => detalhe(a), ...(itens.length ? itens : [el("p", "Nenhum vídeo nesta sessão.")]),
    ...formulario([texto], "Enviar comentário", () => {
      if (!texto.value.trim()) return "Escreva um comentário.";
      (db.comentarios[a.email] ||= []).push(texto.value.trim());
      salvar();
      detalhe(a);
    }));
}

function treinosDoDia() {
  const dia = el("input", "", { type: "date", valueAsDate: new Date() });
  const lista = el("div");
  dia.onchange = () => lista.replaceChildren(...gestao.alunos().filter((a) => a.instrutor).map((a) => {
    const feito = gestao.sessoes(a.email).some((s) => new Date(s.data).toLocaleDateString("sv") === dia.value);
    return el("p", `${a.nome}: ${feito ? "concluído" : "previsto"} (${gestao.treino(a.email).nome})`);
  }));
  pagina("Treinos do Dia", inicio, dia, lista);
  dia.onchange();
}

function catalogo(editando) {
  const nome = campo("Nome", editando?.nome), grupo = campo("Grupo muscular", editando?.grupo), desc = campo("Descrição", editando?.descricao);
  const lista = db.catalogo.flatMap((e, i) => [
    el("p", `${e.nome} (${e.grupo}) ${e.descricao}`),
    botao("Editar", () => catalogo(e)),
    botao("Remover", () => { if (confirm(`Remover ${e.nome}?`)) { db.catalogo.splice(i, 1); salvar(); catalogo(); } })
  ]);
  pagina("Catálogo de Exercícios", inicio,
    ...formulario([nome, grupo, desc], "Salvar exercício",
      () => gestao.exercicio(editando, nome.value, grupo.value, desc.value) || catalogo()), ...lista);
}

function usuarios() {
  const lista = el("div"), filtro = campo("Filtrar por nome");
  filtro.oninput = () => lista.replaceChildren(...db.usuarios
    .filter((u) => u.nome.toLowerCase().includes(filtro.value.toLowerCase()))
    .flatMap((u) => {
      const itens = [el("p", `${u.nome}: ${u.perfis.join(", ")} (${u.inativo ? "inativo" : "ativo"})`)];
      if (u.perfis.includes("Administrador")) return itens;
      itens.push(botao(u.inativo ? "Ativar" : "Desativar", () => {
        if (confirm("Confirmar alteração?")) { u.inativo = !u.inativo; salvar(); filtro.oninput(); }
      }));
      const falta = ["Aluno", "Instrutor"].find((p) => !u.perfis.includes(p));
      if (falta) itens.push(botao(`Adicionar perfil ${falta}`, () => { u.perfis.push(falta); salvar(); filtro.oninput(); }));
      return itens;
    }));
  const nome = campo("Nome do instrutor"), email = campo("E-mail"), senha = el("input", "", { placeholder: "Senha", type: "password" });
  const criar = botao("Criar instrutor", async () => {
    const erro = await controller.cadastrar(nome.value, email.value, senha.value, "Instrutor");
    if (erro) return alert(erro);
    controller.buscar(email.value).perfis = ["Instrutor"];
    salvar();
    usuarios();
  });
  pagina("Administração de Usuários", inicio, filtro, lista, nome, email, senha, criar);
  filtro.oninput();
}

function abrirHome(perfil) {
  $("titulo-home").textContent = `Home do ${perfil}`;
  const menu = perfil === "Instrutor"
    ? [["Lista de Alunos", alunos], ["Treinos do Dia dos Alunos", treinosDoDia], ["Catálogo de Exercícios", () => catalogo()]]
    : [["Administração de Usuários", usuarios], ["Catálogo de Exercícios", () => catalogo()]];
  $("menu").replaceChildren(...menu.map(([t, f]) => botao(t, f)));
  mostrar("home");
}

$("ver-historico").onclick = () => historico(controller.usuario, inicio);
$("ver-medidas").onclick = medidas;