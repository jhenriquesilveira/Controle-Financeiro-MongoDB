// Mostra apenas as categorias do tipo selecionado (receita ou despesa)
function filtrarCategoriasPorTipo(selectTipo, selectCategoria) {
    const tipo = selectTipo.value

    selectCategoria.querySelectorAll("option[data-tipo]").forEach(opcao => {
        const mostrar = tipo === "" || opcao.dataset.tipo === tipo
        opcao.hidden = !mostrar
        opcao.disabled = !mostrar
    })

    // Se a categoria escolhida não for do tipo atual, limpa a seleção
    const selecionada = selectCategoria.selectedOptions[0]
    if (selecionada && selecionada.disabled) {
        selectCategoria.value = ""
    }
}

const selectTipo = document.getElementById("tipo")
const selectCategoria = document.getElementById("categoria")

selectTipo.addEventListener("change", () => {
    filtrarCategoriasPorTipo(selectTipo, selectCategoria)
})

// Na página de edição, já filtra as categorias pelo tipo do lançamento
filtrarCategoriasPorTipo(selectTipo, selectCategoria)

document.querySelectorAll("[data-edit-lancamento]").forEach(botao => {
    botao.addEventListener("click", () => {
        const id = botao.dataset.editLancamento
        window.location.href = `/lancamentos/editar/${id}`
    })
})

document.querySelectorAll("[data-delete-lancamento]").forEach(botao => {
    botao.addEventListener("click", () => {
        excluirLancamento(botao.dataset.deleteLancamento)
    })
})

async function excluirLancamento(id) {
    if (!confirm("Deseja realmente excluir este lançamento?")) return

    const resposta = await fetch(`/lancamentos/excluir/${id}`, {
        method: "POST"
    })
    if (!resposta.ok) {
        alert(await resposta.text())
        return
    }
    window.location.href = "/lancamentos/lst"
}

// O botão "Novo Lançamento" só existe na tela de listagem
document.getElementById("btnNovoLancamento")?.addEventListener("click", () => {
    document.getElementById("formLancamento").reset()
    // Data de hoje no fuso local (valueAsDate usaria UTC e mostraria o dia seguinte à noite)
    const hoje = new Date()
    hoje.setMinutes(hoje.getMinutes() - hoje.getTimezoneOffset())
    document.getElementById("data").value = hoje.toISOString().substring(0, 10)
    filtrarCategoriasPorTipo(selectTipo, selectCategoria)
    //código para abrir o modal via programação
    const modalElemento = document.getElementById("modalLancamento")
    const modal = new bootstrap.Modal(modalElemento)
    modal.show()
})
