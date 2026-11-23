import { Storage } from "/js/storage.js"

configurarTema()

// Tema claro e escuro
function configurarTema() {

    const btnTema = document.getElementById("btnTema")
    const opcoesTema = document.querySelectorAll(".theme-option")

    if (!btnTema) return

    const temaSalvo = Storage.recuperar("tema", "light")

    aplicarTema(temaSalvo, btnTema, opcoesTema)

    opcoesTema.forEach(opcao => {

        opcao.addEventListener("click", () => {

            const novoTema = opcao.dataset.theme

            aplicarTema(novoTema, btnTema, opcoesTema)

            Storage.salvar("tema", novoTema)
        })
    })
}

function aplicarTema(tema, botao, opcoesTema) {

    document.documentElement.setAttribute("data-bs-theme", tema)

    atualizarBotaoTema(botao, tema)
}

function atualizarBotaoTema(botao, tema) {

    const icone = botao.querySelector("i")

    if (tema === "dark") {
        icone.className = "bi bi-moon-stars-fill text-white"
        botao.title = "Tema escuro"
    } else {
        icone.className = "bi bi-sun-fill text-white"
        botao.title = "Tema claro"
    }
}