import { Storage } from "/js/storage.js"

configurarTema()
configurarCategoriasDashboard()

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

function configurarCategoriasDashboard() {
    const tipo = document.getElementById("dashTipo")
    const categoria = document.getElementById("dashCategoria")
    if (!tipo || !categoria) return

    const filtrarCategorias = () => {
        categoria.querySelectorAll("option[data-tipo]").forEach(opcao => {
            const mostrar = !tipo.value || opcao.dataset.tipo === tipo.value
            opcao.hidden = !mostrar
            opcao.disabled = !mostrar
        })

        if (categoria.selectedOptions[0]?.disabled) {
            categoria.value = ""
        }
    }

    tipo.addEventListener("change", filtrarCategorias)
    filtrarCategorias()
}