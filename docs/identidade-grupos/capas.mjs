// Capas dos grupos com o mascote Cuponito (cupom). Gera SVG; PNG sai pelo gerar.mjs.
// Área segura: o WhatsApp corta em círculo. Quadro 1000x1000, chão na altura 752.
export const PALETAS = {
  cuponito: { nome: 'Cores do Cuponito', fundo: '#FF4D00', luz: '#FF7A38', chao: '#C93A00', corpo: '#FFD166', sombra: '#F2B233', tinta: '#3A1503', luva: '#FFFFFF', texto: '#FFFFFF', a1: '#FFFFFF', a2: '#FFF0EB', a3: '#2B6CB0', destaque: '#FF4D00', bochecha: '#FF8A50', sapato: '#FFFFFF' },
  espelha: { nome: 'Cores do Espelha Grupos', fundo: '#7CC9A9', luz: '#A5DCC5', chao: '#2C7A5E', corpo: '#FCFEFD', sombra: '#D9CFEA', tinta: '#1F2D2A', luva: '#F6E8D8', texto: '#FFFFFF', a1: '#6F4FE8', a2: '#ECE7FA', a3: '#E8A45A', destaque: '#6F4FE8', bochecha: '#E8A45A', sapato: '#6F4FE8' },
};

const pct = (c, s = 1) => `<g transform="scale(${s})" stroke="${c}" fill="none" stroke-width="15" stroke-linecap="round"><path d="M24 -34L-24 34"/><circle cx="-25" cy="-21" r="13"/><circle cx="25" cy="21" r="13"/></g>`;

// Produtos: desenhados em volta de (0,0), ~270 de largura.
const ITENS = {
  tenis: (p) => `<g transform="rotate(-12)" stroke="${p.tinta}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-130 -62Q-104 -40 -78 -66L-60 -84Q-40 -30 14 -14L92 8Q138 22 136 62L-134 62Q-142 0 -130 -62Z" fill="${p.a1}"/>
    <path d="M-60 60Q-20 0 52 -3L92 8Q58 26 40 60Z" fill="${p.a3}"/>
    <path d="M-140 58H140Q144 96 112 96H-112Q-142 96 -140 58Z" fill="${p.a2}"/>
    <path d="M-34 -38L-10 -62M-6 -22L18 -46M24 -10L46 -32" fill="none"/></g>`,
  furadeira: (p) => `<g transform="rotate(-10)" stroke="${p.tinta}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">
    <path d="M92 -50H142" stroke-width="16"/><path d="M52 -80L96 -66V-34L52 -20Z" fill="${p.a2}"/>
    <path d="M-52 -18L-24 76H-84L-104 -30Z" fill="${p.tinta}"/>
    <path d="M-120 -92H34Q58 -92 58 -68V-32Q58 -8 34 -8H-84Q-126 -12 -126 -54Z" fill="${p.a3}"/>
    <path d="M-40 4Q-14 6 -20 30" fill="none"/><path d="M-116 72H-2V122H-116Z" fill="${p.a1}"/>
    <path d="M-74 -66H6M-74 -40H-22" stroke="${p.a1}"/></g>`,
  trator: (p) => `<g stroke="${p.tinta}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">
    <path d="M78 -34V-98" stroke-width="15"/><path d="M-84 -116H10L24 -34H-92Z" fill="${p.a2}"/><path d="M-102 -118H26" stroke-width="18"/>
    <path d="M-112 -36H108Q126 -36 126 -16V44H-112Z" fill="${p.a3}"/><path d="M60 -8H100M60 14H100"/>
    <circle cx="-58" cy="48" r="70" fill="${p.tinta}"/><circle cx="-58" cy="48" r="32" fill="${p.a1}"/>
    <circle cx="88" cy="74" r="44" fill="${p.tinta}"/><circle cx="88" cy="74" r="18" fill="${p.a1}"/></g>`,
  impressora: (p) => `<g stroke="${p.tinta}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-122 -118H122V122H-122Z" fill="${p.a1}"/><path d="M-90 -86H90V66H-90Z" fill="${p.tinta}"/>
    <path d="M-90 -52H90" stroke="${p.a2}" stroke-width="9"/><path d="M-26 -72H26V-34L6 -14H-6L-26 -34Z" fill="${p.a3}"/>
    <path d="M-44 60V20L0 0L44 20V60Z" fill="${p.corpo === p.a2 ? p.a3 : p.corpo}"/><path d="M-44 20L0 38L44 20M0 38V60" fill="none" stroke-width="8"/>
    <circle cx="82" cy="95" r="10" fill="${p.a3}" stroke-width="7"/><path d="M-90 95H20" stroke-width="9"/></g>`,
  osso: (p) => `<g stroke="${p.tinta}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">
    <g transform="translate(6 -48) rotate(-24)"><path d="M-62 -20H62C56 -62 112 -66 108 -26C134 -10 128 30 100 28C92 60 56 52 62 20H-62C-56 62 -112 66 -108 26C-134 10 -128 -30 -100 -28C-92 -60 -56 -52 -62 -20Z" fill="${p.a2}"/></g>
    <path d="M-112 34H112L134 118H-134Z" fill="${p.a3}"/><g fill="${p.a1}" stroke="none" transform="translate(0 80)"><ellipse cx="0" cy="12" rx="20" ry="15"/><circle cx="-24" cy="-8" r="9"/><circle cx="-8" cy="-19" r="9"/><circle cx="10" cy="-19" r="9"/><circle cx="25" cy="-8" r="9"/></g></g>`,
  sacola: (p) => `<g stroke="${p.tinta}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-48 -52V-84Q-48 -128 0 -128Q48 -128 48 -84V-52" fill="none" stroke-width="14"/>
    <path d="M-104 -62H104L118 118H-118Z" fill="${p.a1}"/><g transform="translate(0 32)">${pct(p.a1 === '#FFFFFF' ? p.destaque : '#FFFFFF', 1.35)}</g></g>`,
};

