import http from 'node:http'
import { json } from './middlewares/json.js'
import { conectarBanco } from './database.js'
import { tratarRotas } from './routes.js'

const db = await conectarBanco()

const server = http.createServer(async (request, response) => {
  // CORS
  response.setHeader('Access-Control-Allow-Origin', '*')
  response.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type')

  // Preflight
  if (request.method === 'OPTIONS') {
    return response.writeHead(204).end()
  }

  await json(request, response)

  try {
    await tratarRotas(request, response, db)
  } catch (erro) {
    console.error(erro)
    response.writeHead(500).end(JSON.stringify({ erro: 'Erro interno do servidor.' }))
  }
})

server.listen(3333, () => {
  console.log('🚀 Servidor rodando em http://localhost:3333')
})
