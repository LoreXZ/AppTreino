// Controller: regras da tela, sem acesso ao HTML
const controller = {
  series: [],
  entrar(email, senha) { return email.includes("@") && senha.length >= 8; },
  iniciar() { this.series = []; },
  registrarSerie(reps, carga) {
    const r = Number(reps.trim());
    const c = Number(carga.trim().replace(",", "."));
    if (!reps.trim() || !carga.trim() || !Number.isInteger(r) || r < 0 || !Number.isFinite(c) || c < 0) return false;
    this.series.push({ repeticoes: r, carga: c });
    return true;
  },
  total() { return treino.exercicios.reduce((t, e) => t + e.series, 0); },
  atual() {
    let n = this.series.length;
    for (const e of treino.exercicios) {
      if (n < e.series) return e;
      n -= e.series;
    }
    return null;
  },
  volume() { return this.series.reduce((t, s) => t + s.repeticoes * s.carga, 0); }
};
