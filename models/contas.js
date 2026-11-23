import conexao from "../config/conexao.js"
const ContaSchema = new conexao.Schema({
    nome: { type: String, required: true },
    tipo: { type: String, required: true },
    saldoInicial: { type: Number, default: 0 }
})
const Conta = conexao.model("Conta", ContaSchema)
export default Conta