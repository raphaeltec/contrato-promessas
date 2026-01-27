import React, { useState, useEffect } from 'react';
import { Camera, CheckCircle, XCircle, Users, Calendar, Target, Plus, LogOut, Home, Clock, ArrowLeft, Mail, Send } from 'lucide-react';
import supabase from './services/supabase';

const App = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [screen, setScreen] = useState('login');
  const [users, setUsers] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [records, setRecords] = useState([]);
  const [likes, setLikes] = useState([]);
  const [comments, setComments] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  
  const [selectedContract, setSelectedContract] = useState(null);
  const [inviteCode, setInviteCode] = useState(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);

  const categories = ['Saúde', 'Leitura', 'Estudos', 'Finanças', 'Hábitos', 'Exercícios', 'Alimentação', 'Convivência', 'Cultura', 'Viagem', 'Diversão'];

  // Check for invite code in URL on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('join');
    if (code) {
      setInviteCode(code.toUpperCase());
    }
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [usersData, contractsData, participantsData, recordsData, likesData, commentsData] = await Promise.all([
        supabase.select('users'),
        supabase.select('contracts'),
        supabase.select('participants'),
        supabase.select('records'),
        supabase.select('likes'),
        supabase.select('comments')
      ]);

      setUsers(usersData || []);
      setContracts(contractsData || []);
      setParticipants(participantsData || []);
      setRecords(recordsData || []);
      setLikes(likesData || []);
      setComments(commentsData || []);
      console.log('✅ Dados carregados do Supabase');
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  // Login/Register Screen
  const LoginScreen = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleAuth = async () => {
      if (isRegister) {
        if (!name || !email || !password) {
          alert('Preencha todos os campos!');
          return;
        }

        try {
          setLoading(true);

          const existingUser = users.find(u => u.email === email);
          if (existingUser) {
            alert('Este email já está cadastrado! Faça login.');
            setLoading(false);
            return;
          }

          const newUser = await supabase.insert('users', {
            name,
            email,
            password,
            photo: '👤'
          });

          setCurrentUser(newUser[0]);
          await loadAllData();

          if (inviteCode) {
            setScreen('joinContract');
          } else {
            setScreen('home');
          }
        } catch (error) {
          console.error('Erro ao criar conta:', error);
          alert('Erro ao criar conta. Tente novamente.');
        } finally {
          setLoading(false);
        }
      } else {
        if (!email || !password) {
          alert('Preencha email e senha!');
          return;
        }

        try {
          setLoading(true);

          const allUsers = await supabase.select('users', `email=eq.${encodeURIComponent(email)}&password=eq.${encodeURIComponent(password)}`);

          if (allUsers && allUsers.length > 0) {
            setCurrentUser(allUsers[0]);
            await loadAllData();

            if (inviteCode) {
              setScreen('joinContract');
            } else {
              setScreen('home');
            }
          } else {
            alert('Email ou senha incorretos');
          }
        } catch (error) {
          console.error('Erro ao fazer login:', error);
          alert('Email ou senha incorretos');
        } finally {
          setLoading(false);
        }
      }
    };

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white p-6 rounded-b-3xl shadow-lg mb-6 -mt-8 -mx-8">
            <h1 className="text-3xl font-bold text-center mb-2">🤝 Contrato de Promessas</h1>
            <p className="text-purple-100 text-center">Cumpra suas metas com seus amigos!</p>
            {inviteCode && (
              <div className="mt-4 bg-white/20 backdrop-blur-sm p-4 rounded-xl text-center">
                <p className="text-sm mb-1">🎉 Você foi convidado!</p>
                <p className="font-semibold">Cadastre-se para participar</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            {isRegister && (
              <input
                type="text"
                placeholder="Nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
              />
            )}
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
            />
            <input
              type="password"
              placeholder="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
            />
            <button
              onClick={handleAuth}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50"
            >
              {loading ? 'Aguarde...' : (isRegister ? 'Criar Conta' : 'Entrar')}
            </button>
            <button
              onClick={() => setIsRegister(!isRegister)}
              className="w-full text-purple-600 font-medium"
            >
              {isRegister ? 'Já tem conta? Entrar' : 'Não tem conta? Cadastrar'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Home Screen
  const HomeScreen = () => {
    const userContracts = participants
      .filter(p => p.user_id === currentUser.id)
      .map(p => contracts.find(c => c.id === p.contract_id))
      .filter(Boolean);

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-b-3xl shadow-lg">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-2xl font-bold">Olá, {currentUser.name}! 👋</h1>
              <p className="text-purple-100">Seus contratos de promessas</p>
            </div>
            <button onClick={() => { setCurrentUser(null); setScreen('login'); }} className="bg-white/20 p-2 rounded-full">
              <LogOut size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setScreen('createContract')}
              className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition flex flex-col items-center justify-center space-y-2"
            >
              <Plus size={32} className="text-purple-500" />
              <span className="font-semibold text-gray-800">Criar Contrato</span>
            </button>
            <button
              onClick={() => setScreen('joinContract')}
              className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition flex flex-col items-center justify-center space-y-2"
            >
              <Users size={32} className="text-pink-500" />
              <span className="font-semibold text-gray-800">Entrar em Contrato</span>
            </button>
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-bold text-gray-800 mt-6 mb-3">Meus Contratos</h2>
            {userContracts.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center text-gray-400">
                <Target size={48} className="mx-auto mb-2 opacity-50" />
                <p>Você ainda não participa de nenhum contrato</p>
              </div>
            ) : (
              userContracts.map(contract => (
                <div
                  key={contract.id}
                  onClick={() => { setSelectedContract(contract); setScreen('contractDetail'); }}
                  className="bg-white p-5 rounded-2xl shadow-md hover:shadow-lg transition cursor-pointer"
                >
                  <h3 className="font-bold text-lg text-gray-800 mb-2">{contract.name}</h3>
                  <p className="text-gray-600 text-sm mb-3">{contract.description}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {contract.categories.map((cat, idx) => (
                      <span key={idx} className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs font-medium">
                        {cat}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar size={14} />
                      <span>{contract.start_date} - {contract.end_date}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users size={14} />
                      <span>{participants.filter(p => p.contract_id === contract.id).length}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <button
            onClick={() => setScreen('feed')}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Clock size={20} />
            Ver Feed de Atividades
          </button>
        </div>
      </div>
    );
  };

  // Create Contract Screen
  const CreateContractScreen = () => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [categoryGoals, setCategoryGoals] = useState({});
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const toggleCategory = (cat) => {
      if (selectedCategories.includes(cat)) {
        setSelectedCategories(selectedCategories.filter(c => c !== cat));
        const newGoals = {...categoryGoals};
        delete newGoals[cat];
        setCategoryGoals(newGoals);
      } else {
        setSelectedCategories([...selectedCategories, cat]);
      }
    };

    const updateCategoryGoal = (cat, goal) => {
      setCategoryGoals({
        ...categoryGoals,
        [cat]: goal
      });
    };

    const handleCreate = async () => {
      if (!name || !description || selectedCategories.length === 0 || !startDate || !endDate) {
        alert('Preencha todos os campos!');
        return;
      }

      const missingGoals = selectedCategories.filter(cat => !categoryGoals[cat]);
      if (missingGoals.length > 0) {
        alert(`Defina as metas para: ${missingGoals.join(', ')}`);
        return;
      }

      try {
        setLoading(true);
        const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

        const newContract = await supabase.insert('contracts', {
          name,
          description,
          categories: selectedCategories,
          category_goals: categoryGoals,
          start_date: startDate,
          end_date: endDate,
          invite_code: inviteCode,
          created_by: currentUser.id
        });

        await supabase.insert('participants', {
          user_id: currentUser.id,
          contract_id: newContract[0].id,
          goal: 'Meta criada pelo criador'
        });

        await loadAllData();
        alert(`Contrato criado! Código: ${inviteCode}`);
        setScreen('home');
      } catch (error) {
        alert('Erro ao criar contrato');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-gray-50 pb-6">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-b-3xl shadow-lg">
          <button onClick={() => setScreen('home')} className="mb-4">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold">Criar Novo Contrato</h1>
        </div>

        <div className="p-6 space-y-4">
          <input
            type="text"
            placeholder="Nome do contrato"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
          />

          <textarea
            placeholder="Descrição curta"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none h-24"
          />

          <div>
            <label className="block text-gray-700 font-semibold mb-2">Categorias e Metas</label>
            <div className="space-y-3">
              {categories.map(cat => (
                <div key={cat} className="bg-white p-4 rounded-xl border-2 border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-700">{cat}</span>
                    <button
                      onClick={() => toggleCategory(cat)}
                      className={`px-4 py-2 rounded-lg font-medium transition ${
                        selectedCategories.includes(cat)
                          ? 'bg-purple-500 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {selectedCategories.includes(cat) ? 'Selecionado' : 'Selecionar'}
                    </button>
                  </div>
                  {selectedCategories.includes(cat) && (
                    <input
                      type="text"
                      placeholder={`Ex: 2 livros por semestre, 3x por semana, etc.`}
                      value={categoryGoals[cat] || ''}
                      onChange={(e) => updateCategoryGoal(cat, e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:border-purple-500 outline-none text-sm mt-2"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
          />

          <button
            onClick={handleCreate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50"
          >
            {loading ? 'Criando...' : 'Criar Contrato'}
          </button>
        </div>
      </div>
    );
  };

  // Join Contract Screen
  const JoinContractScreen = () => {
    const [code, setCode] = useState(inviteCode || '');
    const [goal, setGoal] = useState('');
    const [foundContract, setFoundContract] = useState(null);

    useEffect(() => {
      if (inviteCode && !foundContract) {
        searchContract(inviteCode);
      }
    }, [inviteCode, contracts]);

    const searchContract = (searchCode) => {
      const contract = contracts.find(c => c.invite_code === (searchCode || code).toUpperCase());
      if (contract) {
        setFoundContract(contract);
        setCode((searchCode || code).toUpperCase());
      } else {
        alert('Contrato não encontrado!');
        setFoundContract(null);
      }
    };

    const handleJoin = async () => {
      if (!goal) {
        alert('Escreva sua meta!');
        return;
      }

      const alreadyParticipant = participants.find(
        p => p.user_id === currentUser.id && p.contract_id === foundContract.id
      );

      if (alreadyParticipant) {
        alert('Você já está neste contrato!');
        setInviteCode(null);
        setScreen('home');
        return;
      }

      try {
        setLoading(true);
        await supabase.insert('participants', {
          user_id: currentUser.id,
          contract_id: foundContract.id,
          goal
        });

        await loadAllData();
        setInviteCode(null);
        alert('Você entrou no contrato! 🎉');
        setScreen('home');
      } catch (error) {
        alert('Erro ao entrar no contrato');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-b-3xl shadow-lg">
          <button onClick={() => { setInviteCode(null); setScreen('home'); }} className="mb-4">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold">Entrar em Contrato</h1>
          {inviteCode && <p className="text-purple-100 mt-1">Você foi convidado! 🎉</p>}
        </div>

        <div className="p-6 space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Digite o código"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              onKeyPress={(e) => e.key === 'Enter' && searchContract()}
              className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none uppercase"
            />
            <button
              onClick={() => searchContract()}
              className="bg-purple-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition"
            >
              Buscar
            </button>
          </div>

          {foundContract && (
            <div className="bg-white p-6 rounded-2xl shadow-lg space-y-4">
              <h2 className="text-xl font-bold text-gray-800">{foundContract.name}</h2>
              <p className="text-gray-600">{foundContract.description}</p>
              <div className="flex flex-wrap gap-2">
                {foundContract.categories.map((cat, idx) => (
                  <span key={idx} className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm">
                    {cat}
                  </span>
                ))}
              </div>

              <textarea
                placeholder="Qual é a sua meta pessoal neste contrato?"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none h-24"
              />

              <button
                onClick={handleJoin}
                disabled={loading}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold disabled:opacity-50"
              >
                {loading ? 'Entrando...' : 'Entrar no Contrato'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  // Contract Detail Screen
  const ContractDetailScreen = () => {
    const contractParticipants = participants
      .filter(p => p.contract_id === selectedContract.id)
      .map(p => ({
        ...p,
        user: users.find(u => u.id === p.user_id)
      }));

    const isCreator = selectedContract.created_by === currentUser.id;

    const participantStats = contractParticipants.map(p => {
      const participantRecords = records.filter(r => r.participant_id === p.id);
      const totalPoints = participantRecords.reduce((sum, r) => sum + (r.points || 0), 0);
      const checkIns = participantRecords.filter(r => r.type === 'check-in').length;
      const checkOuts = participantRecords.filter(r => r.type === 'check-out').length;

      const categoryPoints = {};
      selectedContract.categories.forEach(cat => {
        categoryPoints[cat] = participantRecords
          .filter(r => r.category === cat && r.type === 'check-in')
          .length;
      });

      return {
        ...p,
        totalPoints,
        checkIns,
        checkOuts,
        categoryPoints
      };
    }).sort((a, b) => b.totalPoints - a.totalPoints);

    const handleDeleteContract = async () => {
      if (!isCreator) {
        alert('Apenas o criador pode deletar o contrato!');
        return;
      }

      const confirmDelete = window.confirm(
        `Tem certeza que deseja deletar o contrato "${selectedContract.name}"?\n\nIsso vai remover:\n- O contrato\n- Todos os participantes\n- Todas as atividades registradas\n\nEsta ação não pode ser desfeita!`
      );

      if (confirmDelete) {
        try {
          setLoading(true);
          await supabase.delete('contracts', selectedContract.id);
          await loadAllData();
          alert('Contrato deletado com sucesso!');
          setScreen('home');
        } catch (error) {
          alert('Erro ao deletar contrato');
          console.error(error);
        } finally {
          setLoading(false);
        }
      }
    };

    return (
      <div className="min-h-screen bg-gray-50 pb-6">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-b-3xl shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setScreen('home')}>
              <ArrowLeft size={24} />
            </button>
            {isCreator && (
              <button
                onClick={handleDeleteContract}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
              >
                Deletar Contrato
              </button>
            )}
          </div>
          <h1 className="text-2xl font-bold">{selectedContract.name}</h1>
          <p className="text-purple-100 mt-1">{selectedContract.description}</p>
          {isCreator && (
            <div className="mt-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full inline-block text-sm">
              👑 Você é o criador
            </div>
          )}
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-3">Categorias e Metas</h3>
            <div className="space-y-2">
              {selectedContract.categories.map((cat, idx) => (
                <div key={idx} className="bg-purple-50 p-3 rounded-xl">
                  <div className="font-medium text-purple-900">{cat}</div>
                  {selectedContract.category_goals && selectedContract.category_goals[cat] && (
                    <div className="text-sm text-purple-700 mt-1">
                      Meta: {selectedContract.category_goals[cat]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Target size={18} />
              Relatório de Participação
            </h3>
            <div className="space-y-3">
              {participantStats.map((p, index) => (
                <div key={p.id} className="bg-gray-50 p-4 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {index < 3 && (
                        <span className="text-2xl">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉'}
                        </span>
                      )}
                      <div className="text-2xl">{p.user.photo}</div>
                      <div>
                        <div className="font-semibold text-gray-800 flex items-center gap-2">
                          {p.user.name}
                          {p.user_id === selectedContract.created_by && (
                            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                              Criador
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-600">{p.goal}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">{p.totalPoints}</div>
                      <div className="text-xs text-gray-500">pontos</div>
                    </div>
                  </div>

                  <div className="flex gap-4 text-sm mb-2">
                    <div className="flex items-center gap-1">
                      <CheckCircle size={14} className="text-green-500" />
                      <span className="text-gray-700">{p.checkIns} check-ins</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <XCircle size={14} className="text-red-500" />
                      <span className="text-gray-700">{p.checkOuts} check-outs</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {Object.entries(p.categoryPoints).map(([cat, points]) => (
                      <span key={cat} className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                        {cat}: {points}pts
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-3">Convidar Amigos</h3>
            <button
              onClick={() => setScreen('inviteFriends')}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
            >
              <Mail size={20} />
              Enviar Convites
            </button>
          </div>

          <button
            onClick={() => setScreen('recordActivity')}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white py-4 rounded-2xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
          >
            <Camera size={20} />
            Registrar Atividade
          </button>
        </div>
      </div>
    );
  };

  // Invite Friends Screen
  const InviteFriendsScreen = () => {
    const [emails, setEmails] = useState('');
    const [emailList, setEmailList] = useState([]);
    const inviteLink = `${window.location.origin}${window.location.pathname}?join=${selectedContract.invite_code}`;

    const addEmail = () => {
      if (emails.trim() && emails.includes('@')) {
        const newEmails = emails.split(',').map(e => e.trim()).filter(e => e);
        setEmailList([...emailList, ...newEmails]);
        setEmails('');
      } else {
        alert('Digite um email válido!');
      }
    };

    const removeEmail = (index) => {
      setEmailList(emailList.filter((_, i) => i !== index));
    };

    const addToContract = async () => {
      if (emailList.length === 0) {
        alert('Adicione pelo menos um email!');
        return;
      }

      const newInvited = [];
      const notFound = [];
      const alreadyIn = [];

      for (const email of emailList) {
        const user = users.find(u => u.email === email);

        if (!user) {
          notFound.push(email);
          continue;
        }

        const alreadyParticipant = participants.find(
          p => p.user_id === user.id && p.contract_id === selectedContract.id
        );

        if (alreadyParticipant) {
          alreadyIn.push(email);
          continue;
        }

        try {
          await supabase.insert('participants', {
            user_id: user.id,
            contract_id: selectedContract.id,
            goal: 'Definir meta pessoal'
          });
          newInvited.push(user.name);
        } catch (error) {
          console.error('Erro ao adicionar:', error);
        }
      }

      await loadAllData();

      let message = '';
      if (newInvited.length > 0) {
        message += `✅ ${newInvited.length} pessoa(s) adicionada(s): ${newInvited.join(', ')}\n\n`;
      }
      if (notFound.length > 0) {
        message += `⚠️ ${notFound.length} email(s) não encontrado(s). Esses usuários precisam se cadastrar primeiro:\n${notFound.join(', ')}\n\n`;
      }
      if (alreadyIn.length > 0) {
        message += `ℹ️ ${alreadyIn.length} já no contrato: ${alreadyIn.join(', ')}`;
      }

      alert(message);
      setEmailList(notFound);
    };

    const copyLink = () => {
      navigator.clipboard.writeText(inviteLink);
      alert('Link copiado! ✓');
    };

    const shareWhatsApp = () => {
      const message = `🤝 Vamos cumprir nossas promessas juntos!\n\nVocê foi convidado para "${selectedContract.name}"!\n\n📝 ${selectedContract.description}\n\n🎯 Categorias: ${selectedContract.categories.join(', ')}\n\n📅 ${selectedContract.start_date} até ${selectedContract.end_date}\n\n🔗 Entre agora: ${inviteLink}\n\nOu use o código: ${selectedContract.invite_code}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    };

    return (
      <div className="min-h-screen bg-gray-50 pb-6">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-b-3xl shadow-lg">
          <button onClick={() => setScreen('contractDetail')} className="mb-4">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold">Convidar Amigos</h1>
          <p className="text-purple-100 mt-1">{selectedContract.name}</p>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <Mail size={18} />
              Adicionar Participantes
            </h3>
            <p className="text-sm text-gray-600 mb-3">Digite o email de usuários já cadastrados na plataforma</p>

            <div className="flex gap-2 mb-3">
              <input
                type="email"
                placeholder="email@exemplo.com"
                value={emails}
                onChange={(e) => setEmails(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addEmail()}
                className="flex-1 px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none"
              />
              <button
                onClick={addEmail}
                className="bg-purple-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition"
              >
                <Plus size={20} />
              </button>
            </div>

            <p className="text-xs text-gray-500 mb-3">Separe múltiplos emails com vírgula ou pressione Enter</p>

            {emailList.length > 0 && (
              <div className="space-y-2 mb-4">
                {emailList.map((email, index) => (
                  <div key={index} className="flex items-center justify-between bg-purple-50 p-3 rounded-xl">
                    <span className="text-sm text-gray-700">{email}</span>
                    <button
                      onClick={() => removeEmail(index)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <XCircle size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={addToContract}
              disabled={emailList.length === 0 || loading}
              className={`w-full py-3 rounded-xl font-semibold transition flex items-center justify-center gap-2 ${
                emailList.length > 0 && !loading
                  ? 'bg-purple-500 text-white hover:shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Users size={18} />
              {loading ? 'Adicionando...' : `Adicionar ao Contrato (${emailList.length})`}
            </button>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              Link de Convite
            </h3>
            <p className="text-sm text-gray-600 mb-3">Compartilhe com amigos que ainda não estão cadastrados</p>
            <div className="bg-purple-50 p-4 rounded-xl mb-3">
              <p className="text-sm text-purple-900 break-all">{inviteLink}</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={copyLink}
                className="bg-purple-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                Copiar Link
              </button>
              <button
                onClick={shareWhatsApp}
                className="bg-green-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition flex items-center justify-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                WhatsApp
              </button>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-2">Código de Convite</h3>
            <div className="bg-purple-50 p-4 rounded-xl text-center">
              <div className="text-2xl font-bold text-purple-700 tracking-wider">
                {selectedContract.invite_code}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
	
const CommentsScreen = () => {

  const [commentText, setCommentText] = useState('');
  const recordComments = comments
    .filter(c => c.record_id === selectedRecord.id)
    .map(c => ({
      ...c,
      user: users.find(u => u.id === c.user_id)
    }))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const sendComment = async () => {
    if (!commentText.trim()) {
      alert('Digite um comentário!');
      return;
    }

    try {
      setSending(true);

      await supabase.insert('comments', {
        record_id: selectedRecord.id,
        user_id: currentUser.id,
        text: commentText.trim()
      });

      setCommentText('');
      await loadAllData();
    } catch (error) {
      console.error('Erro ao comentar:', error);
      alert('Erro ao enviar comentário');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 pb-10">
      <div className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center gap-3">
        <button onClick={() => setScreen('feed')}>
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-lg font-semibold">Comentários</h1>
      </div>

      <div className="max-w-xl mx-auto pt-4 space-y-4">

        <div className="bg-white p-4 rounded-2xl shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center text-lg">
              {currentUser.photo}
            </div>
            <div className="flex-1">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
		autoFocus
                placeholder="Escreva um comentário..."
                className="w-full border-2 border-gray-200 rounded-xl p-3 focus:border-purple-500 outline-none"
              />
            </div>
          </div>

          <button
            onClick={sendComment}
            disabled={sending}
            className="mt-3 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition disabled:opacity-50"
          >
            {sending ? 'Enviando...' : 'Enviar'}
          </button>
        </div>

        <div className="space-y-3">
          {recordComments.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl text-center text-gray-400">
              <p>Nenhum comentário ainda</p>
            </div>
          ) : (
            recordComments.map(c => (
              <div key={c.id} className="bg-white p-4 rounded-2xl shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-purple-100 flex items-center justify-center text-lg">
                      {c.user?.photo || '👤'}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-800">
                        {c.user?.name || 'Usuário'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(c.created_at).toLocaleString('pt-BR')}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-gray-700 text-sm">
                  {c.text}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

  // Record Activity Screen
  const RecordActivityScreen = () => {
    const [type, setType] = useState('check-in');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [description, setDescription] = useState('');
    const [imagePreview, setImagePreview] = useState(null);

    const handleImageUpload = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
      }
    };

    const handleRecord = async () => {
      if (!imagePreview) {
        alert('Adicione uma imagem!');
        return;
      }

      if (!selectedCategory) {
        alert('Selecione uma categoria!');
        return;
      }

      const participant = participants.find(
        p => p.user_id === currentUser.id && p.contract_id === selectedContract.id
      );

      try {
        setLoading(true);
        await supabase.insert('records', {
          participant_id: participant.id,
          contract_id: selectedContract.id,
          category: selectedCategory,
          type,
          image: imagePreview,
          description,
          points: type === 'check-in' ? 1 : 0
        });

        await loadAllData();
        alert(type === 'check-in' ? '✅ Atividade registrada! +1 ponto' : '❌ Check-out registrado!');
        setScreen('contractDetail');
      } catch (error) {
        alert('Erro ao registrar atividade');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-gray-50 pb-6">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-6 rounded-b-3xl shadow-lg">
          <button onClick={() => setScreen('contractDetail')} className="mb-4">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold">Registrar Atividade</h1>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-3">Tipo de Registro</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setType('check-in')}
                className={`p-4 rounded-xl font-medium transition flex items-center justify-center gap-2 ${
                  type === 'check-in'
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                <CheckCircle size={20} />
                Check-in
              </button>
              <button
                onClick={() => setType('check-out')}
                className={`p-4 rounded-xl font-medium transition flex items-center justify-center gap-2 ${
                  type === 'check-out'
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                <XCircle size={20} />
                Check-out
              </button>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-3">Categoria da Atividade</h3>
            <div className="grid grid-cols-2 gap-2">
              {selectedContract.categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-3 rounded-xl font-medium transition ${
                    selectedCategory === cat
                      ? 'bg-purple-500 text-white'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {selectedCategory && selectedContract.category_goals && selectedContract.category_goals[selectedCategory] && (
              <div className="mt-3 p-3 bg-purple-50 rounded-lg">
                <p className="text-sm text-purple-800">
                  <strong>Meta:</strong> {selectedContract.category_goals[selectedCategory]}
                </p>
              </div>
            )}
          </div>

          <div className="bg-white p-5 rounded-2xl shadow-md">
            <h3 className="font-semibold text-gray-700 mb-3">Evidência (Foto/Print)</h3>
            <label className="block">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center cursor-pointer hover:border-purple-500 transition">
                {imagePreview ? (
                  <img src={imagePreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                ) : (
                  <>
                    <Camera size={48} className="mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-600">Clique para adicionar imagem</p>
                  </>
                )}
              </div>
            </label>
          </div>

          <textarea
            placeholder="Descrição (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-purple-500 outline-none h-24"
          />

          <button
            onClick={handleRecord}
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-4 rounded-2xl font-semibold hover:shadow-lg transition disabled:opacity-50"
          >
            {loading ? 'Salvando...' : `Salvar Registro ${type === 'check-in' ? '(+1 ponto)' : ''}`}
          </button>
        </div>
      </div>
    );
  };

  // Feed Screen
  const FeedScreen = () => {

    const hasLiked = (recordId) =>
      likes.some(
        l => l.record_id === recordId && l.user_id === currentUser.id
      );

    const countLikes = (recordId) =>
      likes.filter(l => l.record_id === recordId).length;

    const countComments = (recordId) =>
      comments.filter(c => c.record_id === recordId).length;
		
    const toggleLike = async (recordId) => {
      try {
        if (hasLiked(recordId)) {
          const like = likes.find(
            l => l.record_id === recordId && l.user_id === currentUser.id
          );
          await supabase.delete('likes', like.id);
        } else {
          await supabase.insert('likes', {
            record_id: recordId,
            user_id: currentUser.id
          });
        }

        await loadAllData();
      } catch (error) {
        console.error('Erro ao curtir:', error);
      }
    };

    const feedRecords = records
      .map(r => ({
        ...r,
        participant: participants.find(p => p.id === r.participant_id),
        contract: contracts.find(c => c.id === r.contract_id)
      }))
      .filter(r => r.participant && r.contract)
      .map(r => ({
        ...r,
        user: users.find(u => u.id === r.participant.user_id),
        likesCount: countLikes(r.id),
        commentsCount: countComments(r.id),
        likedByMe: hasLiked(r.id)
      }))
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    return (
      <div className="min-h-screen bg-gray-100 pb-10">

        {/* HEADER */}
        <div className="sticky top-0 z-10 bg-white border-b px-4 py-3 flex items-center gap-3">
          <button onClick={() => setScreen('home')}>
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-lg font-semibold">Atividades</h1>
        </div>

        {/* FEED */}
        <div className="max-w-xl mx-auto pt-4 space-y-6">
          {feedRecords.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl text-center text-gray-400 mx-4">
              <Clock size={48} className="mx-auto mb-3 opacity-50" />
              <p>Nenhuma atividade registrada ainda</p>
            </div>
          ) : (
            feedRecords.map(record => (
              <div key={record.id} className="bg-white shadow-sm">

                {/* HEADER DO POST */}
                <div className="flex items-center gap-3 px-4 py-3">
                  <div className="w-10 h-10 rounded-full bg-purple-200 flex items-center justify-center text-lg">
                    {record.user.photo}
                  </div>

                  <div className="flex-1">
                    <div className="text-sm font-semibold text-gray-800">
                      {record.user.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {record.contract.name} •{' '}
                      {new Date(record.created_at).toLocaleDateString('pt-BR')}
                    </div>
                  </div>

                  {record.type === 'check-in' ? (
                    <CheckCircle size={18} className="text-green-500" />
                  ) : (
                    <XCircle size={18} className="text-red-500" />
                  )}
                </div>

                {/* IMAGEM */}
                {record.image && (
                  <img
                    src={record.image}
                    alt="Evidência"
                    className="w-full max-h-[420px] object-cover"
                  />
                )}

                {/* AÇÕES */}
                <div className="flex items-center gap-4 px-4 py-3">
                  <button
                    onClick={() => toggleLike(record.id)}
                    className={`text-xl transition ${
                      record.likedByMe
                        ? 'text-red-500 scale-110'
                        : 'text-gray-600'
                    }`}
                  >
                    ❤️
                  </button>

                  <span className="text-sm text-gray-600">
                    {record.likesCount} curtidas
                  </span>
				  
				  <button
					onClick={() => {
					  setSelectedRecord(record);
					  setScreen('comments');
					}}
					className="text-sm text-gray-600"
				  >
					💬 {record.commentsCount}
                  </button>
                </div>

                {/* TEXTO */}
                <div className="px-4 pb-4 text-sm text-gray-800">
                  <span className="font-semibold">{record.user.name}</span>{' '}
                  {record.description || 'registrou uma atividade'}

                  <div className="flex flex-wrap gap-2 mt-3">
                    {record.category && (
                      <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs">
                        #{record.category}
                      </span>
                    )}

                    {record.type === 'check-in' && record.points > 0 && (
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
                        +{record.points} ponto
                      </span>
                    )}
                  </div>
                </div>

              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderScreen = () => {
    if (loading && !currentUser) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
          <div className="text-white text-center">
            <div className="text-6xl mb-4">🤝</div>
            <p className="text-xl font-semibold">Carregando...</p>
          </div>
        </div>
      );
    }

    if (!currentUser) return <LoginScreen />;

    switch (screen) {
      case 'home': return <HomeScreen />;
      case 'createContract': return <CreateContractScreen />;
      case 'joinContract': return <JoinContractScreen />;
      case 'contractDetail': return <ContractDetailScreen />;
      case 'inviteFriends': return <InviteFriendsScreen />;
      case 'recordActivity': return <RecordActivityScreen />;
      case 'comments': return <CommentsScreen />;
      case 'feed': return <FeedScreen />;
      default: return <HomeScreen />;
    }
  };

  return renderScreen();
};

export default App;
