import React, { useState } from 'react';
import { Search, Plus, Filter, Check, Bookmark, BookmarkCheck, Sparkles, X, ChevronDown, ChevronUp, Trash2, Upload } from 'lucide-react';
import { Question } from '../types';

interface QuestionManagerProps {
  questions: Question[];
  usedQuestionIds: string[];
  currentQuestionId: string | null;
  onSelectQuestion: (question: Question) => void;
  onAddCustomQuestion: (newQuestion: Omit<Question, 'id'>) => void;
  onRemoveQuestion: (id: string) => void;
}

export default function QuestionManager({
  questions,
  usedQuestionIds,
  currentQuestionId,
  onSelectQuestion,
  onAddCustomQuestion,
  onRemoveQuestion,
}: QuestionManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('Todas');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('Todas');
  const [selectedStatus, setSelectedStatus] = useState<'Todas' | 'NaoUtilizadas' | 'Utilizadas'>('Todas');

  // Form state for creating custom question
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newText, setNewText] = useState('');
  const [newSubject, setNewSubject] = useState('Ciências');
  const [newCategory, setNewCategory] = useState('Reprodução Sexuada e Assexuada');
  const [newDifficulty, setNewDifficulty] = useState<'Fácil' | 'Médio' | 'Difícil'>('Fácil');
  const [newOptionA, setNewOptionA] = useState('');
  const [newOptionB, setNewOptionB] = useState('');
  const [newOptionC, setNewOptionC] = useState('');
  const [newOptionD, setNewOptionD] = useState('');
  const [newCorrectOption, setNewCorrectOption] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [newImageUrl, setNewImageUrl] = useState('');

  // File upload and drag-and-drop handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setNewImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setNewImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Collapse/Expand state for question list to keep single-screen view neat
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Derive unique subjects
  const subjects = ['Todas', ...Array.from(new Set(questions.map((q) => q.subject || 'Ciências')))];

  // Derive unique categories (optionally filter categories based on the selected subject)
  const categories = Array.from(
    new Set(
      questions
        .filter((q) => selectedSubject === 'Todas' || (q.subject || 'Ciências') === selectedSubject)
        .map((q) => q.category)
    )
  );

  // Filter questions
  const filteredQuestions = questions.filter((q) => {
    const qSubject = q.subject || 'Ciências';
    const matchesSearch =
      q.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      qSubject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSubject = selectedSubject === 'Todas' || qSubject === selectedSubject;
    const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(q.category);
    const matchesDifficulty = selectedDifficulty === 'Todas' || q.difficulty === selectedDifficulty;

    const isUsed = usedQuestionIds.includes(q.id);
    const matchesStatus =
      selectedStatus === 'Todas' ||
      (selectedStatus === 'NaoUtilizadas' && !isUsed) ||
      (selectedStatus === 'Utilizadas' && isUsed);

    return matchesSearch && matchesSubject && matchesCategory && matchesDifficulty && matchesStatus;
  });

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim() || !newOptionA.trim() || !newOptionB.trim() || !newOptionC.trim() || !newOptionD.trim()) {
      alert('Por favor, preencha a pergunta e todas as 4 opções!');
      return;
    }

    const options = [newOptionA.trim(), newOptionB.trim(), newOptionC.trim(), newOptionD.trim()];
    const correctLetterIdx = { A: 0, B: 1, C: 2, D: 3 }[newCorrectOption];
    const correctAnswer = options[correctLetterIdx];

    const pointsMapping = { Fácil: 10, Médio: 20, Difícil: 30 };

    onAddCustomQuestion({
      text: newText.trim(),
      subject: newSubject.trim() || 'Ciências',
      category: newCategory.trim() || 'Reprodução Sexuada e Assexuada',
      difficulty: newDifficulty,
      points: pointsMapping[newDifficulty],
      options,
      correctAnswer,
      custom: true,
      imageUrl: newImageUrl.trim() ? newImageUrl.trim() : undefined,
    });

    // Reset Form
    setNewText('');
    setNewSubject('Ciências');
    setNewCategory('Reprodução Sexuada e Assexuada');
    setNewOptionA('');
    setNewOptionB('');
    setNewOptionC('');
    setNewOptionD('');
    setNewCorrectOption('A');
    setNewImageUrl('');
    setIsAddingNew(false);
  };

  const getDifficultyBadgeColor = (diff: string) => {
    switch (diff) {
      case 'Fácil':
        return 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50';
      case 'Médio':
        return 'bg-amber-950/40 text-amber-400 border border-amber-900/50';
      case 'Difícil':
        return 'bg-rose-950/40 text-rose-400 border border-rose-900/50';
      default:
        return 'bg-slate-850 text-slate-400';
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl backdrop-blur-sm flex flex-col h-full text-white">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
        <div className="flex items-center space-x-2">
          <h3 className="text-sm font-display font-bold text-slate-200 tracking-wide uppercase flex items-center">
            🗂️ Banco de Questões
          </h3>
          <span className="text-[10px] bg-slate-800 text-slate-400 border border-slate-750 font-bold px-2 py-0.5 rounded-full font-mono">
            {questions.length} total
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsAddingNew(!isAddingNew)}
            className="flex items-center space-x-1.5 px-3 py-1 bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-900 text-indigo-300 text-xs font-bold rounded-xl transition-all"
          >
            {isAddingNew ? (
              <>
                <X className="h-3.5 w-3.5" />
                <span>Fechar</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Nova Questão</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition-colors"
            title={isCollapsed ? 'Expandir banco' : 'Minimizar banco'}
          >
            {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Adding Custom Question Form */}
      {isAddingNew && (
        <form
          onSubmit={handleSubmitCustom}
          className="bg-slate-950 p-4 rounded-xl border border-slate-850 mb-4 animate-fadeIn space-y-3"
        >
          <div className="flex items-center space-x-1.5 mb-2 text-indigo-400">
            <Sparkles className="h-4 w-4" />
            <h4 className="text-xs font-bold uppercase tracking-wide">Criar Pergunta Customizada</h4>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Pergunta
            </label>
            <input
              type="text"
              required
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder="Ex: Qual é a fórmula química da água?"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-slate-900 text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Matéria (ex: Ciências)
              </label>
              <input
                type="text"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="Ex: Ciências"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-slate-900 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Conteúdo (ex: Reprodução...)
              </label>
              <input
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="Ex: Reprodução..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-slate-900 text-white"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                Dificuldade
              </label>
              <select
                value={newDifficulty}
                onChange={(e) => setNewDifficulty(e.target.value as any)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-slate-900 text-white font-bold"
              >
                <option value="Fácil">Fácil (10 pts)</option>
                <option value="Médio">Médio (20 pts)</option>
                <option value="Difícil">Difícil (30 pts)</option>
              </select>
            </div>
          </div>

          {/* Imagem Opcional */}
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-850 space-y-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              🖼️ Imagem da Questão (Opcional)
            </label>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Drag and Drop / File selector */}
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="border border-dashed border-slate-700 hover:border-indigo-500/60 rounded-lg p-3 text-center cursor-pointer bg-slate-950/30 hover:bg-slate-950/50 transition-all flex flex-col items-center justify-center space-y-1 relative group min-h-[90px]"
                onClick={() => document.getElementById('file-upload-input')?.click()}
              >
                <input
                  type="file"
                  id="file-upload-input"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload className="h-5 w-5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
                <span className="text-[11px] font-bold text-slate-300">Carregar do Computador</span>
                <span className="text-[9px] text-slate-500">Arraste ou clique para selecionar</span>
              </div>

              {/* URL alternativa */}
              <div className="flex flex-col justify-center space-y-2 p-1">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider text-center md:text-left">
                  Ou insira uma URL de Imagem:
                </span>
                <input
                  type="text"
                  value={newImageUrl.startsWith('data:') ? '' : newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  placeholder="Ex: https://imagens.com/mapa.png"
                  className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-slate-950 text-white"
                />
              </div>
            </div>

            {newImageUrl && (
              <div className="mt-2 flex items-center space-x-2 bg-slate-950 p-2 rounded-lg border border-slate-800">
                <img
                  src={newImageUrl}
                  alt="Previa"
                  referrerPolicy="no-referrer"
                  className="h-12 w-20 object-contain rounded border border-slate-800 bg-slate-900"
                  onError={(e) => {
                    // Handle fallback
                    if (!newImageUrl.startsWith('data:')) {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1594322436404-5a0526db4d13?w=150';
                    }
                  }}
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] text-slate-400 font-bold block">Prévia da imagem</span>
                  <span className="text-[9px] text-slate-500 truncate block">
                    {newImageUrl.startsWith('data:') ? 'Imagem carregada localmente' : newImageUrl}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setNewImageUrl('')}
                  className="text-[10px] text-rose-400 hover:text-rose-300 font-bold px-2 py-1 rounded hover:bg-rose-950/20"
                >
                  Remover
                </button>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Opções Múltipla Escolha
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="flex items-center space-x-1.5 bg-slate-900 rounded-xl border border-slate-800 px-2 py-0.5">
                <span className="text-xs font-black text-indigo-400">A</span>
                <input
                  type="text"
                  required
                  value={newOptionA}
                  onChange={(e) => setNewOptionA(e.target.value)}
                  placeholder="Opção A"
                  className="w-full border-none focus:outline-none text-xs p-1 bg-transparent text-white"
                />
              </div>
              <div className="flex items-center space-x-1.5 bg-slate-900 rounded-xl border border-slate-800 px-2 py-0.5">
                <span className="text-xs font-black text-indigo-400">B</span>
                <input
                  type="text"
                  required
                  value={newOptionB}
                  onChange={(e) => setNewOptionB(e.target.value)}
                  placeholder="Opção B"
                  className="w-full border-none focus:outline-none text-xs p-1 bg-transparent text-white"
                />
              </div>
              <div className="flex items-center space-x-1.5 bg-slate-900 rounded-xl border border-slate-800 px-2 py-0.5">
                <span className="text-xs font-black text-indigo-400">C</span>
                <input
                  type="text"
                  required
                  value={newOptionC}
                  onChange={(e) => setNewOptionC(e.target.value)}
                  placeholder="Opção C"
                  className="w-full border-none focus:outline-none text-xs p-1 bg-transparent text-white"
                />
              </div>
              <div className="flex items-center space-x-1.5 bg-slate-900 rounded-xl border border-slate-800 px-2 py-0.5">
                <span className="text-xs font-black text-indigo-400">D</span>
                <input
                  type="text"
                  required
                  value={newOptionD}
                  onChange={(e) => setNewOptionD(e.target.value)}
                  placeholder="Opção D"
                  className="w-full border-none focus:outline-none text-xs p-1 bg-transparent text-white"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Gabarito Correto:
              </span>
              <div className="flex space-x-1">
                {(['A', 'B', 'C', 'D'] as const).map((letra) => (
                  <button
                    key={letra}
                    type="button"
                    onClick={() => setNewCorrectOption(letra)}
                    className={`w-6 h-6 rounded-md font-bold text-xs ${
                      newCorrectOption === letra
                        ? 'bg-indigo-600 text-white border-b-2 border-indigo-800'
                        : 'bg-slate-900 border border-slate-800 hover:bg-slate-800/80 text-slate-300'
                    }`}
                  >
                    {letra}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl border-b-4 border-indigo-800 active:border-b-0 active:translate-y-0.5 transition-all shadow-sm"
            >
              Gravar Pergunta
            </button>
          </div>
        </form>
      )}

      {/* Collapsed state placeholder */}
      {isCollapsed ? (
        <div className="py-2 text-center text-xs text-slate-500 italic">
          Banco de questões recolhido. Clique na seta acima para expandir.
        </div>
      ) : (
        <>
          {/* Filters Bar */}
          <div className="space-y-2 mb-4 bg-slate-950 p-3.5 rounded-xl border border-slate-850/80">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Pesquisar por pergunta ou matéria..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-800 focus:ring-1 focus:ring-indigo-500 focus:outline-none bg-slate-900 text-white placeholder-slate-500"
              />
            </div>

            {/* Selector Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {/* Subject selector */}
              <div>
                <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                  Matéria
                </span>
                <select
                  value={selectedSubject}
                  onChange={(e) => {
                    setSelectedSubject(e.target.value);
                    setSelectedCategories([]); // Reset selected category when subject changes
                  }}
                  className="w-full p-1 text-[10px] rounded-lg border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none font-bold"
                >
                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category selector (Multi-select) */}
              <div className="relative">
                <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                  Conteúdos ({selectedCategories.length === 0 ? 'Todos' : selectedCategories.length})
                </span>
                <button
                  type="button"
                  onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                  className="w-full p-1 text-[10px] rounded-lg border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none font-bold flex items-center justify-between text-left h-[22px]"
                >
                  <span className="truncate flex-1 pr-1">
                    {selectedCategories.length === 0
                      ? 'Todos'
                      : selectedCategories.length === 1
                      ? selectedCategories[0]
                      : `${selectedCategories.length} selecionados`}
                  </span>
                  <ChevronDown className="h-3 w-3 text-slate-500 shrink-0" />
                </button>

                {showCategoryDropdown && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setShowCategoryDropdown(false)}
                    />
                    
                    <div className="absolute left-0 mt-1 w-64 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl p-2.5 z-50 space-y-2 animate-fadeIn max-h-64 overflow-y-auto">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-1.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                          Filtrar Conteúdos
                        </span>
                        <div className="flex space-x-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCategories([])}
                            className="text-[8px] text-indigo-400 hover:text-indigo-300 font-bold uppercase"
                          >
                            Limpar
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedCategories([...categories])}
                            className="text-[8px] text-indigo-400 hover:text-indigo-300 font-bold uppercase"
                          >
                            Todos
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
                        {categories.map((cat) => {
                          const isChecked = selectedCategories.includes(cat);
                          return (
                            <label
                              key={cat}
                              className="flex items-start space-x-2 p-1.5 hover:bg-slate-900 rounded-lg cursor-pointer transition-colors text-left"
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  if (isChecked) {
                                    setSelectedCategories(selectedCategories.filter((c) => c !== cat));
                                  } else {
                                    setSelectedCategories([...selectedCategories, cat]);
                                  }
                                }}
                                className="mt-0.5 rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-900 h-3 w-3"
                              />
                              <span className="text-[10px] text-slate-300 font-medium leading-tight select-none">
                                {cat}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Difficulty Selector */}
              <div>
                <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                  Dificuldade
                </span>
                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="w-full p-1 text-[10px] rounded-lg border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none font-bold"
                >
                  <option value="Todas">Todas</option>
                  <option value="Fácil">Fácil</option>
                  <option value="Médio">Médio</option>
                  <option value="Difícil">Difícil</option>
                </select>
              </div>

              {/* Status Selector */}
              <div>
                <span className="block text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                  Filtro de Uso
                </span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value as any)}
                  className="w-full p-1 text-[10px] rounded-lg border border-slate-800 bg-slate-900 text-slate-300 focus:outline-none font-bold"
                >
                  <option value="Todas">Todas</option>
                  <option value="NaoUtilizadas">Não usadas</option>
                  <option value="Utilizadas">Já usadas</option>
                </select>
              </div>
            </div>
          </div>

          {/* Quick Actions & Status Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3 px-1">
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              🔍 Encontradas: <span className="text-white font-mono">{filteredQuestions.length}</span> questões
              {selectedCategories.length > 0 && (
                <span className="text-indigo-400 font-sans normal-case font-medium block sm:inline sm:ml-1.5">
                  (filtrado por {selectedCategories.length} conteúdos)
                </span>
              )}
            </div>

            {filteredQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const randomIndex = Math.floor(Math.random() * filteredQuestions.length);
                  onSelectQuestion(filteredQuestions[randomIndex]);
                }}
                className="flex items-center justify-center space-x-1 px-3 py-1 bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-bold rounded-lg shadow-md hover:shadow-indigo-500/20 active:translate-y-0.5 transition-all border border-indigo-500/30"
              >
                <Sparkles className="h-3 w-3" />
                <span>🎰 Sortear desta Seleção</span>
              </button>
            )}
          </div>

          {/* Questions Table/List */}
          <div className="flex-1 overflow-y-auto max-h-[220px] sm:max-h-[300px] border border-slate-800 rounded-xl bg-slate-950/40">
            {filteredQuestions.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                Nenhuma questão encontrada para os filtros selecionados.
              </div>
            ) : (
              <div className="divide-y divide-slate-800/80">
                {filteredQuestions.map((q) => {
                  const isUsed = usedQuestionIds.includes(q.id);
                  const isActive = currentQuestionId === q.id;
                  return (
                    <div
                      key={q.id}
                      onClick={() => onSelectQuestion(q)}
                      className={`p-3 text-left transition-all cursor-pointer flex items-start space-x-3 text-xs ${
                        isActive
                          ? 'bg-indigo-950/50 border-l-4 border-l-indigo-500 text-white'
                          : isUsed
                          ? 'bg-slate-900/10 hover:bg-slate-900/30 text-slate-500'
                          : 'hover:bg-slate-800/40 text-slate-300'
                      }`}
                    >
                      <div className="mt-0.5">
                        {isUsed ? (
                          <BookmarkCheck className="h-4 w-4 text-slate-600" title="Já Utilizada" />
                        ) : (
                          <Bookmark className="h-4 w-4 text-indigo-400/80" title="Disponível" />
                        )}
                      </div>

                      <div className="flex-1 space-y-1">
                        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                          <span className="bg-indigo-950/40 text-indigo-300 border border-indigo-900/40 px-1 py-0.2 rounded text-[8px] font-bold uppercase">
                            {q.subject || 'Ciências'}
                          </span>
                          <span className="font-mono text-[9px] text-slate-400 font-bold uppercase">
                            • {q.category}
                          </span>
                          <span className={`px-1.5 py-0.2 rounded font-black text-[8px] border uppercase ${getDifficultyBadgeColor(q.difficulty)}`}>
                            {q.difficulty}
                          </span>
                          {q.custom && (
                            <span className="bg-indigo-950 text-indigo-300 border border-indigo-800 text-[8px] font-bold px-1 rounded uppercase">
                              Custom
                            </span>
                          )}
                        </div>

                        <p className={`font-bold leading-tight ${isUsed ? 'line-through text-slate-600' : 'text-slate-300'}`}>
                          {q.text}
                        </p>
                        {q.imageUrl && (
                          <div className="mt-1.5 max-w-[120px] rounded overflow-hidden border border-slate-800/80 bg-slate-950 p-0.5">
                            <img
                              src={q.imageUrl}
                              alt="Anexo"
                              referrerPolicy="no-referrer"
                              className="object-contain max-h-12 w-full rounded"
                            />
                          </div>
                        )}
                      </div>

                      <div className="text-right flex flex-col items-end justify-between self-stretch">
                        <div>
                          <span className="font-mono font-bold text-slate-400">
                            {q.points}p
                          </span>
                          {isActive && (
                            <span className="block text-[8px] text-indigo-400 font-black uppercase mt-1 animate-pulse">
                              Ativa
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveQuestion(q.id);
                          }}
                          className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-950/20 rounded-md transition-colors mt-2"
                          title="Remover pergunta"
                          id={`btn-remove-question-${q.id}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
