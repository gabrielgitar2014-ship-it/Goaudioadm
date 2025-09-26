import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  User, 
  Plus, 
  Key, 
  Loader2, 
  X, 
  AlertCircle,
  CheckCircle2,
  Users,
  Building,
  UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from './lib/supabaseClient';
import './App.css';

const App = () => {
  const [loading, setLoading] = useState(true);
  const [clientes, setClientes] = useState([]);
  const [licencas, setLicencas] = useState([]);
  const [selectedCliente, setSelectedCliente] = useState(null);
  const [tabFiltro, setTabFiltro] = useState('TODOS');

  const [clienteModalOpen, setClienteModalOpen] = useState(false);
  const [licencaModalOpen, setLicencaModalOpen] = useState(false);

  const [clienteFormData, setClienteFormData] = useState({});
  const [tipoClienteModal, setTipoClienteModal] = useState('PJ');
  const [licencaFormData, setLicencaFormData] = useState({ nome_pacote: '', quantidade_tokens: 10 });
  
  const [chaveMestraGerada, setChaveMestraGerada] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [clientesRes, licencasRes] = await Promise.all([
          supabase.from('clientes').select('*').order('nome'),
          supabase.from('licencas').select('*, access_tokens(count)').order('created_at'),
        ]);
        setClientes(clientesRes.data || []);
        setLicencas(licencasRes.data || []);
      } catch (err) {
        console.error('Erro ao carregar dados:', err);
        setError('Erro ao conectar com o banco de dados. Verifique a configuração do Supabase.');
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const clientesFiltrados = useMemo(() => {
    if (tabFiltro === 'TODOS') return clientes;
    return clientes.filter(c => c.tipo_cliente === tabFiltro);
  }, [clientes, tabFiltro]);

  const handleOpenClienteModal = () => {
    setClienteFormData({});
    setTipoClienteModal('PJ');
    setClienteModalOpen(true);
  };
  
  const handleSaveCliente = async () => {
    if (!clienteFormData.nome || !clienteFormData.documento) {
      alert("Nome/Razão Social e Documento são obrigatórios.");
      return;
    }
    
    try {
      const { data, error: insertError } = await supabase.from('clientes').insert({
        tipo_cliente: tipoClienteModal,
        nome: clienteFormData.nome,
        documento: clienteFormData.documento,
        cidade: clienteFormData.cidade,
        estado: clienteFormData.estado,
      }).select();

      if (insertError) {
        alert("Erro ao salvar cliente: " + insertError.message);
      } else if (data) {
        setClientes(prev => [...prev, data[0]].sort((a,b) => a.nome.localeCompare(b.nome)));
      }
    } catch (err) {
      alert("Erro ao salvar cliente: " + err.message);
    }
    setClienteModalOpen(false);
  };
  
  const handleOpenLicencaModal = () => {
    setLicencaFormData({ nome_pacote: '', quantidade_tokens: 10 });
    setChaveMestraGerada('');
    setError('');
    setLicencaModalOpen(true);
  };

  const handleCreateLicenca = async () => {
    if (!selectedCliente) {
      alert("Erro fatal: Nenhum cliente selecionado.");
      return;
    }
    if (!licencaFormData.nome_pacote || licencaFormData.nome_pacote.trim() === '') {
      alert("Por favor, preencha um nome para o pacote.");
      return;
    }
    if (!licencaFormData.quantidade_tokens || parseInt(licencaFormData.quantidade_tokens, 10) <= 0) {
      alert("Por favor, insira uma quantidade de tokens válida.");
      return;
    }
    
    setGenerating(true);
    setError('');
    setChaveMestraGerada('');

    try {
      const { data, error: funcError } = await supabase.functions.invoke('gerar-licenca', {
        body: {
          cliente_id: selectedCliente.id,
          nome_pacote: licencaFormData.nome_pacote,
          quantidade_tokens: parseInt(licencaFormData.quantidade_tokens, 10),
          tipo_cliente: selectedCliente.tipo_cliente,
        },
      });

      if (funcError) {
        const errorMessage = funcError.message.includes('{') ? JSON.parse(funcError.message).error : funcError.message;
        setError(`Erro ao gerar licença: ${errorMessage}`);
      } else {
        setChaveMestraGerada(data.chave_mestra);
        const { data: novasLicencas } = await supabase.from('licencas').select('*, access_tokens(count)').order('created_at');
        setLicencas(novasLicencas || []);
      }
    } catch (err) {
      setError(`Erro ao gerar licença: ${err.message}`);
    }
    setGenerating(false);
    setLicencaModalOpen(false);
  };

  const licencasDoCliente = licencas.filter(l => l.empresa_id === selectedCliente?.id);

  const tabOptions = [
    { value: 'TODOS', label: 'Todos', icon: Users },
    { value: 'PJ', label: 'Empresas', icon: Building },
    { value: 'PF', label: 'Fonos', icon: UserCheck }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center space-y-4"
        >
          <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
          <p className="text-lg font-medium text-gray-700">Carregando dados...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Painel de Gestão de Clientes GoAudio
          </h1>
          <p className="text-gray-600">Gerencie clientes e licenças de forma eficiente</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Painel de Clientes */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-4"
          >
            <Card className="h-full shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-xl font-semibold">Clientes</CardTitle>
                  <Button 
                    onClick={handleOpenClienteModal}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Cliente
                  </Button>
                </div>
                
                {/* Tabs de Filtro */}
                <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                  {tabOptions.map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.value}
                        onClick={() => setTabFiltro(tab.value)}
                        className={`flex-1 flex items-center justify-center space-x-2 py-2 px-3 rounded-md text-sm font-medium transition-all ${
                          tabFiltro === tab.value
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </CardHeader>
              
              <CardContent className="p-0">
                <div className="max-h-96 overflow-y-auto">
                  <AnimatePresence>
                    {clientesFiltrados.map((cliente, index) => (
                      <motion.div
                        key={cliente.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => {
                          setSelectedCliente(cliente);
                          setChaveMestraGerada('');
                          setError('');
                        }}
                        className={`p-4 border-b cursor-pointer transition-all hover:bg-gray-50 ${
                          selectedCliente?.id === cliente.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            {cliente.tipo_cliente === 'PJ' ? (
                              <Building2 className="h-5 w-5 text-blue-600" />
                            ) : (
                              <User className="h-5 w-5 text-green-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 truncate">{cliente.nome}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                ID: {cliente.id}
                              </Badge>
                              <Badge variant={cliente.tipo_cliente === 'PJ' ? 'default' : 'secondary'} className="text-xs">
                                {cliente.tipo_cliente === 'PJ' ? 'Pessoa Jurídica' : 'Pessoa Física'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {clientesFiltrados.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                      <Users className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>Nenhum cliente encontrado</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Painel de Licenças */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-8"
          >
            {selectedCliente ? (
              <Card className="shadow-lg">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-xl font-semibold">
                        Licenças de {selectedCliente.nome}
                      </CardTitle>
                      <p className="text-gray-600 mt-1">
                        {selectedCliente.tipo_cliente === 'PJ' ? 'Pessoa Jurídica' : 'Pessoa Física'} • ID: {selectedCliente.id}
                      </p>
                    </div>
                    <Button 
                      onClick={handleOpenLicencaModal}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Criar Licença
                    </Button>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <AnimatePresence>
                    {licencasDoCliente.length > 0 ? (
                      <div className="space-y-4">
                        {licencasDoCliente.map((licenca, index) => (
                          <motion.div
                            key={licenca.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                          >
                            <Card className="border-l-4 border-l-green-500">
                              <CardContent className="p-4">
                                <div className="flex justify-between items-start">
                                  <div>
                                    <h3 className="font-semibold text-lg text-gray-900">
                                      {licenca.nome_pacote}
                                    </h3>
                                    <p className="text-gray-600 mt-1">
                                      Tokens utilizados: {licenca.access_tokens[0]?.count || 0} / {licenca.max_tokens}
                                    </p>
                                  </div>
                                  <Badge 
                                    variant={
                                      (licenca.access_tokens[0]?.count || 0) >= licenca.max_tokens 
                                        ? 'destructive' 
                                        : 'default'
                                    }
                                  >
                                    {(licenca.access_tokens[0]?.count || 0) >= licenca.max_tokens 
                                      ? 'Esgotado' 
                                      : 'Ativo'
                                    }
                                  </Badge>
                                </div>
                                
                                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                  <div className="flex items-center space-x-2">
                                    <Key className="h-4 w-4 text-gray-500" />
                                    <span className="text-sm font-medium text-gray-700">Chave Mestra:</span>
                                  </div>
                                  <code className="text-sm font-mono text-gray-900 break-all">
                                    {licenca.chave_mestra}
                                  </code>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-12"
                      >
                        <Key className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                        <p className="text-gray-500 text-lg">Nenhuma licença encontrada</p>
                        <p className="text-gray-400 text-sm mt-2">
                          Clique em "Criar Licença" para começar
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4"
                    >
                      <Alert variant="destructive">
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    </motion.div>
                  )}

                  {chaveMestraGerada && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-6"
                    >
                      <Alert className="border-green-200 bg-green-50">
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                          Licença e tokens gerados com sucesso!
                        </AlertDescription>
                      </Alert>
                      
                      <div className="mt-4">
                        <Label className="text-sm font-medium text-gray-700">
                          Envie esta Chave Mestra para o seu cliente:
                        </Label>
                        <div className="mt-2 p-4 bg-white border-2 border-green-200 rounded-lg">
                          <code className="text-lg font-mono text-gray-900 break-all">
                            {chaveMestraGerada}
                          </code>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="shadow-lg h-96">
                <CardContent className="h-full flex items-center justify-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center"
                  >
                    <Users className="h-16 w-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-xl font-medium text-gray-600 mb-2">
                      Selecione um cliente
                    </h3>
                    <p className="text-gray-500">
                      Escolha um cliente à esquerda para gerenciar suas licenças
                    </p>
                  </motion.div>
                </CardContent>
              </Card>
            )}
          </motion.div>
        </div>
      </div>

      {/* Modal de Cliente */}
      <AnimatePresence>
        {clienteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setClienteModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Adicionar Novo Cliente</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setClienteModalOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-3 block">
                      Tipo de Cliente
                    </Label>
                    <div className="flex space-x-4">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="PJ"
                          checked={tipoClienteModal === 'PJ'}
                          onChange={(e) => setTipoClienteModal(e.target.value)}
                          className="text-blue-600"
                        />
                        <span className="text-sm">Pessoa Jurídica (Empresa)</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          value="PF"
                          checked={tipoClienteModal === 'PF'}
                          onChange={(e) => setTipoClienteModal(e.target.value)}
                          className="text-blue-600"
                        />
                        <span className="text-sm">Pessoa Física (Fonoaudiólogo)</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="nome">
                      {tipoClienteModal === 'PJ' ? 'Razão Social' : 'Nome Completo'} *
                    </Label>
                    <Input
                      id="nome"
                      value={clienteFormData.nome || ''}
                      onChange={(e) => setClienteFormData({...clienteFormData, nome: e.target.value})}
                      placeholder={tipoClienteModal === 'PJ' ? 'Digite a razão social' : 'Digite o nome completo'}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="documento">
                      {tipoClienteModal === 'PJ' ? 'CNPJ' : 'CPF'} *
                    </Label>
                    <Input
                      id="documento"
                      value={clienteFormData.documento || ''}
                      onChange={(e) => setClienteFormData({...clienteFormData, documento: e.target.value})}
                      placeholder={tipoClienteModal === 'PJ' ? 'Digite o CNPJ' : 'Digite o CPF'}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="cidade">Cidade</Label>
                    <Input
                      id="cidade"
                      value={clienteFormData.cidade || ''}
                      onChange={(e) => setClienteFormData({...clienteFormData, cidade: e.target.value})}
                      placeholder="Digite a cidade"
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="estado">Estado</Label>
                    <Input
                      id="estado"
                      value={clienteFormData.estado || ''}
                      onChange={(e) => setClienteFormData({...clienteFormData, estado: e.target.value})}
                      placeholder="Digite o estado"
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setClienteModalOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleSaveCliente}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Salvar Cliente
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de Licença */}
      <AnimatePresence>
        {licencaModalOpen && selectedCliente && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setLicencaModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    Criar Nova Licença para {selectedCliente?.nome}
                  </h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLicencaModalOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Dados do Cliente
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="cliente-id" className="text-xs text-gray-500">ID do Cliente</Label>
                        <Input
                          id="cliente-id"
                          value={selectedCliente?.id || ''}
                          disabled
                          className="mt-1 bg-gray-50"
                        />
                      </div>
                      <div>
                        <Label htmlFor="tipo-cliente" className="text-xs text-gray-500">Tipo de Cliente</Label>
                        <Input
                          id="tipo-cliente"
                          value={selectedCliente?.tipo_cliente === 'PJ' ? 'Pessoa Jurídica' : 'Pessoa Física'}
                          disabled
                          className="mt-1 bg-gray-50"
                        />
                      </div>
                    </div>
                  </div>

                  <hr className="my-4" />

                  <div>
                    <Label className="text-sm font-medium text-gray-700 mb-2 block">
                      Dados da Licença
                    </Label>
                    <div className="space-y-3">
                      <div>
                        <Label htmlFor="nome-pacote">Nome do Pacote *</Label>
                        <Input
                          id="nome-pacote"
                          value={licencaFormData.nome_pacote}
                          onChange={(e) => setLicencaFormData({...licencaFormData, nome_pacote: e.target.value})}
                          placeholder="ex: Pacote Padrão"
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label htmlFor="quantidade-tokens">Quantidade de Tokens *</Label>
                        <Input
                          id="quantidade-tokens"
                          type="number"
                          value={licencaFormData.quantidade_tokens}
                          onChange={(e) => setLicencaFormData({...licencaFormData, quantidade_tokens: e.target.value})}
                          min="1"
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setLicencaModalOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button
                    onClick={handleCreateLicenca}
                    disabled={generating}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Gerando...
                      </>
                    ) : (
                      'Gerar Licença e Tokens'
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
