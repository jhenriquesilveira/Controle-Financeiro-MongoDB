document.querySelectorAll(".icone-conta").forEach(icone => {
    icone.classList.add(obterIconeConta(icone.dataset.tipo))
})

document.getElementById("btnNovaConta").addEventListener("click", () => {
        document.getElementById("contaId").value = "";            
        document.getElementById("formConta").reset()
        //código para abrir o modal via programação
        const modalElemento = document.getElementById("modalCadastrarConta")
        const modal = new bootstrap.Modal(modalElemento)
        modal.show()
    });

function obterIconeConta(tipo) {
        const icones = {
            Corrente: "bi-bank",
            Poupanca: "bi-piggy-bank",
            Carteira: "bi-wallet2",
            Cartao: "bi-credit-card",
            Outro: "bi-wallet"
        };
        return icones[tipo] || "bi-wallet";
}

document.querySelectorAll("[data-delete-conta]").forEach(botao => {
    botao.addEventListener("click", () => {
        excluirConta(botao.dataset.deleteConta);
    })
})

document.querySelectorAll("[data-edit-conta]").forEach(botao => {
    botao.addEventListener("click", () => {
        const id = botao.dataset.editConta
        window.location.href = `/contas/editar/${id}`
    })
})

async function excluirConta(id) {
    if (!confirm("Deseja realmente excluir esta conta?")) return;
   
    const resposta = await fetch(`/contas/excluir/${id}`, {
        method: "POST"
    })
    if (!resposta.ok) {
        alert(await resposta.text())
        return
    }
    window.location.href = "/contas/lst"
}
