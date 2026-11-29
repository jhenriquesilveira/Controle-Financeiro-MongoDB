import express from "express"
import Conta from "./models/contas.js"
//import Instrumento from "./models/instrumento.js"

const app = express()
app.use(express.urlencoded({extended: true}))
app.set('view engine', 'ejs')
app.set("views", "./views")
app.use(express.static("public"))
const PORT = 3000

app.get('/', (req,res)=>{
    res.render("index")
})

//rotas para CONTAS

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

app.listen(PORT, ()=>{
    console.log(`Servidor rodando no endereço http://localhost:${PORT}`)
})