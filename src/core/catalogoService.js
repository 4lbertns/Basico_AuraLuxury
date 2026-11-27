import { normalizarServico, ordenarPorOrdem } from './regrasCalculo'

// Catálogo estático (zero conexão com banco de dados) — edite aqui para personalizar por cliente.
const CATEGORIAS_ESTATICAS = [
  { id: 27, nome: 'Alongamentos', escolha: true, ordem: 0 },
  { id: 26, nome: 'Naturais', escolha: true, ordem: 1 },
  { id: 17, nome: 'Cuidados', escolha: true, ordem: 2 },
]

const SERVICOS_ESTATICOS = [
  {
    id: 25,
    categoria_id: 27,
    nome: 'Alongamento em Gel Moldado Clássico',
    descricao:
      'Extensão em gel estrutural de alta durabilidade com curvatura natural e acabamento acetinado de alta resistência.',
    valor: 140.0,
    img: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=800&auto=format&fit=crop&q=80',
    tipo: null,
    aceita_adicionais: false,
    ordem: 0,
  },
  {
    id: 26,
    categoria_id: 27,
    nome: 'Alongamento em Fibra de Vidro Slim',
    descricao:
      'Técnica ultrafina com alta aderência, resistência incomparável e estética translúcida natural.',
    valor: 160.0,
    img: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&auto=format&fit=crop&q=80',
    tipo: null,
    aceita_adicionais: false,
    ordem: 1,
  },
  {
    id: 29,
    categoria_id: 27,
    nome: 'Manutenção Premium com Reposição',
    descricao:
      'Nivelamento do crescimento, redefinição da curvatura C, troca de cor e finalização com top coat Diamond.',
    valor: 95.0,
    img: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=800&auto=format&fit=crop&q=80',
    tipo: null,
    aceita_adicionais: false,
    ordem: 2,
  },
  {
    id: 27,
    categoria_id: 26,
    nome: 'Blindagem Diamante com Banho de Gel',
    descricao:
      'Camada de proteção fortalecedora sobre a unha natural. Evita quebras e mantém o brilho espelhado por até 25 dias.',
    valor: 85.0,
    img: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=800&auto=format&fit=crop&q=80',
    tipo: null,
    aceita_adicionais: false,
    ordem: 0,
  },
  {
    id: 28,
    categoria_id: 17,
    nome: 'Spa dos Pés Regenerativo com Parafina Morna',
    descricao:
      'Esfoliação botânica, remoção de asperezas, imersão em óleos essenciais e hidratação profunda com meias térmicas.',
    valor: 95.0,
    img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=80',
    tipo: null,
    aceita_adicionais: false,
    ordem: 0,
  },
]

export async function carregarCatalogoTenant() {
  const categoriasOrdenadas = [...CATEGORIAS_ESTATICAS].sort(ordenarPorOrdem)
  const servicosOrdenados = [...SERVICOS_ESTATICOS].sort(ordenarPorOrdem)

  const categorias = categoriasOrdenadas.map((cat) => ({
    ...cat,
    servicos: servicosOrdenados
      .filter((s) => Number(s.categoria_id) === Number(cat.id))
      .map((s) => normalizarServico(s, cat.nome)),
  }))

  const categoriasVitrine = categorias.filter(
    (cat) => cat.escolha !== false && cat.servicos.length > 0
  )

  const adicionais = categorias
    .filter((cat) => cat.escolha === false)
    .flatMap((cat) => cat.servicos)

  const itensVitrine = categoriasVitrine.flatMap((cat) => cat.servicos)

  return {
    categorias,
    categoriasVitrine,
    adicionais,
    itensVitrine,
  }
}
