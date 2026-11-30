import express from "express"
import mongoose from "mongoose"
import Conta from "./models/contas.js"
import Categoria from "./models/categorias.js"
import Lancamento from "./models/lancamentos.js"

const app = express()
app.use(express.urlencoded({extended: true}))
app.set('view engine', 'ejs')
app.set("views", "./views")
app.use(express.static("public"))
const PORT = 3000

// Saldo atual da conta = saldo inicial + receitas - despesas.
// "ignorarId" calcula o saldo sem um lançamento (usado na edição e na exclusão).
async function calcularSaldo(contaId, ignorarId = null) {
    const conta = await Conta.findById(contaId)
    if (!conta) return 0

    const filtro = { conta: contaId }
    if (ignorarId) filtro._id = { $ne: ignorarId }

    const lancamentos = await Lancamento.find(filtro)
    return lancamentos.reduce((saldo, lancamento) => {
        return lancamento.tipo === "receita" ? saldo + lancamento.valor : saldo - lancamento.valor
    }, conta.saldoInicial || 0)
}

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
}

app.get('/', async (req, res) => {
    const hoje = new Date()
    const primeiroMes = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() - 11, 1))
    const proximoMes = new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() + 1, 1))
    const meses = Array.from({ length: 12 }, (_, indice) =>
        new Date(Date.UTC(hoje.getUTCFullYear(), hoje.getUTCMonth() - 11 + indice, 1))
    )

    const totaisMensais = await Lancamento.aggregate([
        { $match: { data: { $gte: primeiroMes, $lt: proximoMes } } },
        {
            $group: {
                _id: {
                    mes: { $dateToString: { format: "%Y-%m", date: "$data", timezone: "UTC" } },
                    tipo: "$tipo"
                },
                total: { $sum: "$valor" }
            }
        }
    ])
    const totaisPorMes = new Map()
    for (const { _id, total } of totaisMensais) {
        const valores = totaisPorMes.get(_id.mes) || { receitas: 0, despesas: 0 }
        valores[_id.tipo === "receita" ? "receitas" : "despesas"] = total
        totaisPorMes.set(_id.mes, valores)
    }
    const chaveMesAtual = `${hoje.getUTCFullYear()}-${String(hoje.getUTCMonth() + 1).padStart(2, "0")}`
    const resumoMensal = totaisPorMes.get(chaveMesAtual) || { receitas: 0, despesas: 0 }
    const mesAtualLabel = hoje.toLocaleDateString("pt-BR", {
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    })

    const graficoMensal = {
        labels: meses.map(mes => mes.toLocaleDateString("pt-BR", {
            month: "short",
            year: "2-digit",
            timeZone: "UTC"
        })),
        receitas: [],
        despesas: [],
        saldo: []
    }
    for (const mes of meses) {
        const chave = `${mes.getUTCFullYear()}-${String(mes.getUTCMonth() + 1).padStart(2, "0")}`
        const valores = totaisPorMes.get(chave) || { receitas: 0, despesas: 0 }
        graficoMensal.receitas.push(valores.receitas)
        graficoMensal.despesas.push(valores.despesas)
        graficoMensal.saldo.push(valores.receitas - valores.despesas)
    }

    const categorias = await Categoria.find()
        .collation({ locale: "pt", strength: 1 })
        .sort({ nome: 1 })
        .lean()
    const contas = await Conta.find().sort({ nome: 1 }).lean()

    res.render("index", { graficoMensal, resumoMensal, mesAtualLabel, categorias, contas })
})

//--------------------------------------------------------------------------------------------
//rotas para CONTAS
//--------------------------------------------------------------------------------------------

//listar
app.get('/contas/lst', async (req, res)=>{
    const tipo = req.query.tipo || ''
    const filtro = tipo ? { tipo } : {}
    const contas = await Conta.find(filtro).lean()
    // Saldo atual de cada conta, calculado a partir dos lançamentos
    for (const conta of contas) {
        conta.saldoAtual = await calcularSaldo(conta._id)
    }
    res.render('contas/lst', {contas, tipoSelecionado: tipo})
})

