import { useEffect, useState } from 'react'
import './App.css'

const API = 'http://localhost:3333'
const formVazio = { titulo: '', descricao: '', solicitante: '', prioridade: 'Baixa' }
const PRIORIDADES = [
  { valor: 'Baixa', nome: 'Baixa' },
  { valor: 'Media', nome: 'Média' },
  { valor: 'Alta', nome: 'Alta' },
]
const nomePrioridade = p => (p === 'Media' ? 'Média' : p)

export default function App() {
  const [chamados, setChamados] = useState([])
  const [form, setForm] = useState(formVazio)
  const [editandoId, setEditandoId] = useState(null)
  const [detalhe, setDetalhe] = useState(null)
  const [erro, setErro] = useState('')
  const [sucesso, setSucesso] = useState('')

  async function requisitar(caminho, opcoes = {}) {
    try {
      const resp = await fetch(API + caminho, {
        headers: { 'Content-Type': 'application/json' },
        ...opcoes,
      })
      const dados = await resp.json()
      if (!resp.ok) throw new Error(dados.erro || `Erro ${resp.status}`)
      setErro('')
      return dados
    } catch (e) {
      setErro(e instanceof TypeError
        ? 'Não foi possível conectar ao servidor. Verifique se o backend está ligado na porta 3333.'
        : e.message)
      return null
    }
  }

  async function carregar() {
    const dados = await requisitar('/chamados')
    if (dados) setChamados(dados)
  }

  useEffect(() => { carregar() }, [])

  function avisar(msg) {
    setSucesso(msg)
    setTimeout(() => setSucesso(''), 2500)
  }

  async function salvar(e) {
    e.preventDefault()
    const metodo = editandoId ? 'PUT' : 'POST'
    const caminho = editandoId ? `/chamados/${editandoId}` : '/chamados'
    const dados = await requisitar(caminho, { method: metodo, body: JSON.stringify(form) })
    if (!dados) return
    avisar(editandoId ? 'Chamado atualizado.' : 'Chamado aberto.')
    cancelarEdicao()
    carregar()
  }

  async function verDetalhes(id) {
    const dados = await requisitar(`/chamados/${id}`)
    if (dados) setDetalhe(dados)
  }

  function editar(c) {
    setEditandoId(c.id)
    setForm({ titulo: c.titulo, descricao: c.descricao, solicitante: c.solicitante, prioridade: c.prioridade })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function cancelarEdicao() {
    setEditandoId(null)
    setForm(formVazio)
  }

  async function alternarStatus(id) {
    const dados = await requisitar(`/chamados/${id}/status`, { method: 'PATCH' })
    if (dados) carregar()
  }

  const total = chamados.length
  const abertos = chamados.filter(c => c.status === 'Aberto').length
  const resolvidos = chamados.filter(c => c.status === 'Resolvido').length

  return (
    <>
      <header className="topo">
        <div className="topo-conteudo">
          <div className="marca">
            <h1>Help Desk</h1>
            <p>Chamados de suporte técnico</p>
          </div>
          <div className="contadores">
            <div className="contador"><strong>{total}</strong><span>Total</span></div>
            <div className="contador destaque"><strong>{abertos}</strong><span>Abertos</span></div>
            <div className="contador"><strong>{resolvidos}</strong><span>Resolvidos</span></div>
          </div>
        </div>
      </header>

      <main className="principal">
        {erro && <div className="alerta erro" role="alert">{erro}</div>}
        {sucesso && <div className="alerta ok" role="status">{sucesso}</div>}

        <section className={editandoId ? 'bloco formulario editando' : 'bloco formulario'}>
          <h2>{editandoId ? 'Editar chamado' : 'Novo chamado'}</h2>
          <form onSubmit={salvar}>
            <label>Título
              <input placeholder="Ex.: Impressora não imprime" value={form.titulo}
                onChange={e => setForm({ ...form, titulo: e.target.value })} />
            </label>
            <label>Descrição
              <textarea rows={4} placeholder="O que está acontecendo?" value={form.descricao}
                onChange={e => setForm({ ...form, descricao: e.target.value })} />
            </label>
            <label>Solicitante
              <input placeholder="Nome de quem pediu" value={form.solicitante}
                onChange={e => setForm({ ...form, solicitante: e.target.value })} />
            </label>
            <label>Prioridade
              <select value={form.prioridade}
                onChange={e => setForm({ ...form, prioridade: e.target.value })}>
                {PRIORIDADES.map(p => <option key={p.valor} value={p.valor}>{p.nome}</option>)}
              </select>
            </label>
            <div className="botoes-form">
              <button type="submit" className="btn primario">
                {editandoId ? 'Salvar alterações' : 'Abrir chamado'}
              </button>
              {editandoId && (
                <button type="button" className="btn" onClick={cancelarEdicao}>Cancelar Edição</button>
              )}
            </div>
          </form>
        </section>

        <section className="bloco">
          <div className="lista-topo">
            <h2>Chamados</h2>
            <span>Mais recentes primeiro</span>
          </div>

          {chamados.length === 0 && (
            <p className="vazio">Nenhum chamado ainda. Use o formulário para abrir o primeiro.</p>
          )}

          <ul className="lista">
            {chamados.map(c => (
              <li key={c.id}
                className={`ticket ${c.prioridade.toLowerCase()} ${c.status === 'Resolvido' ? 'resolvido' : ''}`}>
                <div className="ticket-info">
                  <h3>{c.titulo}</h3>
                  <p>{c.solicitante}, em {new Date(c.criado_em).toLocaleDateString('pt-BR')}</p>
                  <div className="badges">
                    <span className={`badge p-${c.prioridade.toLowerCase()}`}>
                      Prioridade {nomePrioridade(c.prioridade)}
                    </span>
                    <span className={`badge s-${c.status.toLowerCase()}`}>{c.status}</span>
                  </div>
                </div>
                <div className="ticket-acoes">
                  <button className="btn" onClick={() => verDetalhes(c.id)}>Ver Detalhes</button>
                  <button className="btn" onClick={() => editar(c)}>Editar</button>
                  <button className={c.status === 'Aberto' ? 'btn concluir' : 'btn reabrir'}
                    onClick={() => alternarStatus(c.id)}>
                    {c.status === 'Aberto' ? 'Concluir' : 'Reabrir'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>

      {detalhe && (
        <div className="fundo-modal" onClick={() => setDetalhe(null)}>
          <div className="modal" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
            <div className="modal-topo">
              <h2>{detalhe.titulo}</h2>
            </div>
            <dl className="modal-corpo">
              <div><dt>Descrição</dt><dd>{detalhe.descricao}</dd></div>
              <div><dt>Solicitante</dt><dd>{detalhe.solicitante}</dd></div>
              <div><dt>Prioridade</dt><dd>{nomePrioridade(detalhe.prioridade)}</dd></div>
              <div><dt>Status</dt><dd>{detalhe.status}</dd></div>
              <div><dt>Aberto em</dt><dd>{new Date(detalhe.criado_em).toLocaleString('pt-BR')}</dd></div>
            </dl>
            <div className="modal-rodape">
              <button className="btn primario" onClick={() => setDetalhe(null)}>Fechar</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
