import { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { C, chains, selectChain } from './lib.js';
import { Networks, Home, Block, Tx, Validators, Staking, Governance, Account, Ibc, ChainInfo, Contributors } from './pages.jsx';
import { Home as HomeIcon, BarChart3, Globe, Network, Info, Coins, Landmark, Users } from 'lucide-react';
import { KeplrButton } from './keplr.jsx';
import Social from './Social.jsx';
import { ProModal } from './components/ProModal.jsx';

function Shell() {
  const nav = useNavigate();
  const { pathname } = useLocation();
  const seg = pathname.split('/').filter(Boolean);
  const unknown = seg[0] && !chains.some(c => c.id === seg[0]);
  const to = path => '/' + C.id + path;
  selectChain(seg[0]); // the first URL segment picks the chain, e.g. #/luxa/validators
  const [searchInput, setSearchInput] = useState('');
  const [searchModal, setSearchModal] = useState(null);
  const [logoOk, setLogoOk] = useState(true);
  const [theme, setTheme] = useState(() => (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'));

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    document.title = C.name + ' Explorer · ' + C.chainId;
    setLogoOk(Boolean(C.logo));
  }, [C.id]);

  const handleSearch = e => {
    e.preventDefault();
    const query = searchInput.trim();
    const hint = [
      'Block: 325410',
      'Tx Hash: 64-char hex',
      `Address: ${C.prefix}1...`,
      `Validator address: ${C.prefix}valoper1...`,
      'Validator: SG-1 / Raqeem',
    ];

    if (!query) {
      setSearchModal({
        title: 'Empty Search Query',
        message: `Enter a block height, transaction hash, ${C.name} address, or validator moniker.`,
        hint,
      });
      return;
    }

    if (/^\d+$/.test(query)) {
      nav(`/${C.id}/block/${query}`);
      setSearchInput('');
      return;
    }

    if (/^[0-9a-fA-F]{64}$/.test(query)) {
      nav(`/${C.id}/tx/${query.toUpperCase()}`);
      setSearchInput('');
      return;
    }

    if (query.startsWith(`${C.prefix}valoper1`)) {
      nav(`/${C.id}/validators?q=${encodeURIComponent(query)}`);
      setSearchInput('');
      return;
    }

    if (query.startsWith(`${C.prefix}1`)) {
      nav(`/${C.id}/account/${query}`);
      setSearchInput('');
      return;
    }

    if (query.length >= 2 && !/\s{2,}/.test(query)) {
      nav(`/${C.id}/validators?q=${encodeURIComponent(query)}`);
      setSearchInput('');
      return;
    }

    setSearchModal({
      title: 'Search Format Not Recognized',
      message: `Could not match "${query}". Try searching by block height, transaction hash, account address, or validator name.`,
      hint,
    });
  };

  return (
    <>
      <header>
        <Link className="brand" to={'/' + C.id}>
          {C.logo && logoOk && <img src={C.logo} alt="" width="30" height="30" onError={() => setLogoOk(false)} />}
          Scan <span>Explorer</span>
        </Link>
        <nav>
          <NavLink to={'/' + C.id} end><HomeIcon size={16} /> Home</NavLink>
          <NavLink to="/" end><Globe size={16} /> Networks</NavLink>
          <NavLink to={`/${C.id}/validators`}><BarChart3 size={16} /> Validators</NavLink>
          <NavLink to={to('/staking')}><Coins size={16} /> Staking</NavLink>
          <NavLink to={to('/governance')}><Landmark size={16} /> Governance</NavLink>
          <NavLink to={`/${C.id}/ibc`}><Network size={16} /> IBC</NavLink>
          <NavLink to={to('/info')}><Info size={16} /> Info</NavLink>
          <NavLink to={to('/contributors')}><Users size={16} /> Contributors</NavLink>
        </nav>
        <KeplrButton />
        <button id="theme" aria-label="Switch theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>◐</button>
      </header>
      <section className={'hero' + (seg.length > 1 ? ' mini' : '')}>
        {seg.length === 0 ? (<>
          <h1>Explore <span>Cosmos</span> networks</h1>
          <p>Pick a network to browse blocks, transactions and validators.</p>
        </>) : (<>
          <h1>Explore the <span>{C.name}</span> blockchain</h1>
          <p>Search any block, transaction or wallet. No account needed.</p>
        </>)}
        {seg.length > 0 && !unknown && (
          <form onSubmit={handleSearch}>
            <input value={searchInput} onChange={e => setSearchInput(e.target.value)} placeholder={`Block, tx hash, ${C.prefix}1… account, ${C.prefix}valoper1… validator, or name`} autoComplete="off" />
            <button>Search</button>
          </form>)}
      </section>
      <main>
        {unknown ? <p>Network not found. <Link to="/">See all networks</Link></p> : (
          <Routes>
            <Route path="/" element={<Networks chains={chains} onSelectChain={chain => selectChain(chain.id)} />} />
            <Route path="/:chain" element={<Home />} />
            <Route path="/:chain/block/:h" element={<Block />} />
            <Route path="/:chain/tx/:hash" element={<Tx />} />
            <Route path="/:chain/validators" element={<Validators />} />
            <Route path="/:chain/staking" element={<Staking />} />
            <Route path="/:chain/governance" element={<Governance />} />
            <Route path="/:chain/account/:addr" element={<Account />} />
            <Route path="/:chain/ibc" element={<Ibc />} />
            <Route path="/:chain/info" element={<ChainInfo />} />
            <Route path="/:chain/contributors" element={<Contributors />} />
            <Route path="*" element={<p>Page not found.</p>} />
          </Routes>)}
      </main>
      <footer>
        <div>Open source · Apache-2.0 · <a href="https://github.com/luxaecosystem/luxa-explorer">Source code</a> · <a href="https://luxaecosystem.xyz">luxaecosystem.xyz</a> · Built by the LUXA community</div>
        <div>Never share your seed phrase. LUXA will never ask for it.</div>
        <Social />
      </footer>
      <ProModal
        open={Boolean(searchModal)}
        title={searchModal?.title}
        message={searchModal?.message}
        hint={searchModal?.hint}
        onClose={() => setSearchModal(null)}
      />
    </>
  );
}

export default function App() { return <HashRouter><Shell /></HashRouter>; }