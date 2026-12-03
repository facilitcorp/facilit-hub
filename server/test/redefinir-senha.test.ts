import { describe, expect, it } from 'vitest';
import { criarUsuario } from '../src/criar-admin.js';
import { redefinirSenha } from '../src/redefinir-senha.js';
import { appDeTeste, entrarComo, ORIGEM, SENHA } from './apoio.js';

const NOVA = 'provisoria-nova-123';

describe('redefinir-senha (comando do servidor)', () => {
  it('define a provisória, obriga a troca e encerra as sessões abertas', async () => {
    const { app, db } = await appDeTeste();
    const { cookies } = await entrarComo(app, db, { email: 'ana@exemplo.com', papel: 'administrador' });

    await redefinirSenha(db, { email: 'ANA@exemplo.com', senha: NOVA });

    expect((await app.inject({ method: 'GET', url: '/api/sessao', cookies })).statusCode).toBe(401);
    const velha = await app.inject({ method: 'POST', url: '/api/sessao', headers: { origin: ORIGEM }, payload: { email: 'ana@exemplo.com', senha: SENHA } });
    expect(velha.statusCode).toBe(401);
    const nova = await app.inject({ method: 'POST', url: '/api/sessao', headers: { origin: ORIGEM }, payload: { email: 'ana@exemplo.com', senha: NOVA } });
    expect(nova.statusCode).toBe(200);
    expect(nova.json().usuario.trocarSenha).toBe(true);
  });

  it('recusa conta inexistente, conta desativada e senha curta sem mudar nada', async () => {
    const { db } = await appDeTeste();
    const { usuarioId } = await criarUsuario(db, {
      organizacao: 'Organização Exemplo', nome: 'Bia', email: 'bia@exemplo.com', senha: SENHA, papel: 'gestor',
    });
    await expect(redefinirSenha(db, { email: 'ninguem@exemplo.com', senha: NOVA })).rejects.toThrow('conta não encontrada');
    await expect(redefinirSenha(db, { email: 'bia@exemplo.com', senha: 'curta' })).rejects.toThrow();
    await db.query('UPDATE usuarios SET ativo = false WHERE id = $1', [usuarioId]);
    await expect(redefinirSenha(db, { email: 'bia@exemplo.com', senha: NOVA })).rejects.toThrow('conta desativada');
    const { rows } = await db.query<{ trocar_senha: boolean }>('SELECT trocar_senha FROM usuarios WHERE id = $1', [usuarioId]);
    expect(rows[0]!.trocar_senha).toBe(false);
  });
});
