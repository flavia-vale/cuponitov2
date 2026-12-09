import { Link } from '@tanstack/react-router';

const Header = () => {
  return (
    <header className="w-full bg-[#FF4D00] sticky top-0 z-50 shadow-md h-[54px]">
      <div className="mx-auto flex h-full max-w-[1100px] items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-1 font-bold text-white shrink-0 hover:opacity-90 transition-opacity">
          <span className="text-xl tracking-tight">cuponito<span className="text-[#FFD166]">.</span></span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-5 ml-3 sm:ml-8 text-[10px] sm:text-xs">
          {/* O grupo é o que gera lead: primeiro item do menu (revisão de 09/12). */}
          <Link
            to="/grupos-de-promocao"
            className="flex items-center gap-1.5 px-2 py-1 rounded bg-white/15 text-white font-semibold hover:bg-white/25 transition-colors"
          >
            <svg aria-hidden="true" className="hidden sm:block" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
            </svg>
            <span className="sm:hidden">Grupos</span>
            <span className="hidden sm:inline">Grupos de promoção</span>
          </Link>
          <Link
            to="/lojas"
            className="flex items-center gap-1.5 px-2 py-1 rounded text-white/[0.88] font-medium hover:bg-white/15 transition-colors"
          >
            <svg aria-hidden="true" className="hidden sm:block" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
              <polyline points="9 22 9 12 15 12 15 22"/>
            </svg>
            Lojas
          </Link>
          <Link
            to="/"
            hash="categorias"
            className="hidden sm:flex items-center gap-1.5 px-2 py-1 rounded text-white/[0.88] font-medium hover:bg-white/15 transition-colors"
          >
            <svg aria-hidden="true" className="hidden sm:block" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/>
            </svg>
            Categorias
          </Link>
          <Link
            to="/blog"
            className="flex items-center gap-1.5 rounded-[8px] px-2 sm:px-[15px] py-[7px] font-semibold text-white/[0.9] hover:bg-white/15 transition-colors"
          >
            <svg aria-hidden="true" className="hidden sm:block" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19l7-7 3 3-7 7-3-3z"/>
              <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
              <path d="M2 2l7.586 7.586"/>
              <circle cx="11" cy="11" r="2"/>
            </svg>
            Blog
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 ml-auto">
          {/* Busca removida daqui e movida para o Hero */}
        </div>
      </div>
    </header>
  );
};

export default Header;