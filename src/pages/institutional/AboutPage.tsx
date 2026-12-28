import { ABOUT_META_DESCRIPTION } from '@/lib/seo';
import InstitutionalLayout from './InstitutionalLayout';
import { FLAVIA_VALE_LINKEDIN } from '@/lib/authors';
import {
  aboutResponsibleName,
  aboutResponsibleText,
  aboutResponsibleTitle,
  contactEmail,
  contactMailto,
} from './content';

export default function AboutPage() {
  return (
    <InstitutionalLayout
      title="Quem somos nós"
      description={ABOUT_META_DESCRIPTION}
      canonical="https://www.cuponito.com.br/quem-somos"
      jsonLdRoute={{ type: 'about' }}
    >
      <p>
        O cuponito nasceu de uma frustração muito simples: a gente clicava num cupom, colava no carrinho e… nada. Expirado. Inválido. Já usado.
      </p>
      <p>
        Então resolvemos criar o que nós gostaríamos de encontrar: um lugar onde os cupons são atualizados todo dia, saem do ar quando vencem, e ficam organizados de um jeito que qualquer pessoa consiga usar: sem precisar de tutorial, sem cadastro, sem enrolação.
      </p>
      <p className="font-bold text-foreground">
        Somos um time pequeno com uma missão simples: se tem desconto bom no Brasil, o cuponito acha pra você.
      </p>

      <h2 className="pt-2 text-xl font-black text-foreground md:text-2xl">Cuponito e Espelha Grupos</h2>
      <p>
        O Cuponito é feito pela mesma equipe do{' '}
        <a
          href="https://espelhagrupos.com.br"
          className="font-bold text-[#ff5200] hover:underline"
        >
          Espelha Grupos
        </a>
        , software web brasileiro para afiliadas e admins de grupos de WhatsApp. O Espelha Grupos
        espelha ofertas de grupos e canais de origem para os seus grupos, troca cada link pelo seu
        código de afiliada (Shopee, Mercado Livre, Amazon, Magalu, SHEIN, AliExpress) e publica com
        filas, intervalos e histórico de envios. Teste grátis de 7 dias; Pro R$ 69 por 30 dias.
      </p>

      <h2 className="pt-2 text-xl font-black text-foreground md:text-2xl">{aboutResponsibleTitle}</h2>
      <p>
        <a href={FLAVIA_VALE_LINKEDIN} className="font-bold text-[#ff5200] hover:underline" rel="noopener">
          {aboutResponsibleName}
        </a>
        , {aboutResponsibleText}
      </p>
      <p>
        Contato:{' '}
        <a href={contactMailto} className="font-bold text-[#ff5200] hover:underline">
          {contactEmail}
        </a>
        .
      </p>
    </InstitutionalLayout>
  );
}
