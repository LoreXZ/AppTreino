db.catalogo ||= [["Supino reto", "Peito"], ["Crucifixo", "Peito"], ["Tríceps corda", "Tríceps"], ["Remada curvada", "Costas"], ["Agachamento", "Pernas"]]
  .map(([nome, grupo]) => ({ nome, grupo, descricao: "" }));
db.planos ||= {};
db.comentarios ||= {};
const ana = db.usuarios.find((u) => u.email === "aluno@treino.com");
if (ana && ana.instrutor === undefined) ana.instrutor = "instrutor@treino.com";
salvar();

const gestao = {
  videos: [],
  treino(email) { return db.planos[email] || db.treino; },
  alunos() {
    const eu = controller.usuario.email;
    return db.usuarios.filter((u) => u.perfis.includes("Aluno") && u.email !== eu && (!u.instrutor || u.instrutor === eu));
  },
  sessoes(email) { return db.sessoes.filter((s) => s.email === email); },
  adicionar(email, nome, series, repeticoes) {
    if (![series, repeticoes].every((n) => Number.isInteger(n) && n > 0 && n <= 100)) return "Séries e repetições: números de 1 a 100.";
    db.planos[email] ||= structuredClone(db.treino);
    db.planos[email].exercicios.push({ nome, series, repeticoes });
    return salvar() ? "" : "Erro ao salvar.";
  },
  remover(email, i) {
    db.planos[email] ||= structuredClone(db.treino);
    db.planos[email].exercicios.splice(i, 1);
    salvar();
  },
  exercicio(antigo, nome, grupo, descricao) {
    if (!nome.trim() || !grupo.trim()) return "Informe nome e grupo muscular.";
    const dados = { nome: nome.trim(), grupo: grupo.trim(), descricao };
    if (antigo) Object.assign(antigo, dados);
    else db.catalogo.push(dados);
    return salvar() ? "" : "Erro ao salvar.";
  },
  medir(peso, cintura) {
    const p = Number(peso.replace(",", ".")), c = Number(cintura.replace(",", "."));
    if (!(p > 0 && p < 500 && c > 0 && c < 300)) return "Informe peso e cintura válidos.";
    (controller.usuario.medidas ||= []).push({ data: new Date().toISOString(), peso: p, cintura: c });
    return salvar() ? "" : "Erro ao salvar.";
  }
};