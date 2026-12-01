import { Router } from 'express';
import { listar, kpis, criar, atualizar, excluir } from '../controllers/movimentacaoController.ts';

const router = Router();

router.get('/', listar);
router.get('/kpis', kpis);
router.post('/', criar);
router.put('/:id', atualizar);
router.delete('/:id', excluir);

export default router;
