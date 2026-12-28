const controller = {
  usuario: null,
  series: [],
  entrar(email, senha) {
    this.usuario = db.usuarios.find((u) => u.email === email.trim().toLowerCase() && u.senha === senha) || null;
    return this.usuario !== null;
  },
  sair() { this.usuario = null; },
  iniciar() { this.series = []; },
  registrarSerie(reps, carga) {
    const r = Number(reps.trim());
    const c = Number(carga.trim().replace(",", "."));
    if (!reps.trim() || !carga.trim() || !Number.isInteger(r) || r < 0 || !Number.isFinite(c) || c < 0) return false;
    this.series.push({ repeticoes: r, carga: c });
    return true;
  },
  total() { return db.treino.exercicios.reduce((t, e) => t + e.series, 0); },
  atual() {
    let n = this.series.length;
    for (const e of db.treino.exercicios) {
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