import mongoose from "mongoose"
const url = "mongodb+srv://josesilveirapl052_db_user:6qt6KZr731bd8GQM@cluster0.20lj8lh.mongodb.net/controle_financeiro"
const conexao = await mongoose.connect(url)
export default conexao