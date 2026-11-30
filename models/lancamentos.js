import conexao from "../config/conexao.js"
const LancamentoSchema = new conexao.Schema({
    descricao: { type: String, required: true, trim: true },
    valor: { type: Number, required: true, min: 0.01 },
    tipo: { type: String, required: true, enum: ["receita", "despesa"] },
    data: { type: Date, required: true },
    categoria: { type: conexao.Schema.Types.ObjectId, ref: "Categoria", required: true },
    conta: { type: conexao.Schema.Types.ObjectId, ref: "Conta", required: true },
    observacao: { type: String, trim: true, default: "" }
})
const Lancamento = conexao.model("Lancamento", LancamentoSchema)
export default Lancamento