// Cadastrar
app.post('/contas/salvar', async (req, res) => {    
        const {nome, tipo, saldoInicial} = req.body    
        await Conta.create({nome, tipo, saldoInicial})
        res.redirect("/contas/lst")  
})

// Atualizar
app.get('/contas/editar/:id', async (req, res) => {    
        const conta = await Conta.findById(req.params.id)
        res.render('contas/editar', { conta })
})

app.post('/contas/atualizar/:id', async (req, res) => {
    const { nome, tipo, saldoInicial } = req.body
    await Conta.findByIdAndUpdate(req.params.id, {nome, tipo, saldoInicial})
    res.redirect('/contas/lst')
})

//Excluir
app.post('/contas/excluir/:id', async (req, res) => {
    // Não permite excluir conta que possui lançamentos
    if (await Lancamento.exists({ conta: req.params.id })) {
        return res.status(400).send("Esta conta possui lançamentos e não pode ser excluída.")
    }
    await Conta.findByIdAndDelete(req.params.id)
     res.sendStatus(200);
})

//--------------------------------------------------------------------------------------------
//rotas para CATEGORIAS
//--------------------------------------------------------------------------------------------

//listar
app.get('/categorias/lst', async (req, res)=>{
    const tipo = req.query.tipo || ''
    const filtro = tipo ? { tipo } : {}
    const categorias = await Categoria.find(filtro)
        .collation({ locale: "pt", strength: 1 })
        .sort({ nome: 1 });
     res.render('categorias/lst', {categorias: categorias, tipoSelecionado: tipo});
})

// Cadastrar
app.post('/categorias/salvar', async (req, res) => {    
        const {nome, tipo} = req.body    
        await Categoria.create({nome, tipo})
        res.redirect("/categorias/lst")  
})

// Atualizar
app.get('/categorias/editar/:id', async (req, res) => {    
        const categoria = await Categoria.findById(req.params.id)
        res.render('categorias/editar', { categoria })
})

app.post('/categorias/atualizar/:id', async (req, res) => {
    const { nome, tipo } = req.body
    await Categoria.findByIdAndUpdate(req.params.id, {nome, tipo})
    res.redirect('/categorias/lst')
})

//Excluir
app.post('/categorias/excluir/:id', async (req, res) => {
    // Não permite excluir categoria que possui lançamentos
    if (await Lancamento.exists({ categoria: req.params.id })) {
        return res.status(400).send("Esta categoria possui lançamentos e não pode ser excluída.")
    }
    await Categoria.findByIdAndDelete(req.params.id)
     res.sendStatus(200);
})

//--------------------------------------------------------------------------------------------
//rotas para LANÇAMENTOS
//--------------------------------------------------------------------------------------------

//listar (com filtros)
app.get('/lancamentos/lst', async (req, res)=>{
    const filtros = {
        busca: (req.query.busca || '').trim(),
        tipo: req.query.tipo || '',
        categoria: req.query.categoria || '',
        conta: req.query.conta || '',
        mes: req.query.mes || ''
    }

    const filtro = {}
    // Pesquisa por texto na descrição ou na observação (sem diferenciar maiúsculas)
    if (filtros.busca) {
        const texto = filtros.busca.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        filtro.$or = [
            { descricao: { $regex: texto, $options: "i" } },
            { observacao: { $regex: texto, $options: "i" } }
        ]
    }
    if (filtros.tipo) filtro.tipo = filtros.tipo
    if (mongoose.isValidObjectId(filtros.categoria)) filtro.categoria = filtros.categoria
    if (mongoose.isValidObjectId(filtros.conta)) filtro.conta = filtros.conta
    // Mês/ano no formato AAAA-MM (vem do <input type="month">)
    if (/^\d{4}-\d{2}$/.test(filtros.mes)) {
        const [ano, mes] = filtros.mes.split("-").map(Number)
        filtro.data = {
            $gte: new Date(Date.UTC(ano, mes - 1, 1)),
            $lt: new Date(Date.UTC(ano, mes, 1))
        }
    }

    const lancamentos = await Lancamento.find(filtro)
        .populate("categoria")
        .populate("conta")
        .sort({ data: -1 })
    const contas = await Conta.find().sort({ nome: 1 })
    const categorias = await Categoria.find()
        .collation({ locale: "pt", strength: 1 })
        .sort({ nome: 1 })
    res.render('lancamentos/lst', { lancamentos, contas, categorias, filtros, erro: req.query.erro || '' })
})

