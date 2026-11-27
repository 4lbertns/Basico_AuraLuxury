import { WHATSAPP_NUMBER, STORAGE_PREFIX } from './env'
import {
  PADRAO_CONFIG_AGENDA,
  calcularPrecoItem,
  calcularTotalCarrinho,
  formatarMoeda,
  validarItemCarrinho,
} from './regrasCalculo'

export async function buscarConfigAgenda() {
  return { ok: true, config: PADRAO_CONFIG_AGENDA }
}

export async function buscarDatasOcupadas() {
  return { ok: true, datas: [], mapa: {} }
}

const KEYS = (prefix = STORAGE_PREFIX) => ({
  carrinho: `${prefix}_wa_carrinho_itens`,
  nome: `${prefix}_wa_cliente_nome`,
  historico: `${prefix}_wa_historico_pedidos`,
})

export function carregarCarrinhoLocal(prefix = STORAGE_PREFIX) {
  try {
    const salvo = localStorage.getItem(KEYS(prefix).carrinho)
    const parsed = salvo ? JSON.parse(salvo) : []
    return Array.isArray(parsed) ? parsed.filter(validarItemCarrinho) : []
  } catch {
    return []
  }
}

export function salvarCarrinhoLocal(itens, prefix = STORAGE_PREFIX) {
  try {
    localStorage.setItem(KEYS(prefix).carrinho, JSON.stringify(itens || []))
  } catch (e) {
    console.error('Erro ao sincronizar carrinho no cache:', e)
  }
}

export function obterDadosClienteSalvos(prefix = STORAGE_PREFIX) {
  try {
    const k = KEYS(prefix)
    return {
      nome: localStorage.getItem(k.nome) || '',
      whatsapp: '',
    }
  } catch {
    return { nome: '', whatsapp: '' }
  }
}

export function obterHistoricoSalvo(prefix = STORAGE_PREFIX) {
  try {
    const salvo = JSON.parse(localStorage.getItem(KEYS(prefix).historico) || '[]')
    return Array.isArray(salvo) ? salvo : []
  } catch {
    return []
  }
}

export function prepararItensRepetirPedido(pedidoAnterior) {
  const listaItens = pedidoAnterior?.itensCompletos || pedidoAnterior?.itens
  if (!Array.isArray(listaItens) || listaItens.length === 0) {
    return { ok: false, erro: 'Este pedido não possui itens disponíveis.' }
  }

  const itensValidos = listaItens.filter(validarItemCarrinho)
  if (itensValidos.length === 0) {
    return {
      ok: false,
      erro: 'O formato deste pedido antigo não pôde ser recuperado. Adicione os itens pelo catálogo.',
    }
  }

  const base = Date.now()
  const itensClonados = itensValidos.map((it, idx) => ({
    ...it,
    idEscolha: base + idx + Math.random(),
  }))

  return { ok: true, itens: itensClonados }
}

export function montarMensagemWhatsAppDireto({
  nome,
  itens = [],
  opcionaisData = [],
  brandName = 'Aura Luxury Nail Design',
}) {
  const nomeLimpo = String(nome || '').trim()
  const linhasServicos = itens.map((it) => {
    const qtd = Number(it.quantidade) || 1
    const titulo = it.produto?.nome || it.produto?.titulo || 'Serviço'
    const valorItem = calcularPrecoItem(it, opcionaisData)
    const sufixoQtd = qtd > 1 ? ` (${qtd}x)` : ''
    return `• ${titulo}${sufixoQtd} — R$ ${formatarMoeda(valorItem)}`
  })

  const total = calcularTotalCarrinho(itens, opcionaisData)

  return [
    `Olá! ✨ Tudo bem?`,
    `Me chamo *${nomeLimpo}* e montei meu pedido pelo catálogo da *${brandName}*:`,
    '',
    ...linhasServicos,
    '',
    `*Valor total:* R$ ${formatarMoeda(total)}`,
    '',
    `Gostaria de verificar os horários disponíveis para agendar! 💅`,
  ].join('\n')
}

export async function enviarSolicitacaoAgendamento({
  whatsappDestino = WHATSAPP_NUMBER,
  brandName,
  storagePrefix = STORAGE_PREFIX,
  nome,
  honeypot = '',
  itens = [],
  opcionaisData = [],
  historicoAtual = [],
}) {
  if (honeypot) {
    return { ignoredBot: true }
  }

  const nomeLimpo = String(nome || '').trim()
  if (!nomeLimpo) {
    throw new Error('Por favor, informe seu nome.')
  }

  if (!Array.isArray(itens) || itens.length === 0) {
    throw new Error('Sua lista de serviços está vazia.')
  }

  const total = calcularTotalCarrinho(itens, opcionaisData)
  const k = KEYS(storagePrefix)

  try {
    localStorage.setItem(k.nome, nomeLimpo)
  } catch (e) {
    console.warn('Falha ao salvar nome local:', e)
  }

  const codigoFormatado = `#${String(Date.now()).slice(-4)}`
  const novoItemHist = {
    id: Date.now(),
    codigo: codigoFormatado,
    data: new Date().toISOString(),
    valor: total,
    itensCompletos: itens,
  }

  const historicoAtualizado = [
    novoItemHist,
    ...(historicoAtual || []).filter((h) => h.id !== novoItemHist.id),
  ].slice(0, 5)

  try {
    localStorage.setItem(k.historico, JSON.stringify(historicoAtualizado))
    localStorage.removeItem(k.carrinho)
  } catch (e) {
    console.warn('Falha ao atualizar histórico local:', e)
  }

  const mensagem = montarMensagemWhatsAppDireto({
    nome: nomeLimpo,
    itens,
    opcionaisData,
    brandName,
  })

  const numeroLimpo = String(whatsappDestino || '').replace(/\D/g, '')
  const whatsappUrl = `https://wa.me/${numeroLimpo}?text=${encodeURIComponent(mensagem)}`

  return {
    ignoredBot: false,
    codigoFormatado,
    historicoAtualizado,
    mensagem,
    whatsappUrl,
  }
}
