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
    const contas = await Conta.find()
    res.render("contas/lst", {contas})
})

// Cadastrar
app.post('/contas/salvar', async (req, res) => {    
        const {nome, tipo, saldoInicial} = req.body       

        await Conta.create({nome, tipo, saldoInicial})
        res.redirect("/contas/lst")  
})

//Excluir
app.post('/contas/excluir/:id', async (req, res) => {
    await Conta.findByIdAndDelete(req.params.id)
     res.sendStatus(200);
})

app.listen(PORT, ()=>{
    console.log(`Servidor rodando no endereço http://localhost:${PORT}`)
})