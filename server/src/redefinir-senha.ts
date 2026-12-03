import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline/promises';
import { conectar } from './config.js';
import type { Db } from './db.js';
import { migrar } from './migrar.js';
import { gerarHash } from './senha.js';
import { encerrarSessoesDoUsuario } from './sessao.js';
import { NovaSenha } from './validacao.js';

/**
 * Senha provisória para uma conta que já existe, pelo servidor: o mesmo efeito da tela
 * de usuários (`PUT /usuarios/{id}/senha-provisoria`), para quando não há administrador
 * que consiga entrar. Troca obrigatória no próximo acesso e todas as sessões encerradas.
 */
export async function redefinirSenha(db: Db, d: { email: string; senha: string }) {
  NovaSenha.parse(d.senha);
  const hash = await gerarHash(d.senha);
  return db.transacao(async (tx) => {
    // `usuarios` e `sessoes` ficam fora do RLS: o e-mail é único em toda a base.
    const conta = (await tx.query<{ id: string; ativo: boolean }>(
      'SELECT id, ativo FROM usuarios WHERE lower(email) = lower($1) FOR UPDATE', [d.email],
    )).rows[0];
    if (!conta) throw new Error('conta não encontrada');
    // Reativar conta é decisão de administrador, não efeito colateral da troca de senha.
    if (!conta.ativo) throw new Error('conta desativada');
    await tx.query('UPDATE usuarios SET senha_hash = $2, trocar_senha = true WHERE id = $1', [conta.id, hash]);
    await encerrarSessoesDoUsuario(tx, conta.id);
    return { usuarioId: conta.id };
  });
}

// Uso: pnpm --filter @facilit-hub/server redefinir-senha (na imagem: node server/dist/redefinir-senha.js).
// Pergunta no terminal, como o criar-admin: senha nunca em argumento, arquivo nem log.
if (import.meta.url === `file://${process.argv[1]}`) {
  const rl = createInterface({ input: stdin, output: stdout });
  const email = await rl.question('E-mail da conta: ');
  const senha = await rl.question('Senha provisória (mín. 12): ');
  rl.close();
  const { db, fechar } = conectar();
  await migrar(db);
  await redefinirSenha(db, { email, senha });
  console.log('senha provisória definida; troca obrigatória no próximo acesso');
  await fechar();
}
