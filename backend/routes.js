import { randomUUID } from 'node:crypto'

function enviar(response, status, dados) {
  return response.writeHead(status).end(JSON.stringify(dados))
}

export async function tratarRotas(request, response, db) {
  const { method } = request
  const url = request.url.split('?')[0]
  const partes = url.split('/') // ['', 'chamados', 'ID', 'status']
  const body = request.body ?? {}

  // 1. GET /chamados
  if (method === 'GET' && url === '/chamados') {
    const chamados = await db.all('SELECT * FROM chamados ORDER BY criado_em DESC')
    return enviar(response, 200, chamados)
  }

  // 3. POST /chamados
  if (method === 'POST' && url === '/chamados') {
    const { titulo, descricao, solicitante, prioridade } = body

    if (!titulo?.trim() || !descricao?.trim() || !solicitante?.trim() || !prioridade?.trim()) {
      return enviar(response, 400, {
        erro: 'Os campos titulo, descricao, solicitante e prioridade são obrigatórios.',
      })
    }

    const chamado = {
      id: randomUUID(),
      titulo: titulo.trim(),
      descricao: descricao.trim(),
      solicitante: solicitante.trim(),
      prioridade,
      status: 'Aberto',
      criado_em: new Date().toISOString(),
    }

    await db.run(
      `INSERT INTO chamados (id, titulo, descricao, solicitante, prioridade, status, criado_em)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [chamado.id, chamado.titulo, chamado.descricao, chamado.solicitante,
       chamado.prioridade, chamado.status, chamado.criado_em]
    )

    return enviar(response, 201, { mensagem: 'Chamado aberto com sucesso!', chamado })
  }

  // 5. PATCH /chamados/:id/status
  if (method === 'PATCH' && url.startsWith('/chamados/') && url.endsWith('/status') && partes.length === 4) {
    const id = partes[2]
    const chamado = await db.get('SELECT * FROM chamados WHERE id = ?', [id])

    if (!chamado) return enviar(response, 404, { erro: 'Chamado não encontrado.' })

    const novoStatus = ['Aberto', 'Resolvido'].includes(body.status)
      ? body.status
      : chamado.status === 'Aberto' ? 'Resolvido' : 'Aberto'

    await db.run('UPDATE chamados SET status = ? WHERE id = ?', [novoStatus, id])
    const atualizado = await db.get('SELECT * FROM chamados WHERE id = ?', [id])
    return enviar(response, 200, atualizado)
  }

  // Rotas com /chamados/:id
  if (url.startsWith('/chamados/') && partes.length === 3) {
    const id = partes[2]

    // 2. GET /chamados/:id
    if (method === 'GET') {
      const chamado = await db.get('SELECT * FROM chamados WHERE id = ?', [id])
      if (!chamado) return enviar(response, 404, { erro: 'Chamado não encontrado.' })
      return enviar(response, 200, chamado)
    }

    // 4. PUT /chamados/:id
    if (method === 'PUT') {
      const chamado = await db.get('SELECT * FROM chamados WHERE id = ?', [id])
      if (!chamado) return enviar(response, 404, { erro: 'Chamado não encontrado.' })

      const titulo = body.titulo ?? chamado.titulo
      const descricao = body.descricao ?? chamado.descricao
      const solicitante = body.solicitante ?? chamado.solicitante
      const prioridade = body.prioridade ?? chamado.prioridade

      await db.run(
        'UPDATE chamados SET titulo = ?, descricao = ?, solicitante = ?, prioridade = ? WHERE id = ?',
        [titulo, descricao, solicitante, prioridade, id]
      )

      const atualizado = await db.get('SELECT * FROM chamados WHERE id = ?', [id])
      return enviar(response, 200, atualizado)
    }
  }

  return enviar(response, 404, { erro: 'Rota não encontrada.' })
}
