document.getElementById("btnNovaCategoria").addEventListener("click", () => {                   
        document.getElementById("formCategorias").reset()
        //código para abrir o modal via programação
        const modalElemento = document.getElementById("modalCategoria")
        const modal = new bootstrap.Modal(modalElemento)
        modal.show()
    });

document.querySelectorAll("[data-delete-categoria]").forEach(botao => {
    botao.addEventListener("click", () => {
        excluirCategoria(botao.dataset.deleteCategoria);
    })
})

document.querySelectorAll("[data-edit-categoria]").forEach(botao => {
    botao.addEventListener("click", () => {
        const id = botao.dataset.editCategoria
        window.location.href = `/categorias/editar/${id}`
    })
})

async function excluirCategoria(id) {
    if (!confirm("Deseja realmente excluir esta categoria?")) return;
   
    const resposta = await fetch(`/categorias/excluir/${id}`, {
        method: "POST"
    })
    if (!resposta.ok) {
        alert(await resposta.text())
        return
    }
    window.location.href = "/categorias/lst"
}