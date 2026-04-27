import React, { useState, useEffect, useCallback } from 'react';

// Hook customizado para dados
function useLocalStorage(chave, valorInicial) {
  const [valor, setValor] = useState(() => {
    try { return JSON.parse(localStorage.getItem(chave)) ?? valorInicial; }
    catch { return valorInicial; }
  });
  const salvar = useCallback(novoValor => {
    setValor(novoValor);
    localStorage.setItem(chave, JSON.stringify(novoValor));
  }, [chave]);
  return [valor, salvar];
}

// Componente de tarefa
function CartaoTarefa({ tarefa, onConcluir, onRemover }) {
  return (
    <div className={`card ${tarefa.concluida ? 'concluida' : ''}`}>
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={tarefa.concluida}
          onChange={() => onConcluir(tarefa.id)}
        />
        <span className="texto">{tarefa.texto}</span>
      </label>
      <div className="card-footer">
        <span className="data">{new Date(tarefa.criadaEm).toLocaleDateString('pt-BR')}</span>
        <button onClick={() => onRemover(tarefa.id)} className="btn-remover">✕</button>
      </div>
    </div>
  );
}

// App principal
export default function App() {
  const [tarefas, setTarefas] = useLocalStorage('tarefas', []);
  const [input, setInput] = useState('');
  const [filtro, setFiltro] = useState('todas');

  const adicionar = () => {
    if (!input.trim()) return;
    setTarefas([...tarefas, {
      id: Date.now(),
      texto: input.trim(),
      concluida: false,
      criadaEm: new Date().toISOString(),
    }]);
    setInput('');
  };

  const concluir = id => setTarefas(tarefas.map(t => t.id === id ? { ...t, concluida: !t.concluida } : t));
  const remover = id => setTarefas(tarefas.filter(t => t.id !== id));
  const limparConcluidas = () => setTarefas(tarefas.filter(t => !t.concluida));

  const tarefasFiltradas = tarefas.filter(t =>
    filtro === 'todas' ? true : filtro === 'ativas' ? !t.concluida : t.concluida
  );
  const pendentes = tarefas.filter(t => !t.concluida).length;

  return (
    <div className="app">
      <header>
        <h1>📋 Minhas Tarefas</h1>
        <p>{pendentes} pendente{pendentes !== 1 ? 's' : ''} de {tarefas.length}</p>
      </header>

      <div className="input-row">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && adicionar()}
          placeholder="Nova tarefa..."
          autoFocus
        />
        <button onClick={adicionar} disabled={!input.trim()}>Adicionar</button>
      </div>

      <div className="filtros">
        {['todas', 'ativas', 'concluídas'].map(f => (
          <button key={f} onClick={() => setFiltro(f === 'concluídas' ? 'concluidas' : f)}
            className={filtro === (f === 'concluídas' ? 'concluidas' : f) ? 'ativo' : ''}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="lista">
        {tarefasFiltradas.length === 0
          ? <p className="vazio">Nenhuma tarefa aqui.</p>
          : tarefasFiltradas.map(t => (
              <CartaoTarefa key={t.id} tarefa={t} onConcluir={concluir} onRemover={remover} />
            ))
        }
      </div>

      {tarefas.some(t => t.concluida) && (
        <button onClick={limparConcluidas} className="btn-limpar">
          Limpar concluídas ({tarefas.filter(t => t.concluida).length})
        </button>
      )}
    </div>
  );
}
