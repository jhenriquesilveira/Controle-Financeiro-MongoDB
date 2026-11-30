import express from "express"
import Conta from "./models/contas.js"
import Categoria from "./models/categorias.js"
import Lancamento from "./models/lancamentos.js"

const app = express()
app.use(express.urlencoded({extended: true}))
app.set('view engine', 'ejs')
app.set("views", "./views")
app.use(express.static("public"))
const PORT = 3000

app.get('/', (req,res)=>{
    res.render("index")
})

//--------------------------------------------------------------------------------------------
//rotas para CONTAS
//--------------------------------------------------------------------------------------------

//listar
app.get('/contas/lst', async (req, res)=>{
    const tipo = req.query.tipo || ''
    const filtro = tipo ? { tipo } : {}
    const contas = await Conta.find(filtro)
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
    await Categoria.findByIdAndDelete(req.params.id)
     res.sendStatus(200);
})

//--------------------------------------------------------------------------------------------
//rotas para LANÇAMENTOS
//--------------------------------------------------------------------------------------------

//listar
app.get('/lancamentos/lst', async (req, res)=>{
    const lancamentos = await Lancamento.find()
        .populate("categoria")
        .populate("conta")
        .sort({ data: -1 })
    const contas = await Conta.find().sort({ nome: 1 })
    const categorias = await Categoria.find()
        .collation({ locale: "pt", strength: 1 })
        .sort({ nome: 1 })
    res.render('lancamentos/lst', { lancamentos, contas, categorias })
})

// Cadastrar
app.post('/lancamentos/salvar', async (req, res) => {
    const { descricao, valor, tipo, data, categoria, conta, observacao } = req.body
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
    res.render('lancamentos/editar', { lancamento, contas, categorias })
})

app.post('/lancamentos/atualizar/:id', async (req, res) => {
    const { descricao, valor, tipo, data, categoria, conta, observacao } = req.body
    await Lancamento.findByIdAndUpdate(req.params.id,
        { descricao, valor, tipo, data, categoria, conta, observacao },
        { runValidators: true })
    res.redirect('/lancamentos/lst')
})

//Excluir
app.post('/lancamentos/excluir/:id', async (req, res) => {
    await Lancamento.findByIdAndDelete(req.params.id)
    res.sendStatus(200)
})

app.listen(PORT, ()=>{
    console.log(`Servidor rodando no endereço http://localhost:${PORT}`)
})