import sqlite3 from 'sqlite3'
import { open } from 'sqlite'

export async function conectarBanco() {
  const db = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database,
  })

  await db.exec(`
    CREATE TABLE IF NOT EXISTS chamados (
      id TEXT PRIMARY KEY,
      titulo TEXT NOT NULL,
      descricao TEXT NOT NULL,
      solicitante TEXT NOT NULL,
      prioridade TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Aberto',
      criado_em TEXT NOT NULL
    )
  `)

  return db
}
