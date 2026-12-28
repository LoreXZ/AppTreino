const CHAVE = "apptreino";
const dadosIniciais = {
  usuarios: [
    { nome: "Ana Souza", email: "aluno@treino.com", senha: "12345678", perfil: "Aluno" },
    { nome: "Carlos Lima", email: "instrutor@treino.com", senha: "12345678", perfil: "Instrutor" },
    { nome: "Admin", email: "admin@treino.com", senha: "12345678", perfil: "Administrador" }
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