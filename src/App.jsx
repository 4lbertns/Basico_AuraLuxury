import { useState } from 'react'
import { ShoppingBag, Clock, RefreshCw } from 'lucide-react'
import { LOJA_TEMA } from './config/tema'
import {
  STUDIO_LOGO,
  WHATSAPP_NUMBER,
  AssinaturaGuard,
  UIProvider,
  useUI,
  useCatalogo,
  useCarrinho,
  formatarMoeda,
  PuxarAtualizar,
  EstadoVazio,
  ModalServico,
  CarrinhoSheet,
} from './core'

function fallbackImagem(e) {
  if (e.currentTarget.dataset.fbDone) return
  e.currentTarget.dataset.fbDone = '1'
  e.currentTarget.src = STUDIO_LOGO
}

function AuraLuxuryCatalogo() {
  const ui = useUI()
  const { categoriasVitrine, itensVitrine, adicionais, loading, erro, recarregar } = useCatalogo()
  const {
    itens: cartItems,
    setItens: setCartItems,
    totalItens,
    totalValor,
    adicionarAoCarrinho,
    removerItem,
    limparCarrinho,
    alterarQtdPrincipal,
    alterarOpcionalItem,
  } = useCarrinho(adicionais, ui?.avisar)

  const [categoriaAtiva, setCategoriaAtiva] = useState('Todos')
  const [modalItem, setModalItem] = useState(null)
  const [carrinhoAberto, setCarrinhoAberto] = useState(false)

  const categorias = ['Todos', ...new Set(categoriasVitrine.map((c) => c.nome))]
  const categoriaEfetiva = categorias.includes(categoriaAtiva) ? categoriaAtiva : 'Todos'

  const itensFiltrados =
    categoriaEfetiva === 'Todos'
      ? itensVitrine
      : itensVitrine.filter((item) => item.categoria === categoriaEfetiva)

  return (
    <div
      className="min-h-screen pb-28"
      style={{ backgroundColor: LOJA_TEMA.corFundo, color: LOJA_TEMA.corTexto }}
    >
      <PuxarAtualizar aoAtualizar={recarregar}>
        <header className="pt-12 pb-8 px-6 text-center max-w-2xl mx-auto border-b border-amber-900/10">
          <p
            className="text-[11px] font-semibold tracking-[0.3em] uppercase mb-3"
            style={{ color: LOJA_TEMA.corPrimaria }}
          >
            ✦ {LOJA_TEMA.badge} ✦
          </p>
          <h1 className="text-4xl sm:text-5xl font-serif font-medium tracking-tight mb-3">
            {LOJA_TEMA.brandName}
          </h1>
          <p className="text-sm opacity-75 italic font-serif max-w-md mx-auto">
            {LOJA_TEMA.slogan}
          </p>
          <div className="flex justify-center gap-4 mt-5 text-xs uppercase tracking-widest font-semibold">
            <a
              href={`https://instagram.com/${LOJA_TEMA.instagram.replace('@', '')}`}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 opacity-70 hover:opacity-100"
            >
              Instagram
            </a>
            <span>•</span>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(LOJA_TEMA.whatsappHeaderGreeting)}`}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 opacity-70 hover:opacity-100"
            >
              Agendamento Direto
            </a>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-5 mt-8">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full border-4 border-[#C5A059] border-t-transparent animate-spin" />
              <p className="text-xs font-serif italic opacity-70">Carregando procedimentos...</p>
            </div>
          ) : erro || itensVitrine.length === 0 ? (
            <EstadoVazio
              Icone={RefreshCw}
              titulo={erro ? 'Catálogo indisponível' : 'Nenhum procedimento disponível'}
              texto={erro || 'Nenhum serviço publicado no catálogo no momento.'}
              acaoRotulo="Atualizar catálogo"
              aoClicar={recarregar}
            />
          ) : (
            <>
              <div className="flex justify-center flex-wrap gap-6 border-b border-amber-900/10 pb-3 mb-6">
                {categorias.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoriaAtiva(cat)}
                    className={`text-xs uppercase tracking-widest pb-1 transition-all cursor-pointer ${
                      categoriaEfetiva === cat ? 'font-bold border-b-2' : 'opacity-50 hover:opacity-80'
                    }`}
                    style={{
                      borderColor: categoriaEfetiva === cat ? LOJA_TEMA.corPrimaria : 'transparent',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-amber-900/10">
                {itensFiltrados.map((item) => {
                  const inCart = cartItems
                    .filter((i) => i.produto?.id === item.id)
                    .reduce((acc, i) => acc + (i.quantidade || 1), 0)

                  return (
                    <div
                      key={item.id}
                      onClick={() => setModalItem(item)}
                      className="py-5 flex gap-4 sm:gap-6 items-center group cursor-pointer hover:bg-white/40 px-2 rounded-xl transition-colors"
                    >
                      <img
                        src={item.imagem || STUDIO_LOGO}
                        alt={item.titulo}
                        loading="lazy"
                        onError={fallbackImagem}
                        className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-lg shadow-xs shrink-0 group-hover:scale-105 transition-transform bg-[#F3ECE1]"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest opacity-60">
                          <span>{item.categoria}</span>
                          {item.duracao && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Clock size={10} /> {item.duracao}
                              </span>
                            </>
                          )}
                        </div>
                        <h3 className="text-lg sm:text-xl font-serif font-medium mt-0.5">
                          {item.titulo}
                        </h3>
                        <p className="text-xs opacity-70 line-clamp-2 mt-1">{item.descricao}</p>
                        <div className="flex items-center justify-between mt-3">
                          <span
                            className="text-base font-bold"
                            style={{ color: LOJA_TEMA.corPrimaria }}
                          >
                            R$ {formatarMoeda(item.preco)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              adicionarAoCarrinho(item, { quantidadePrincipal: 1, opcionais: {} })
                            }}
                            className="text-xs uppercase tracking-widest font-bold px-4 py-1.5 border rounded-full transition-colors cursor-pointer"
                            style={{
                              borderColor: LOJA_TEMA.corPrimaria,
                              color: inCart > 0 ? '#fff' : LOJA_TEMA.corPrimaria,
                              backgroundColor: inCart > 0 ? LOJA_TEMA.corPrimaria : 'transparent',
                            }}
                          >
                            {inCart > 0 ? `Selecionado (${inCart})` : 'Selecionar'}
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </main>
      </PuxarAtualizar>

      {totalItens > 0 ? (
        <div className="fixed bottom-6 inset-x-0 z-40 px-4 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => setCarrinhoAberto(true)}
            className="w-full py-4 px-6 rounded-2xl shadow-2xl flex items-center justify-between text-white font-bold cursor-pointer active:scale-95 transition-transform"
            style={{ backgroundColor: LOJA_TEMA.corPrimaria }}
          >
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-white/25 flex items-center justify-center text-xs font-black">
                {totalItens}
              </span>
              <span className="text-sm">Finalizar no WhatsApp</span>
            </div>
            <span className="text-sm font-black">R$ {formatarMoeda(totalValor)} →</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setCarrinhoAberto(true)}
          aria-label="Abrir Agendamento e Histórico"
          className="fixed bottom-6 right-6 z-40 p-3.5 rounded-full shadow-xl border-2 border-white text-white cursor-pointer hover:scale-110 active:scale-95 transition-all"
          style={{ backgroundColor: LOJA_TEMA.corPrimaria }}
        >
          <ShoppingBag className="w-6 h-6" />
        </button>
      )}

      {modalItem && (
        <ModalServico
          key={modalItem.id}
          produto={modalItem}
          opcionais={adicionais}
          onClose={() => setModalItem(null)}
          onConfirm={(dados) => adicionarAoCarrinho(modalItem, dados)}
        />
      )}

      {carrinhoAberto && (
        <CarrinhoSheet
          carr={() => setCarrinhoAberto(false)}
          itens={cartItems}
          setItens={setCartItems}
          opcionaisData={adicionais}
          removerItem={removerItem}
          limparCarrinho={limparCarrinho}
          alterarQtdPrincipal={alterarQtdPrincipal}
          alterarOpcionalItem={alterarOpcionalItem}
        />
      )}
    </div>
  )
}

export default function App() {
  return (
    <AssinaturaGuard>
      <UIProvider>
        <AuraLuxuryCatalogo />
      </UIProvider>
    </AssinaturaGuard>
  )
}
