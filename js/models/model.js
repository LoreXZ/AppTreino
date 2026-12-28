const CHAVE = "apptreino_v2";
const dadosIniciais = {
  usuarios: [
    { nome: "Ana Souza", email: "aluno@treino.com", senha: "ef797c8118f02dfb649607dd5d3f8c7623048c9c063d532cc95c5ed7a898a64f", perfis: ["Aluno"] },
    { nome: "Carlos Lima", email: "instrutor@treino.com", senha: "ef797c8118f02dfb649607dd5d3f8c7623048c9c063d532cc95c5ed7a898a64f", perfis: ["Instrutor", "Aluno"] },
    { nome: "Admin", email: "admin@treino.com", senha: "ef797c8118f02dfb649607dd5d3f8c7623048c9c063d532cc95c5ed7a898a64f", perfis: ["Administrador"] }
  ],
  treino: {
    nome: "Treino A: Peito e Tríceps",
    exercicios: [
      { nome: "Supino reto", series: 3, repeticoes: 10 },
      { nome: "Crucifixo", series: 3, repeticoes: 12 },
      { nome: "Tríceps corda", series: 3, repeticoes: 12 }
    ]
  },
  sessoes: []
};

function carregar() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) || structuredClone(dadosIniciais);
  } catch {
    return structuredClone(dadosIniciais);
  }
}

const db = carregar();

function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}
salvar();