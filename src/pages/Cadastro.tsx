import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import axios from 'axios';

interface ItemFipe {
    codigo: string;
    nome: string;
}

export function Cadastro() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [formData, setFormData] = useState({
        placa: '',
        marca: '',
        modelo: '',
        ano: '',
        cor: ''
    });

    const [erro, setErro] = useState('');
    const [marcas, setMarcas] = useState<ItemFipe[]>([]);
    const [modelos, setModelos] = useState<ItemFipe[]>([]);
    const [carregandoModelos, setCarregandoModelos] = useState(false);
    const coresPadrao = ['Branco', 'Preto', 'Prata', 'Cinza', 'Vermelho', 'Azul', 'Marrom', 'Amarelo', 'Verde', 'Outra'];
    const anoAtual = new Date().getFullYear();
    const anosDisponiveis = Array.from({ length: (anoAtual + 2) - 1913 }, (_, i) => anoAtual + 1 - i);

    useEffect(() => {
        async function buscarMarcasFipe() {
            try {
                const response = await axios.get('https://parallelum.com.br/fipe/api/v1/carros/marcas');
                setMarcas(response.data);
            } catch (error) {
                console.error("Erro ao buscar marcas da FIPE:", error);
            }
        }
        buscarMarcasFipe();
    }, []);

    useEffect(() => {
        if (id) {
            async function carregarVeiculo() {
                try {
                    const response = await api.get(`/veiculos/${id}`);
                    setFormData(response.data);
                } catch (error) {
                    console.error("Erro ao buscar veículo:", error);
                    setErro("Erro ao carregar dados do veículo.");
                }
            }
            carregarVeiculo();
        }
    }, [id]);

    useEffect(() => {
        async function buscarModelosDaMarca() {
            if (!formData.marca || marcas.length === 0) return;
            const marcaSelecionada = marcas.find(m => m.nome === formData.marca);

            if (marcaSelecionada) {
                setCarregandoModelos(true);
                try {
                    const response = await axios.get(`https://parallelum.com.br/fipe/api/v1/carros/marcas/${marcaSelecionada.codigo}/modelos`);
                    setModelos(response.data.modelos);
                } catch (error) {
                    console.error("Erro ao buscar modelos:", error);
                } finally {
                    setCarregandoModelos(false);
                }
            }
        }
        buscarModelosDaMarca();
    }, [formData.marca, marcas]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        if (name === 'marca') {
            setFormData({ ...formData, marca: value, modelo: '' });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErro('');

        if (!formData.placa || !formData.marca || !formData.modelo || !formData.ano || !formData.cor) {
            setErro('Atenção: Todos os campos são obrigatórios.');
            return;
        }

        try {
            const dadosParaEnviar = { ...formData, ano: Number(formData.ano) };

            if (id) {
                await api.put(`/veiculos/${id}`, dadosParaEnviar);
            } else {
                await api.post('/veiculos', dadosParaEnviar);
            }

            navigate('/');
        } catch (error) {
            console.error(error);
            setErro(`Erro ao ${id ? 'atualizar' : 'cadastrar'} veículo.`);
        }
    };

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <div className="mb-8 text-center">
                <h2 className="text-2xl font-light text-white mb-2">
                    {id ? 'Editar Veículo' : 'Cadastrar Novo Veículo'}
                </h2>
                <p className="text-sm text-zinc-400">
                    {id ? 'Atualize as informações do veículo selecionado.' : 'Selecione as informações do novo veículo para adicioná-lo à frota.'}
                </p>
            </div>

            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-8 shadow-xl">
                <form onSubmit={handleSubmit} className="flex flex-col gap-6">

                    {erro && (
                        <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded text-sm text-center">
                            {erro}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-6">
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Marca</label>
                            <select
                                name="marca"
                                value={formData.marca}
                                onChange={handleChange}
                                className="bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                            >
                                <option value="">Selecione uma marca...</option>
                                {marcas.map(marca => (
                                    <option key={marca.codigo} value={marca.nome}>{marca.nome}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                                Modelo {carregandoModelos && <span className="text-blue-500 normal-case ml-2">(Carregando...)</span>}
                            </label>
                            <select
                                name="modelo"
                                value={formData.modelo}
                                onChange={handleChange}
                                disabled={!formData.marca || carregandoModelos}
                                className="bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <option value="">{formData.marca ? "Selecione um modelo..." : "Escolha a marca primeiro"}</option>
                                {modelos.map(modelo => (
                                    <option key={modelo.codigo} value={modelo.nome}>{modelo.nome}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Ano</label>
                            <select
                                name="ano"
                                value={formData.ano}
                                onChange={handleChange}
                                className="bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                            >
                                <option value="">Selecione...</option>
                                {anosDisponiveis.map(ano => (
                                    <option key={ano} value={ano}>{ano}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Cor</label>
                            <select
                                name="cor"
                                value={formData.cor}
                                onChange={handleChange}
                                className="bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:outline-none focus:border-blue-500 transition-colors appearance-none"
                            >
                                <option value="">Selecione...</option>
                                {coresPadrao.map(cor => (
                                    <option key={cor} value={cor}>{cor}</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Placa</label>
                            <input
                                type="text"
                                name="placa"
                                value={formData.placa}
                                onChange={handleChange}
                                placeholder="Ex: ABC-1234"
                                className="bg-zinc-950 border border-zinc-800 rounded p-3 text-white focus:outline-none focus:border-blue-500 uppercase transition-colors"
                                disabled={!!id}
                                title={id ? "A placa não pode ser alterada" : ""}
                            />
                        </div>
                    </div>

                    <button type="submit" className="mt-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded uppercase tracking-widest text-sm transition-colors shadow-lg shadow-blue-900/20">
                        {id ? 'Atualizar Veículo' : 'Salvar Veículo'}
                    </button>
                </form>
            </div>
        </div>
    );
}