// Cadastrar
app.post('/lancamentos/salvar', async (req, res) => {
    const { descricao, valor, tipo, data, categoria, conta, observacao } = req.body

    // Despesa não pode deixar a conta com saldo negativo
    if (tipo === "despesa") {
        const saldo = await calcularSaldo(conta)
        if (saldo < Number(valor)) {
            const erro = `Saldo insuficiente na conta. Saldo disponível: ${formatarMoeda(saldo)}.`
            return res.redirect(`/lancamentos/lst?erro=${encodeURIComponent(erro)}`)
        }
    }

    await Lancamento.create({ descricao, valor, tipo, data, categoria, conta, observacao })
    res.redirect("/lancamentos/lst")
})

// Atualizar
app.get('/lancamentos/editar/:id', async (req, res) => {
    const lancamento = await Lancamento.findById(req.params.id)
    const contas = await Conta.find().sort({ nome: 1 })
    const categorias = await Categoria.find()
        .collation({ locale: "pt", strength: 1 })
        .sort({ nome: 1 })
    res.render('lancamentos/editar', { lancamento, contas, categorias, erro: req.query.erro || '' })
})

app.post('/lancamentos/atualizar/:id', async (req, res) => {
    const { descricao, valor, tipo, data, categoria, conta, observacao } = req.body
    const anterior = await Lancamento.findById(req.params.id)
    if (!anterior) return res.redirect('/lancamentos/lst')
    const voltar = (erro) => res.redirect(`/lancamentos/editar/${req.params.id}?erro=${encodeURIComponent(erro)}`)

    // Saldo da conta sem este lançamento, somando o novo valor
    const saldoSemEle = await calcularSaldo(conta, req.params.id)
    const efeito = tipo === "receita" ? Number(valor) : -Number(valor)
    if (saldoSemEle + efeito < 0) {
        return voltar(`Saldo insuficiente na conta. Saldo disponível: ${formatarMoeda(saldoSemEle)}.`)
    }

    // Se mudou de conta, a conta antiga não pode ficar negativa
    if (String(anterior.conta) !== conta) {
        const saldoContaAntiga = await calcularSaldo(anterior.conta, req.params.id)
        if (saldoContaAntiga < 0) {
            return voltar("Não é possível mudar a conta: a conta de origem ficaria com saldo negativo.")
        }
    }

    await Lancamento.findByIdAndUpdate(req.params.id,
        { descricao, valor, tipo, data, categoria, conta, observacao },
        { runValidators: true })
    res.redirect('/lancamentos/lst')
})

//Excluir
app.post('/lancamentos/excluir/:id', async (req, res) => {
    // Excluir uma receita não pode deixar a conta com saldo negativo
    const lancamento = await Lancamento.findById(req.params.id)
    if (lancamento && lancamento.tipo === "receita") {
        const saldoSemEle = await calcularSaldo(lancamento.conta, lancamento._id)
        if (saldoSemEle < 0) {
            return res.status(400).send("Não é possível excluir esta receita: a conta ficaria com saldo negativo.")
        }
    }
    await Lancamento.findByIdAndDelete(req.params.id)
    res.sendStatus(200)
})

app.listen(PORT, ()=>{
    console.log(`Servidor rodando no endereço http://localhost:${PORT}`)
})