// Acessório na cabeça (topo do corpo = -190).
const CABECA = {
  faixa: (p) => `<path d="M-154 -150H154V-108H-154Z" fill="${p.a3}" stroke="${p.tinta}" stroke-width="9"/><path d="M-154 -129H154" stroke="${p.a1}" stroke-width="9"/>`,
  capacete: (p) => `<g stroke="${p.tinta}" stroke-width="10" stroke-linejoin="round"><path d="M-156 -160Q-150 -290 0 -290Q150 -290 156 -160Z" fill="${p.a1}"/><path d="M-30 -164V-300H30V-164Z" fill="${p.a3}"/><rect x="-178" y="-176" width="356" height="34" rx="17" fill="${p.a1}"/></g>`,
  palha: (p) => `<g stroke="${p.tinta}" stroke-width="10" stroke-linejoin="round"><path d="M-92 -172Q-104 -278 -38 -272Q0 -250 38 -272Q104 -278 92 -172Z" fill="#E9B45C"/><path d="M-96 -198H96V-168H-96Z" fill="${p.a3}"/><path d="M-204 -196Q-150 -164 0 -164Q150 -164 204 -196Q190 -128 0 -128Q-190 -128 -204 -196Z" fill="#E9B45C"/></g>`,
  oculos3d: (p) => `<g stroke="${p.tinta}" stroke-width="10" stroke-linejoin="round"><path d="M-154 -146H154" stroke-width="22"/><rect x="-100" y="-182" width="92" height="66" rx="24" fill="${p.a3}"/><rect x="8" y="-182" width="92" height="66" rx="24" fill="${p.a3}"/><path d="M-78 -160L-58 -168M30 -160L50 -168" stroke="#fff" stroke-linecap="round"/></g>`,
  orelhas: (p) => `<g stroke="${p.tinta}" stroke-width="10" stroke-linejoin="round" fill="#A8642F"><path d="M-104 -186Q-186 -236 -206 -150Q-214 -72 -170 -66Q-136 -72 -140 -146Z"/><path d="M104 -186Q186 -236 206 -150Q214 -72 170 -66Q136 -72 140 -146Z"/></g>`,
  nada: () => '',
};

