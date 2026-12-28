// Controller: regras de negócio, sem acesso ao HTML
const controller = {
  usuario: null,
  series: [],
  perfil: null,
  async hash(texto) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
    return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
  },
  buscar(email) { return db.usuarios.find((u) => u.email === email.trim().toLowerCase()); },
  async entrar(email, senha) {
    const h = await this.hash(senha);
    const u = this.buscar(email);
    this.usuario = u && u.senha === h && !u.inativo ? u : null;
    this.perfil = null;
    return this.usuario !== null;
  },
  validarSenha(email, senha) {
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || senha.length < 8) return "E-mail inválido ou senha com menos de 8 caracteres.";
    return "";
  },
  async cadastrar(nome, email, senha, objetivo) {
    if (![nome, email, senha, objetivo].every((x) => x.trim())) return "Preencha todos os campos.";
    const erro = this.validarSenha(email, senha);
    if (erro) return erro;
    const hash = await this.hash(senha);
    if (this.buscar(email)) return "E-mail já em uso.";
    db.usuarios.push({ nome: nome.trim(), email: email.trim().toLowerCase(), senha: hash, objetivo: objetivo.trim(), perfis: ["Aluno"] });
    if (salvar()) return "";
    db.usuarios.pop();
    return "Erro ao salvar. Tente novamente.";
  },
  async redefinir(email, senha) {
    const erro = this.validarSenha(email, senha);
    if (erro) return erro;
    const u = this.buscar(email);
    if (!u) return "E-mail não cadastrado.";
    const antiga = u.senha;
    u.senha = await this.hash(senha);
    if (salvar()) return "";
    u.senha = antiga;
    return "Erro ao salvar. Tente novamente.";
  },
  sair() { this.usuario = null; this.perfil = null; },
  iniciar() { this.series = []; },
  registrarSerie(reps, carga) {
    const r = Number(reps.trim());
    const c = Number(carga.trim().replace(",", "."));
    if (!reps.trim() || !carga.trim() || !Number.isInteger(r) || r < 0 || !Number.isFinite(c) || c < 0) return false;
    this.series.push({ repeticoes: r, carga: c });
    return true;
  },
  total() { return gestao.treino(this.usuario.email).exercicios.reduce((t, e) => t + e.series, 0); },
  atual() {
    let n = this.series.length;
    for (const e of gestao.treino(this.usuario.email).exercicios) {
      if (n < e.series) return e;
      n -= e.series;
    }
    return null;
  },
  volume() { return this.series.reduce((t, s) => t + s.repeticoes * s.carga, 0); },
  finalizar() {
    db.sessoes.push({ email: this.usuario.email, data: new Date().toISOString(), series: this.series, volume: this.volume() });
    if (salvar()) return true;
    db.sessoes.pop();
    return false;
  }
};