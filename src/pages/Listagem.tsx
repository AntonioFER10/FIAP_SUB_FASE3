import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

interface Veiculo {
    id: string;
    placa: string;
    marca: string;
    modelo: string;
    ano: number;
    cor: string;
}

export function Listagem() {
    const navigate = useNavigate();
    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [veiculoParaExcluir, setVeiculoParaExcluir] = useState<string | null>(null);
    const [buscaTexto, setBuscaTexto] = useState('');
    const [buscaAno, setBuscaAno] = useState('');
    const [buscaCor, setBuscaCor] = useState('');
    const [buscaPlaca, setBuscaPlaca] = useState('');

    useEffect(() => {
        async function carregarVeiculos() {
            try {
                const response = await api.get('/veiculos');
                setVeiculos(response.data);
            } catch (error) {
                console.error("Erro ao buscar veículos da API:", error);
            }
        }
        carregarVeiculos();
    }, []);

    const abrirModalExclusao = (id: string) => setVeiculoParaExcluir(id);
    const fecharModal = () => setVeiculoParaExcluir(null);

    const confirmarExclusao = async () => {
        if (!veiculoParaExcluir) return;
        try {
            await api.delete(`/veiculos/${veiculoParaExcluir}`);
            setVeiculos(veiculos.filter(veiculo => veiculo.id !== veiculoParaExcluir));
            fecharModal();
        } catch (error) {
            console.error("Erro ao excluir veículo:", error);
            alert("Erro ao excluir. Verifique se o backend está rodando.");
            fecharModal();
        }
    };

    const veiculosFiltrados = veiculos.filter(veiculo => {
        const matchTexto = veiculo.marca.toLowerCase().includes(buscaTexto.toLowerCase()) ||
            veiculo.modelo.toLowerCase().includes(buscaTexto.toLowerCase());
        const matchAno = buscaAno === '' || veiculo.ano.toString().includes(buscaAno);
        const matchCor = veiculo.cor.toLowerCase().includes(buscaCor.toLowerCase());
        const matchPlaca = veiculo.placa.toLowerCase().includes(buscaPlaca.toLowerCase());

        return matchTexto && matchAno && matchCor && matchPlaca;
    });

    return (
        <div className="p-8 max-w-6xl mx-auto relative">
            <h2 className="text-2xl font-light mb-6 text-white">Veículos da Frota</h2>

            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4 mb-6 flex flex-wrap gap-4 shadow-lg items-center">
                <div className="flex-[2] min-w-[200px]">
                    <input
                        type="text"
                        placeholder="Buscar por marca ou modelo..."
                        value={buscaTexto}
                        onChange={(e) => setBuscaTexto(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder-zinc-600"
                    />
                </div>
                <div className="flex-1 min-w-[120px]">
                    <input
                        type="text"
                        placeholder="Ano..."
                        value={buscaAno}
                        onChange={(e) => setBuscaAno(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder-zinc-600"
                    />
                </div>
                <div className="flex-1 min-w-[120px]">
                    <input
                        type="text"
                        placeholder="Cor..."
                        value={buscaCor}
                        onChange={(e) => setBuscaCor(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors placeholder-zinc-600"
                    />
                </div>
                <div className="flex-1 min-w-[120px]">
                    <input
                        type="text"
                        placeholder="Placa..."
                        value={buscaPlaca}
                        onChange={(e) => setBuscaPlaca(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 uppercase transition-colors placeholder-zinc-600"
                    />
                </div>

                {(buscaTexto || buscaAno || buscaCor || buscaPlaca) && (
                    <button
                        onClick={() => {
                            setBuscaTexto('');
                            setBuscaAno('');
                            setBuscaCor('');
                            setBuscaPlaca('');
                        }}
                        className="px-4 text-xs font-semibold text-zinc-400 hover:text-white uppercase tracking-wider transition-colors"
                    >
                        Limpar
                    </button>
                )}
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
                <table className="w-full text-left text-sm text-zinc-400">
                    <thead className="bg-zinc-950/50 text-xs uppercase font-semibold text-zinc-500 border-b border-zinc-800">
                        <tr>
                            <th className="px-6 py-4">Marca / Modelo</th>
                            <th className="px-6 py-4">Ano</th>
                            <th className="px-6 py-4">Cor</th>
                            <th className="px-6 py-4">Placa</th>
                            <th className="px-6 py-4 text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                        {veiculosFiltrados.map((veiculo) => (
                            <tr key={veiculo.id} className="hover:bg-zinc-800/50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="text-zinc-100 font-medium">{veiculo.modelo}</div>
                                    <div className="text-xs mt-1">{veiculo.marca}</div>
                                </td>
                                <td className="px-6 py-4">{veiculo.ano}</td>
                                <td className="px-6 py-4">{veiculo.cor}</td>
                                <td className="px-6 py-4 font-mono text-zinc-300">{veiculo.placa}</td>
                                <td className="px-6 py-4 text-right">
                                    <button
                                        onClick={() => navigate(`/editar/${veiculo.id}`)}
                                        className="text-blue-500 hover:text-blue-400 text-xs font-semibold mr-4 tracking-wider transition-colors"
                                    >
                                        EDITAR
                                    </button>

                                    <button
                                        onClick={() => abrirModalExclusao(veiculo.id)}
                                        className="text-red-500 hover:text-red-400 text-xs font-semibold tracking-wider transition-colors"
                                    >
                                        EXCLUIR
                                    </button>
                                </td>
                            </tr>
                        ))}

                        {veiculos.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                                    Nenhum veículo encontrado na frota. Cadastre o primeiro!
                                </td>
                            </tr>
                        )}
                        {veiculos.length > 0 && veiculosFiltrados.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-zinc-500">
                                    Nenhum veículo corresponde aos filtros aplicados.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {veiculoParaExcluir && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
                    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-8 max-w-md w-full shadow-2xl">
                        <h3 className="text-xl text-white font-light mb-3">Confirmar Exclusão</h3>
                        <p className="text-zinc-400 text-sm mb-8 leading-relaxed">
                            Tem certeza que deseja remover este veículo permanentemente da frota? Esta ação não poderá ser desfeita.
                        </p>

                        <div className="flex justify-end gap-4">
                            <button
                                onClick={fecharModal}
                                className="px-5 py-2.5 text-xs font-semibold text-zinc-400 hover:text-white uppercase tracking-wider transition-colors"
                            >
                                Cancelar
                            </button>
                            <button
                                onClick={confirmarExclusao}
                                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded uppercase tracking-wider transition-colors shadow-lg shadow-red-900/20"
                            >
                                Sim, Excluir
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}