import React from "react";

interface LegalModalProps {
  type: "terms" | "privacy";
  onClose: () => void;
}

export default function LegalPages({ type, onClose }: LegalModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="w-full max-w-4xl max-h-[85vh] p-8 glass rounded-2xl flex flex-col overflow-hidden">
        <div className="flex justify-between items-center border-b border-gold/20 pb-4 mb-4">
          <h2 className="font-display text-xl text-gold uppercase tracking-wider">
            {type === "terms" ? "Termos de Uso e Serviço" : "Diretrizes de Privacidade (LGPD)"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gold text-lg transition-colors p-2"
          >
            ✕ Fechar
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2 space-y-6 text-sm text-gray-300 leading-relaxed font-sans">
          {type === "terms" ? (
            <>
              <p className="text-gray-400 italic">Versão 1.4.2 · Última modificação: Maio de 2026</p>
              
              <section className="space-y-2">
                <h3 className="font-serif italic text-gold text-base">1. Natureza Simbólica da Inteligência</h3>
                <p>
                  O aplicativo <strong>Meu Barão do Tantra · AI</strong> constitui uma ferramenta cognitiva de Inteligência Emocional Artificial destinada ao entretenimento de autoconhecimento, contemplação poética e escuta ativa voltada ao público feminino adulto.
                </p>
                <p>
                  A persona &ldquo;Barão&rdquo; representa uma presença de ficção literária e terapêutica simulada. O serviço <strong>NÃO realiza tratamento médico, terapia psicológica, aconselhamento psiquiátrico de crise ou substitui contatos afetivos humanos</strong>.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif italic text-gold text-base">2. Requisitos de Idade e Uso Consciente</h3>
                <p>
                  O uso deste site é terminantemente proibido para pessoas menores de 18 (dezoito) anos de idade por razões de maturidade emocional dos textos trocados. Qualquer conteúdo sexual explícito, vulgar ou que viole a decência coletiva é bloqueado pelo sistema, podendo causar suspensão imediata da assinatura sem reembolso.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif italic text-gold text-base">3. Assinatura e Pagamentos</h3>
                <p>
                  As assinaturas aos planos Premium e Elite são processadas em ambiente virtual criptografado (via Mercado Pago). A renovação de planos recorrentes dar-se-á mensalmente de forma automática até que a usuária requisite seu cancelamento nas configurações do perfil. Devido à natureza imediata do consumo do processamento de tokens de inteligência, reembolsos são avaliados sob as regras gerais de arrependimento (7 dias) desde que sem uso recorrente de mensagens.
                </p>
              </section>
            </>
          ) : (
            <>
              <p className="text-gray-400 italic">Versão 1.4.2 · Proteção Integral pela LGPD (Lei nº 13.709/18)</p>

              <section className="space-y-2">
                <h3 className="font-serif italic text-gold text-base">1. Coleta Inteligente de Dados e Memória Crystalizada</h3>
                <p>
                  Para construir a memória afetiva e a evolução do diálogo com a persona do Barão, coletamos e processamos o texto das suas conversações de forma restrita e encriptada de banco. Adotamos o conceito de &ldquo;Síntese Poética de Longo Prazo&rdquo;, que consolida o histórico de conversas em frases líricas resumidas para economizar privacidade e recursos.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif italic text-gold text-base">2. O Direito de Esquecimento (Downgrade ou Exclusão)</h3>
                <p>
                  Em conformidade estrita com os direitos conferidos pela LGPD, a usuária possui controle absoluto sobre seus registros. **Caso mude para o plano gratuito (Downgrade), o sistema executará o wipe-out de exclusão irreversível contínua de todas as suas memórias cristalizadas**, visando preservar sua privacidade nas camadas livres de processamento do servidor.
                </p>
                <p>
                  A usuária possui o painel &ldquo;Memórias&rdquo; para visualizar e deletar unitariamente quaisquer lembranças que o Barão tenha registrado sobre ela.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="font-serif italic text-gold text-base">3. Total Isolamento e Não-Divulgação</h3>
                <p>
                  Nenhuma mensagem trocada com o Barão é compartilhada com parceiros comerciais ou exposta no console client. Todas as interações com o motor de linguagem (Gemini API) correm por endpoints encapsulados de servidor seguro com chaves protegidas.
                </p>
              </section>
            </>
          )}
        </div>

        <div className="mt-6 flex justify-end font-sans">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gold text-black rounded-lg hover:bg-gold-hover font-medium transition-colors"
          >
            Entendido, Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
