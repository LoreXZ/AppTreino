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

function abrirPerfil(perfil) {
  controller.perfil = perfil;
  if (perfil !== "Aluno") {
    abrirHome(perfil);
  } else {
    const t = gestao.treino(controller.usuario.email);
    $("nome-treino").textContent = t.nome;
    $("lista").replaceChildren(...t.exercicios.map((e) => el("li", `${e.nome} - ${e.series} x ${e.repeticoes}`)));
    $("iniciar").disabled = !t.exercicios.length;
    mostrar("treino");
  }
  const varios = controller.usuario.perfis.length > 1;
  document.querySelectorAll(".alternar").forEach((b) => (b.hidden = !varios));
}

function selecionarPerfil() {
  $("perfis").replaceChildren(...controller.usuario.perfis.map((p) => {
    const b = document.createElement("button");
    b.textContent = p;
    b.onclick = () => abrirPerfil(p);
    return b;
  }));
  mostrar("perfil");
}

function aoEnviar(id, acao) {
  $(id).addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const botao = ev.submitter;
    botao.disabled = true;
    try { await acao(ev.target); } finally { botao.disabled = false; }
  });
}

aoEnviar("form-login", async (form) => {
  $("aviso-login").textContent = "";
  if (!(await controller.entrar($("email").value, $("senha").value))) {
    $("erro-login").textContent = "E-mail ou senha incorretos.";
    return;
  }
  form.reset();
  $("erro-login").textContent = "";
  if (controller.usuario.perfis.length > 1) selecionarPerfil();
  else abrirPerfil(controller.usuario.perfis[0]);
});

function concluirNoLogin(form, erro, idErro, sucesso) {
  $(idErro).textContent = erro;
  if (erro) return;
  form.reset();
  $("aviso-login").textContent = sucesso;
  mostrar("login");
}

aoEnviar("form-cadastro", async (form) => {
  const erro = await controller.cadastrar($("cad-nome").value, $("cad-email").value, $("cad-senha").value, $("cad-objetivo").value);
  concluirNoLogin(form, erro, "erro-cadastro", "Cadastro realizado com sucesso.");
});

aoEnviar("form-recuperar", async (form) => {
  const erro = await controller.redefinir($("rec-email").value, $("rec-senha").value);
  concluirNoLogin(form, erro, "erro-recuperar", "Senha redefinida.");
});

document.querySelectorAll("[data-tela]").forEach((b) => (b.onclick = () => {
  if (b.dataset.tela === "login") controller.sair();
  else $("aviso-login").textContent = "";
  mostrar(b.dataset.tela);
}));
document.querySelectorAll(".alternar").forEach((b) => (b.onclick = selecionarPerfil));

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
    if (v) gestao.videos.push({ email: controller.usuario.email, exercicio: $("exercicio").textContent, url: URL.createObjectURL(v) });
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