export function mascote(p, cabeca = 'nada', { estrela = false } = {}) {
  // Corpo: cupom com picote dos lados (y=62) e serrilha no topo e na base.
  const corpo = 'M-150 -160Q-150 -190 -120 -190H120Q150 -190 150 -160V32A30 30 0 0 0 150 92V160Q150 190 120 190H-120Q-150 190 -150 160V92A30 30 0 0 0 -150 32V-160Z';
  const olho = (x) => estrela
    ? `<path transform="translate(${x} -52) scale(1.15)" d="M0 -46L13 -16L46 -13L21 8L29 40L0 23L-29 40L-21 8L-46 -13L-13 -16Z" fill="${p.destaque}" stroke="${p.tinta}" stroke-width="8" stroke-linejoin="round"/><path d="M${x - 14} -56L${x - 4} -70" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="-52" rx="27" ry="37" fill="${p.tinta}"/><circle cx="${x + 9}" cy="-66" r="11" fill="#fff"/><circle cx="${x - 8}" cy="-36" r="5" fill="#fff"/>`;
  return `<g stroke-linecap="round" stroke-linejoin="round">
    <g stroke="${p.tinta}" fill="none" stroke-width="24"><path d="M-62 185V244M62 185V244"/><path d="M-148 -2Q-206 -14 -204 -76"/></g>
    <g fill="${p.sapato}" stroke="${p.tinta}" stroke-width="10"><path d="M-40 272H-122Q-126 230 -84 230H-40Z"/><path d="M40 272H122Q126 230 84 230H40Z"/></g>
    <g fill="${p.luva}" stroke="${p.tinta}" stroke-width="10"><path d="M-232 -92Q-252 -130 -232 -138Q-218 -140 -214 -120Q-214 -156 -196 -156Q-180 -154 -184 -118Q-164 -134 -156 -120Q-152 -108 -174 -84Q-184 -62 -206 -64Q-222 -68 -232 -92Z"/></g>
    <path d="${corpo}" fill="${p.corpo}" stroke="${p.tinta}" stroke-width="12"/>
    <path d="M118 -184Q144 -184 144 -160V28A36 36 0 0 0 144 96V160Q144 184 118 184H-118Q-140 184 -143 164Q104 164 104 -40Z" fill="${p.sombra}" opacity=".75"/>
    <path d="M-104 62H104" stroke="${p.tinta}" stroke-width="8" stroke-dasharray="2 22"/>
    <g transform="translate(0 126)">${pct(p.destaque, .92)}</g>
    <ellipse cx="-104" cy="-2" rx="23" ry="14" fill="${p.bochecha}" opacity=".8"/><ellipse cx="104" cy="-2" rx="23" ry="14" fill="${p.bochecha}" opacity=".8"/>
    ${CABECA[cabeca](p)}${olho(-54)}${olho(54)}
    <path d="M-40 4Q0 14 40 4Q36 46 0 46Q-36 46 -40 4Z" fill="${p.tinta}" stroke="${p.tinta}" stroke-width="8"/><path d="M-20 36Q0 22 20 36Q8 44 0 44Q-10 44 -20 36Z" fill="#F2705A"/></g>`;
}

export const GRUPOS = [
  { slug: 'geral', rotulo: 'OFERTAS', item: 'sacola', cabeca: 'nada', estrela: true },
  { slug: 'ferramentas', rotulo: 'FERRAMENTAS', item: 'furadeira', cabeca: 'capacete' },
  { slug: 'agro', rotulo: 'AGRO', item: 'trator', cabeca: 'palha' },
  { slug: 'impressora-3d', rotulo: 'IMPRESSORA 3D', item: 'impressora', cabeca: 'oculos3d' },
  { slug: 'tenis', rotulo: 'TÊNIS', item: 'tenis', cabeca: 'faixa' },
  { slug: 'pet', rotulo: 'PET', item: 'osso', cabeca: 'orelhas' },
];

export function capa(g, p, fonte) {
  const tam = Math.min(138, Math.round(690 / (0.64 * g.rotulo.length)));
  const raios = Array.from({ length: 12 }, (_, i) => `<path d="M500 480L${500 + 900 * Math.cos((i * 30 - 6) * Math.PI / 180)} ${480 + 900 * Math.sin((i * 30 - 6) * Math.PI / 180)}L${500 + 900 * Math.cos((i * 30 + 6) * Math.PI / 180)} ${480 + 900 * Math.sin((i * 30 + 6) * Math.PI / 180)}Z"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000"><style>@font-face{font-family:F;src:url(${fonte})}</style>
  <rect width="1000" height="1000" fill="${p.fundo}"/><g fill="${p.luz}" opacity=".55">${raios}</g>
  <path d="M0 752H1000V1000H0Z" fill="${p.chao}"/>
  <g transform="translate(405 446) scale(1.14)">${mascote(p, g.cabeca, g)}</g>
  <path d="M572 452Q622 500 650 520" stroke="${p.tinta}" stroke-width="27" fill="none" stroke-linecap="round"/>
  <g transform="translate(742 540) scale(1.12)">${ITENS[g.item](p)}</g>
  <circle cx="634" cy="520" r="30" fill="${p.luva}" stroke="${p.tinta}" stroke-width="11"/>
  <text x="500" y="${822 + tam * .55}" text-anchor="middle" font-family="F" font-weight="700" font-size="${tam}" fill="${p.texto}">${g.rotulo}</text></svg>`;
}
