import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Listagem } from './pages/Listagem';
import { Cadastro } from './pages/Cadastro';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-50">

        <header className="border-b border-zinc-900 bg-zinc-950/50 backdrop-blur-md sticky top-0 px-8 py-6 flex justify-between items-center z-50">
          <div>
            <h1 className="text-xl font-light tracking-widest text-white">
              ANTONIO <span className="font-bold text-blue-500">MOTORS</span>
            </h1>
          </div>
          <nav className="flex gap-8 text-xs font-semibold uppercase tracking-widest">
            <Link to="/" className="text-zinc-400 hover:text-white transition-colors">Frota</Link>
            <Link to="/cadastro" className="text-zinc-400 hover:text-white transition-colors">Novo Veículo</Link>
          </nav>
        </header>

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Listagem />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/editar/:id" element={<Cadastro />} />
          </Routes>
        </main>

      </div>
    </BrowserRouter>
  );
}

export default App;