const $ = (id) => document.getElementById(id);

function mostrar(tela) {
  document.querySelectorAll("section").forEach((s) => (s.hidden = s.id !== tela));
}

function atualizarExecucao() {
  const e = controller.atual();
  $("exercicio").textContent = e ? e.nome : "Todas as séries concluídas";
  $("progresso").textContent = `Séries: ${controller.series.length} de ${controller.total()}`;
  $("concluir").disabled = !e;
}

$("form-login").addEventListener("submit", (ev) => {
  ev.preventDefault();
  if (!controller.entrar($("email").value, $("senha").value)) {
    $("erro-login").textContent = "E-mail ou senha incorretos.";
    return;
  }
  if (controller.usuario.perfil !== "Aluno") {
    $("erro-login").textContent = "Telas deste perfil em construção.";
    return;
  }
  ev.target.reset();
  $("erro-login").textContent = "";
  $("nome-treino").textContent = db.treino.nome;
  $("lista").innerHTML = db.treino.exercicios
    .map((e) => `<li>${e.nome} - ${e.series} x ${e.repeticoes}</li>`).join("");
  mostrar("treino");
});

$("iniciar").onclick = () => {
  controller.iniciar();
  $("form-serie").reset();
  $("erro-serie").textContent = "";
  atualizarExecucao();
  mostrar("execucao");
};

$("form-serie").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const v = $("video").files[0];
  if (v && (!["video/mp4", "video/webm"].includes(v.type) || v.size > 50 * 1024 * 1024)) {
    $("erro-serie").textContent = "Vídeo deve ser MP4 ou WebM, com até 50 MB.";
    return;
  }
  const ok = controller.registrarSerie($("reps").value, $("carga").value);
  $("erro-serie").textContent = ok ? "" : "Informe números não negativos.";
  if (ok) {
    $("video").value = "";
    atualizarExecucao();
  }
});

$("finalizar").onclick = () => {
  if (controller.atual() && !confirm("Finalizar treino incompleto?")) return;
  if (!controller.finalizar()) {
    alert("Não foi possível salvar o treino. Tente novamente.");
    return;
  }
  $("res-series").textContent = `Séries: ${controller.series.length}`;
  $("res-volume").textContent = `Volume: ${controller.volume()} kg`;
  mostrar("resumo");
};

$("voltar").onclick = () => mostrar("treino");
$("sair").onclick = () => {
  controller.sair();
  mostrar("login");
};