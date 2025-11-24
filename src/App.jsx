import React, { useState, useEffect, useMemo } from 'react';
import { 
  CreditCard, X, DollarSign, FileText, Users, FileSpreadsheet, 
  ZoomIn, ZoomOut, ShieldCheck, AlertCircle, LayoutGrid, Box, Edit2, Check,
  ChevronDown, Filter, Download, Plus, Home, Upload, Search, FileCheck, Trash2, FolderUp, Save
} from 'lucide-react';

// --- Utilitários ---
const generateId = () => Math.random().toString(36).substr(2, 9);

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
};

// --- Componentes Visuais ---

// BONECO (Estilo RPG/Toy - Versão Estável)
const ToonCharacter = ({ patient, onClick, onDelete, isHighlighted, isCheckout }) => {
  // Cores e Estados
  let primaryColor = patient.status === 'leito' ? '#3b82f6' : '#22c55e'; 
  if (patient.isFlagged) {
    primaryColor = '#ef4444'; // Vermelho se auditado
  }
  const skinColor = '#fcd34d';

  return (
    <div 
      className={`
        relative flex flex-col items-center justify-end transition-all duration-500 group select-none
        ${isHighlighted ? 'scale-150 z-[150] drop-shadow-[0_0_25px_rgba(255,255,0,1)]' : 'hover:scale-110 hover:z-[100] z-10'}
        ${isCheckout ? 'opacity-0 scale-0 transition-transform duration-1000' : 'opacity-100 scale-100'}
      `}
      style={{ width: '80px', height: '120px' }} // Altura fixa segura
      onClick={(e) => { e.stopPropagation(); onClick(patient); }}
    >
      {/* Botão Deletar Boneco (Hover Seguro) */}
      <div 
        onClick={(e) => { e.stopPropagation(); onDelete(patient.id); }}
        className="absolute -top-4 -right-4 bg-red-600 text-white rounded-full w-6 h-6 flex items-center justify-center shadow-md cursor-pointer z-[160] border-2 border-white opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110"
        title="Remover Boneco"
      >
        <X size={14} strokeWidth={4} />
      </div>

      {/* BALÃO DE NOME (Posição Absoluta Fixa) */}
      <div className="absolute -top-16 flex flex-col items-center pointer-events-none z-[140] w-[200px]">
        <div className={`border-2 border-slate-600 rounded-lg px-2 py-1 shadow-xl flex flex-col items-center w-full max-w-[130px] transition-colors ${patient.isFlagged ? 'bg-red-600 border-red-400' : 'bg-slate-800'}`}>
          {/* Nome Maior e Legível */}
          <div className="text-[10px] font-black text-white uppercase tracking-wider leading-tight mb-1 truncate w-full text-center">
            {patient.nome}
          </div>
          {/* Guia Destacada */}
          <div className={`w-full py-0.5 rounded overflow-hidden relative border border-slate-700 ${patient.isFlagged ? 'bg-red-800' : 'bg-slate-900'}`}>
             <div className={`flex items-center justify-center text-[9px] font-bold ${patient.isFlagged ? 'text-white' : 'text-yellow-400'}`}>
               GUIA: {patient.guia}
             </div>
          </div>
        </div>
        {/* Seta do balão */}
        <div className={`w-3 h-3 rotate-45 -mt-1.5 border-b-2 border-r-2 border-slate-600 ${patient.isFlagged ? 'bg-red-600 border-red-400' : 'bg-slate-800'}`}></div>
      </div>

      {/* SVG DO BONECO */}
      <div className="w-full h-full filter drop-shadow-lg cursor-pointer mt-1">
        <svg viewBox="0 0 100 120" className="w-full h-full overflow-visible">
          <defs>
            <filter id="toonShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="2" floodOpacity="0.3"/>
            </filter>
          </defs>
          <ellipse cx="50" cy="110" rx="30" ry="8" fill="black" opacity="0.2" />

          <g filter="url(#toonShadow)">
            {/* Corpo (Sentado ou Deitado) */}
            <g transform="translate(0, 10)">
                 <path d="M 20 80 L 20 100" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round"/>
                 <path d="M 80 80 L 80 100" stroke="#94a3b8" strokeWidth="4" strokeLinecap="round"/>
                 <rect x="15" y="80" width="70" height="8" rx="2" fill="#cbd5e1" />
                 
                 <path d="M 35 85 L 35 100 L 45 100" stroke="#1f2937" strokeWidth="12" strokeLinecap="round" fill="none"/>
                 <path d="M 65 85 L 65 100 L 55 100" stroke="#1f2937" strokeWidth="12" strokeLinecap="round" fill="none"/>
                 <rect x="25" y="45" width="50" height="45" rx="12" fill={primaryColor} stroke="black" strokeWidth="3" />
            </g>
            {/* Cabeça */}
            <g>
               <rect x="42" y="45" width="16" height="10" fill={skinColor} />
               <rect x="20" y="10" width="60" height="50" rx="16" fill={skinColor} stroke="black" strokeWidth="3" />
               {/* Cabelo (Variação simples) */}
               <path d="M 18 20 Q 50 -5 82 20 L 82 25 Q 50 15 18 25 Z" fill="#4b5563" stroke="black" strokeWidth="3" />
               
               <circle cx="38" cy="35" r="4" fill="black" />
               <circle cx="62" cy="35" r="4" fill="black" />
               <line x1="40" y1="48" x2="60" y2="48" stroke="black" strokeWidth="2" strokeLinecap="round"/>
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
};

// --- SALA DE REMESSA ---
const BatchRoom = ({ remessaName, patients, onCheckout, onDelete, onRename, isFocused, onImportClick, onAuditClick, onBatchCheckout, onDeleteRoom }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(remessaName);

  const pendingValue = patients.reduce((acc, p) => !p.paid ? acc + p.valorTotal : acc, 0);
  const count = patients.filter(p => !p.paid).length;
  const flaggedCount = patients.filter(p => p.isFlagged && !p.paid).length;

  const handleSaveName = () => {
    if (newName.trim() !== "" && newName !== remessaName) {
      onRename(remessaName, newName.toUpperCase());
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setNewName(remessaName);
    setIsEditing(false);
  };

  return (
    <div className={`
      bg-slate-100 rounded-2xl border-4 border-slate-300 shadow-xl overflow-hidden flex flex-col relative group animate-in zoom-in-95 duration-300
      ${isFocused ? 'w-full min-h-[600px] flex-1' : 'min-w-[350px] max-w-[450px] min-h-[400px]'}
    `}>
      {/* Header da Sala */}
      <div className="bg-slate-800 text-white p-3 flex justify-between items-center border-b-4 border-slate-600 z-20 relative h-16 shrink-0">
        <div className="flex items-center gap-2 flex-1 overflow-hidden">
          <Box className="text-yellow-400 shrink-0" size={24}/>
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="flex items-center gap-1">
                <input 
                  autoFocus
                  className="bg-slate-900 text-white border border-slate-500 rounded px-1 py-0.5 text-sm uppercase font-bold w-full outline-none focus:border-yellow-400"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                />
                <button onClick={handleSaveName} className="bg-green-500 p-1 rounded hover:bg-green-400"><Check size={14}/></button>
                <button onClick={handleCancelEdit} className="bg-red-500 p-1 rounded hover:bg-red-400"><X size={14}/></button>
              </div>
            ) : (
              <div className="flex flex-col cursor-pointer group/title" onClick={() => setIsEditing(true)}>
                <div className="flex items-center gap-2">
                  <h3 className="font-black uppercase tracking-wider text-sm md:text-base hover:text-yellow-400 transition-colors truncate">
                    {remessaName}
                  </h3>
                  <Edit2 size={12} className="text-slate-500 opacity-0 group-hover/title:opacity-100 transition-opacity"/>
                </div>
                <span className="text-[10px] text-slate-400 font-bold">{count} PACIENTES</span>
              </div>
            )}
          </div>
        </div>
        
        <div className="text-right pl-3 border-l border-slate-600 shrink-0">
          <div className="text-[8px] uppercase text-slate-400 font-bold">PENDENTE</div>
          <div className={`font-black text-lg leading-none ${pendingValue === 0 ? 'text-green-400' : 'text-red-500'}`}>
            {formatCurrency(pendingValue)}
          </div>
        </div>
        <button 
            onClick={(e) => { e.stopPropagation(); onDeleteRoom(remessaName); }}
            className="ml-2 text-slate-500 hover:text-red-500 hover:bg-red-500/20 p-1.5 rounded-full transition-all"
            title="Excluir Sala Inteira"
          >
            <Trash2 size={16} />
        </button>
      </div>

      {/* Barra de Ações da Sala */}
      <div className="bg-slate-200 p-2 flex flex-wrap gap-2 justify-between items-center border-b border-slate-300 z-10 relative">
         <div className="flex gap-2">
            {flaggedCount > 0 && (
              <button 
                onClick={() => onBatchCheckout(remessaName)}
                className="bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold px-3 py-1 rounded flex items-center gap-1 shadow-sm animate-pulse"
                title="Pagar todos os bonecos vermelhos"
              >
                <CreditCard size={12}/> BAIXAR {flaggedCount} (VERMELHOS)
              </button>
            )}
         </div>
         <div className="flex gap-2">
            <button 
                onClick={() => onAuditClick(remessaName)}
                className="bg-orange-600 hover:bg-orange-500 text-white text-[10px] font-bold px-3 py-1 rounded flex items-center gap-1 shadow-sm transition-transform active:scale-95"
              >
                <FileCheck size={12}/> SUBIR GUIA PG
            </button>
            <button 
                onClick={() => onImportClick(remessaName)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded flex items-center gap-1 shadow-sm transition-transform active:scale-95"
              >
                <Upload size={12}/> IMPORTAR
            </button>
         </div>
      </div>

      {/* Grid de Bonecos (Espaçamento Reforçado) */}
      <div className="flex-1 p-6 pt-16 relative bg-white bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] overflow-y-auto custom-scrollbar">
        <div className="flex flex-wrap gap-x-12 gap-y-20 justify-start content-start">
          {patients.filter(p => !p.paid).map(p => (
            <ToonCharacter 
              key={p.id} 
              patient={p} 
              onClick={onCheckout} 
              onDelete={onDelete}
              isHighlighted={p.isFlagged} 
              isCheckout={p.status === 'checkout'}
            />
          ))}
          {patients.filter(p => !p.paid).length === 0 && (
            <div className="w-full h-32 flex flex-col items-center justify-center text-slate-300 font-bold border-4 border-dashed border-slate-200 rounded-xl mt-4 opacity-60">
              <ShieldCheck size={32} className="mb-1 text-green-200"/>
              <span className="text-xs">SALA VAZIA</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- MODAIS ---

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, roomName }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[300] p-4 animate-in zoom-in-95 duration-200">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-sm border-4 border-red-600 text-center">
        <div className="flex justify-center mb-4 text-red-600">
          <AlertCircle size={64} strokeWidth={1.5} />
        </div>
        <h2 className="text-xl font-black uppercase text-slate-800 mb-2">EXCLUIR SALA?</h2>
        <p className="text-sm text-slate-600 mb-6 font-bold">
          Você está prestes a apagar a sala <span className="text-red-600 bg-red-100 px-1 rounded">{roomName}</span> e todos os pacientes dentro dela. <br/><br/>Essa ação não pode ser desfeita.
        </p>
        <div className="flex gap-2">
          <button onClick={onConfirm} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-lg shadow-lg border-b-4 border-red-800 active:border-b-0 active:translate-y-1 transition-all">
            SIM, APAGAR TUDO
          </button>
          <button onClick={onClose} className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold py-3 rounded-lg">
            CANCELAR
          </button>
        </div>
      </div>
    </div>
  );
}

const AuditModal = ({ isOpen, onClose, onProcess, targetRoom }) => {
  const [textData, setTextData] = useState('');
  if (!isOpen) return null;

  const handleProcess = () => {
    const guides = textData.split(/\n|\t|,|;|\s+/).map(s => s.trim()).filter(s => s.length > 0);
    onProcess(guides, targetRoom);
    setTextData('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[250] p-4">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md border-4 border-orange-600">
        <h2 className="text-xl font-black uppercase text-slate-800 mb-2 flex items-center gap-2">
          <FileCheck className="text-orange-600" /> Conferência de Pagamento
        </h2>
        <p className="text-sm text-slate-600 mb-4">
          Cole abaixo os números das <strong>Guias Pagas</strong>.<br/>
          O sistema irá marcar os bonecos em <span className="text-red-600 font-bold">VERMELHO</span> na sala {targetRoom}.
        </p>
        <textarea
          className="w-full h-40 p-3 border-2 border-slate-300 rounded-lg font-mono text-xs bg-orange-50 focus:border-orange-500 outline-none"
          placeholder={`Cole aqui a lista de guias...\n34234234\n54645645\n...`}
          value={textData}
          onChange={(e) => setTextData(e.target.value)}
          autoFocus
        />
        <div className="flex gap-2 mt-4">
          <button onClick={handleProcess} className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-lg shadow-lg">
            CONFERIR E MARCAR
          </button>
          <button onClick={onClose} className="px-4 font-bold text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

const ImportToRoomModal = ({ isOpen, onClose, onImport, targetRoom }) => {
  const [textData, setTextData] = useState('');
  if (!isOpen) return null;

  const handleProcess = () => {
    const rows = textData.trim().split('\n');
    const processed = [];
    
    rows.forEach((row, index) => {
      if (!row.trim()) return;
      let cols = row.split('\t');
      if (cols.length < 2) cols = row.split(';'); 

      // Header Check: Se a 4ª coluna (valor) não for número, pula
      if (index === 0) {
         const valCheck = cols[3] ? cols[3].replace(/[R$\s]/g, '').replace(',', '.') : 'ABC';
         if (isNaN(parseFloat(valCheck))) return;
      }

      if (cols.length >= 2) {
        const guia = cols[0]?.trim();
        const nomeFull = cols[1]?.trim() || 'Sem Nome';
        const exame = cols[2]?.trim() || 'Geral';
        const valorRaw = cols[3] ? cols[3].replace(/[R$\s]/g, '').replace(',', '.') : '0';
        const valor = parseFloat(valorRaw) || 0;

        processed.push({
            id: generateId(),
            guia, nome: nomeFull, remessa: targetRoom, exame, valor
        });
      }
    });
    onImport(processed);
    setTextData('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[250] p-4">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-2xl border-4 border-slate-800">
        <h2 className="text-2xl font-black uppercase text-slate-800 mb-2 flex items-center gap-2">
          <FileSpreadsheet className="text-green-600" /> Importar para: <span className="text-blue-600">{targetRoom}</span>
        </h2>
        <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500 mb-4 text-sm text-slate-700">
            <p className="font-bold mb-1">Cole os dados (Excel):</p>
            <p className="text-xs mt-1 text-slate-500 font-mono bg-slate-200 p-2 rounded inline-block">
              GUIA | NOME | EXAME | VALOR
            </p>
        </div>
        <textarea
          className="w-full h-48 p-4 border-2 border-slate-300 rounded-lg font-mono text-xs bg-slate-50 focus:border-blue-500 outline-none"
          placeholder={`1001\tJoão Silva\tRaio-X\t50,00\n1002\tMaria\tSangue\t20,00`}
          value={textData}
          onChange={(e) => setTextData(e.target.value)}
        />
        <div className="flex gap-4 mt-4">
          <button onClick={handleProcess} className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg shadow-lg border-b-4 border-green-800 active:border-b-0 active:translate-y-1 transition-all">
            PROCESSAR DADOS
          </button>
          <button onClick={onClose} className="px-6 font-bold text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

const CreateRoomModal = ({ isOpen, onClose, onCreate }) => {
  const [roomName, setRoomName] = useState('');
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[250] p-4">
      <div className="bg-white p-6 rounded-xl shadow-2xl w-full max-w-md border-4 border-slate-800">
        <h2 className="text-xl font-black uppercase text-slate-800 mb-4 flex items-center gap-2">
          <Home className="text-blue-600" /> Nova Sala
        </h2>
        <input 
          className="w-full p-3 border-2 border-slate-300 rounded-lg font-bold uppercase mb-4 outline-none focus:border-blue-500"
          placeholder="Nome da Sala (Ex: UTI 01)"
          value={roomName}
          onChange={e => setRoomName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && roomName && (onCreate(roomName), setRoomName(''))}
          autoFocus
        />
        <div className="flex gap-2">
          <button 
            onClick={() => { if(roomName) onCreate(roomName); setRoomName(''); }} 
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg"
          >
            CRIAR SALA
          </button>
          <button onClick={onClose} className="px-4 font-bold text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
        </div>
      </div>
    </div>
  );
};

const PatientDetailsModal = ({ patient, onClose, onCheckout }) => {
  if (!patient) return null;
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[200] p-4 animate-in zoom-in-95 duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border-4 border-slate-800 overflow-hidden">
        <div className={`p-6 text-white flex justify-between items-start ${patient.isFlagged ? 'bg-red-600' : 'bg-slate-800'}`}>
          <div>
             <h2 className="text-xl font-black uppercase">{patient.nome}</h2>
             <span className="bg-yellow-500 text-yellow-900 text-xs font-bold px-2 py-0.5 rounded mt-1 inline-block">GUIA {patient.guia}</span>
             {patient.isFlagged && <div className="mt-2 bg-white text-red-600 text-xs font-black px-2 py-1 rounded inline-block ml-2">ENCONTRADO NA GUIA PG</div>}
          </div>
          <button onClick={onClose}><X/></button>
        </div>
        <div className="p-6 bg-slate-100">
          <div className="bg-white rounded-xl p-4 border-2 border-slate-200 shadow-sm mb-4">
             <div className="flex justify-between mb-2 border-b pb-2"><span className="text-xs font-bold text-slate-400 uppercase">Sala Atual</span><span className="font-bold">{patient.remessa}</span></div>
             <ul className="space-y-2">
               {patient.exames.map((ex, i) => (
                 <li key={i} className="flex justify-between text-sm bg-slate-50 p-2 rounded border border-slate-100">
                   <span>{ex.nome}</span><span className="font-bold">{formatCurrency(ex.valor)}</span>
                 </li>
               ))}
             </ul>
             <div className="mt-4 pt-3 border-t-2 border-slate-100 flex justify-between items-center">
               <span className="font-black text-slate-500">TOTAL</span><span className="font-black text-2xl text-green-600">{formatCurrency(patient.valorTotal)}</span>
             </div>
          </div>
          <button onClick={() => onCheckout(patient)} className="w-full bg-green-500 hover:bg-green-600 text-white font-black py-4 rounded-xl shadow-[0_4px_0_rgb(21,128,61)] active:shadow-none active:translate-y-[4px] transition-all flex items-center justify-center gap-2 uppercase">
            <CreditCard/> PAGAR / BAIXAR
          </button>
        </div>
      </div>
    </div>
  );
};

// --- APP PRINCIPAL ---
function HospitalGame() {
  const [patients, setPatients] = useState([]);
  const [financialRecords, setFinancialRecords] = useState([]);
  const [customRooms, setCustomRooms] = useState([]);
  
  const [showCreateRoomModal, setShowCreateRoomModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [targetRoomForImport, setTargetRoomForImport] = useState(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [targetRoomForAudit, setTargetRoomForAudit] = useState(null);
  const [roomToDelete, setRoomToDelete] = useState(null);

  const [selectedPatient, setSelectedPatient] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [currentRoomFilter, setCurrentRoomFilter] = useState('TODAS');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('hospSim_v9');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.patients) setPatients(data.patients);
        if (data.records) setFinancialRecords(data.records);
        if (data.customRooms) setCustomRooms(data.customRooms);
      } catch (e) { console.error("Erro ao carregar save", e); }
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('hospSim_v9', JSON.stringify({ patients, records: financialRecords, customRooms }));
    } catch (e) { console.error("Erro ao salvar", e); }
  }, [patients, financialRecords, customRooms]);

  const allRoomNames = useMemo(() => {
    const patientRooms = new Set(patients.map(p => p.remessa));
    const all = new Set([...patientRooms, ...customRooms]);
    return Array.from(all).sort();
  }, [patients, customRooms]);

  const roomsToRender = useMemo(() => {
    let list = currentRoomFilter === 'TODAS' ? allRoomNames : [currentRoomFilter];
    if (searchTerm) list = allRoomNames; 
    return list;
  }, [allRoomNames, currentRoomFilter, searchTerm]);

  const getPatientsForRoom = (roomName) => {
    let list = patients.filter(p => p.remessa === roomName);
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      list = list.filter(p => p.nome.toLowerCase().includes(term) || p.guia.includes(term));
    }
    return list;
  };

  const globalPending = useMemo(() => {
    return patients.reduce((acc, p) => !p.paid ? acc + p.valorTotal : acc, 0);
  }, [patients]);

  const handleCreateRoom = (name) => {
    const upperName = name.toUpperCase().trim();
    if (!customRooms.includes(upperName)) {
      setCustomRooms(prev => [...prev, upperName]);
    }
    setShowCreateRoomModal(false);
  };

  const handleRenameRemessa = (oldName, newName) => {
    setPatients(prev => prev.map(p => p.remessa === oldName ? { ...p, remessa: newName } : p));
    setCustomRooms(prev => prev.map(r => r === oldName ? newName : r));
    if (currentRoomFilter === oldName) setCurrentRoomFilter(newName);
  };

  const handleImportPatients = (rawList) => {
    const batchMap = {};
    rawList.forEach(raw => {
      const key = raw.guia + raw.remessa;
      if (batchMap[key]) {
        batchMap[key].exames.push({ nome: raw.exame, valor: raw.valor });
        batchMap[key].valorTotal += raw.valor;
      } else {
        batchMap[key] = {
            id: raw.id, guia: raw.guia, nome: raw.nome, remessa: raw.remessa,
            exames: [{ nome: raw.exame, valor: raw.valor }],
            valorTotal: raw.valor, status: 'espera', paid: false, isFlagged: false, x: 0, y: 0
        };
      }
    });
    setPatients(prev => [...prev, ...Object.values(batchMap)]);
  };

  const handleDelete = (id) => setPatients(prev => prev.filter(p => p.id !== id));

  const confirmDeleteRoom = () => {
    if (roomToDelete) {
      setPatients(prev => prev.filter(p => p.remessa !== roomToDelete));
      setCustomRooms(prev => prev.filter(r => r !== roomToDelete));
      if (currentRoomFilter === roomToDelete) setCurrentRoomFilter('TODAS');
      setRoomToDelete(null);
    }
  };

  const handleCheckout = (patient) => {
    setSelectedPatient(null);
    setPatients(prev => prev.map(p => p.id === patient.id ? { ...p, status: 'checkout' } : p));
    setTimeout(() => {
      setFinancialRecords(prev => [...prev, { ...patient, checkoutDate: new Date(), isPaid: true }]);
      setPatients(prev => prev.map(p => p.id === patient.id ? { ...p, paid: true, status: 'checkout' } : p));
    }, 1000);
  };

  const handleAuditGuides = (guideList, roomName) => {
    setPatients(prev => prev.map(p => {
      if (p.remessa === roomName && !p.paid && guideList.includes(p.guia)) {
        return { ...p, isFlagged: true };
      }
      return p;
    }));
  };

  const handleBatchCheckout = (roomName) => {
    const flaggedPatients = patients.filter(p => p.remessa === roomName && p.isFlagged && !p.paid);
    if (flaggedPatients.length === 0) return;

    setPatients(prev => prev.map(p => (p.remessa === roomName && p.isFlagged && !p.paid) ? { ...p, status: 'checkout' } : p));

    setTimeout(() => {
      setFinancialRecords(prev => [...prev, ...flaggedPatients.map(p => ({ ...p, checkoutDate: new Date(), isPaid: true }))]);
      setPatients(prev => prev.map(p => (p.remessa === roomName && p.isFlagged && !p.paid) ? { ...p, paid: true, status: 'checkout' } : p));
    }, 1500);
  };

  const handleDownloadBackup = () => {
    const dataStr = JSON.stringify({ patients, records: financialRecords, customRooms });
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hosp_sim_backup.json`;
    a.click();
  };

  const handleRestoreBackup = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (data.patients) setPatients(data.patients);
        if (data.records) setFinancialRecords(data.records);
        if (data.customRooms) setCustomRooms(data.customRooms || []);
        alert("Backup restaurado com sucesso!");
      } catch (err) {
        alert("Erro ao ler arquivo de backup.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="h-screen w-full bg-[#1e293b] overflow-hidden font-sans text-slate-800 flex flex-col">
      <div className="bg-slate-900 text-white p-3 shadow-2xl z-50 flex flex-wrap justify-between items-center border-b-4 border-black min-h-20 gap-3 shrink-0">
        
        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-2xl font-black italic tracking-widest text-blue-500 hidden md:block">HOSP<span className="text-yellow-400">SIM</span></div>
          
          <button onClick={() => setShowCreateRoomModal(true)} className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg font-bold border-b-4 border-emerald-800 active:border-b-0 active:translate-y-1 transition-all flex gap-2 text-sm items-center shadow-lg">
             <Home size={18}/> CRIAR SALA
          </button>

          <div className="relative z-50">
             <div className="flex items-center bg-slate-800 border-2 border-slate-600 rounded-lg overflow-hidden group focus-within:border-yellow-400 transition-colors">
                <div className="bg-slate-700 p-2 border-r border-slate-600">
                  <Filter size={18} className="text-slate-300"/>
                </div>
                <select 
                  className="bg-slate-800 text-white text-sm font-bold p-2 pr-8 outline-none cursor-pointer appearance-none min-w-[150px] sm:min-w-[200px] uppercase"
                  value={currentRoomFilter}
                  onChange={(e) => setCurrentRoomFilter(e.target.value)}
                >
                  <option value="TODAS">🗺️ VISÃO GERAL</option>
                  <optgroup label="MINHAS SALAS">
                    {allRoomNames.map(name => (
                      <option key={name} value={name}>🏥 {name}</option>
                    ))}
                  </optgroup>
                </select>
                <ChevronDown size={16} className="absolute right-2 text-slate-400 pointer-events-none"/>
             </div>
          </div>

          <div className="relative">
             <div className="flex items-center bg-slate-800 border-2 border-slate-600 rounded-lg overflow-hidden group focus-within:border-blue-400 transition-colors">
                <div className="bg-slate-700 p-2 border-r border-slate-600">
                  <Search size={18} className="text-slate-300"/>
                </div>
                <input 
                  className="bg-slate-800 text-white text-sm font-bold p-2 outline-none w-32 sm:w-40 placeholder-slate-500 uppercase"
                  placeholder="BUSCAR..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
             </div>
          </div>

          <button onClick={handleDownloadBackup} className="bg-slate-700 hover:bg-slate-600 px-3 py-2 rounded-lg border-b-4 border-slate-950 active:border-b-0 active:translate-y-1 transition-all" title="Baixar Backup">
             <Download size={18}/>
          </button>
          <label className="bg-slate-700 hover:bg-slate-600 px-3 py-2 rounded-lg border-b-4 border-slate-950 active:border-b-0 active:translate-y-1 transition-all cursor-pointer" title="Carregar Backup">
             <FolderUp size={18}/>
             <input type="file" className="hidden" accept=".json" onChange={handleRestoreBackup} />
          </label>
        </div>

        <div className="bg-slate-800 px-4 py-1 rounded-xl border-2 border-slate-700 flex flex-col items-end min-w-[150px]">
           <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">CAIXA (PENDENTE)</span>
           <span className="text-xl font-black text-red-500 leading-none drop-shadow">{formatCurrency(globalPending)}</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-[#334155] relative p-6 cursor-grab active:cursor-grabbing custom-scrollbar">
        <div className="flex flex-wrap items-start content-start gap-8 transition-transform origin-top-left pb-20" style={{ transform: `scale(${zoom})`, width: 'fit-content' }}>
          
          {roomsToRender.map(roomName => (
            <BatchRoom 
              key={roomName}
              remessaName={roomName}
              patients={getPatientsForRoom(roomName)}
              onCheckout={(p) => setSelectedPatient(p)}
              onDelete={handleDelete}
              onDeleteRoom={(room) => setRoomToDelete(room)}
              onRename={handleRenameRemessa}
              isFocused={currentRoomFilter === roomName}
              onImportClick={(room) => {
                setTargetRoomForImport(room);
                setShowImportModal(true);
              }}
              onAuditClick={(room) => {
                setTargetRoomForAudit(room);
                setShowAuditModal(true);
              }}
              onBatchCheckout={handleBatchCheckout}
            />
          ))}

          {allRoomNames.length === 0 && (
            <div className="w-full h-[400px] flex flex-col items-center justify-center text-slate-500 border-4 border-dashed border-slate-600 rounded-3xl p-10 opacity-50">
              <LayoutGrid size={64} className="mb-4"/>
              <h2 className="text-2xl font-bold">NENHUMA SALA CRIADA</h2>
              <p className="mt-2">Use o botão "CRIAR SALA" acima.</p>
            </div>
          )}
        </div>
        
        <div className="fixed bottom-6 right-6 w-[200px] h-[100px] bg-slate-800 border-b-4 border-slate-950 rounded-xl flex items-center justify-center z-10 shadow-2xl pointer-events-none opacity-90">
             <div className="text-center">
               <CreditCard size={32} className="text-yellow-400 mx-auto mb-1"/>
               <div className="bg-black/50 px-3 py-0.5 rounded text-white font-black text-xs border border-white/20">CAIXA CENTRAL</div>
             </div>
        </div>
      </div>

      <div className="fixed bottom-6 left-6 flex gap-2 z-[100]">
        <button onClick={() => setZoom(z => Math.min(z + 0.1, 1.5))} className="bg-white p-2 rounded shadow-lg hover:bg-slate-100 border border-slate-300 text-slate-700"><ZoomIn size={20}/></button>
        <button onClick={() => setZoom(z => Math.max(z - 0.1, 0.5))} className="bg-white p-2 rounded shadow-lg hover:bg-slate-100 border border-slate-300 text-slate-700"><ZoomOut size={20}/></button>
      </div>

      {/* MODAIS */}
      <ImportToRoomModal 
        isOpen={showImportModal} 
        onClose={() => setShowImportModal(false)} 
        onImport={handleImportPatients} 
        targetRoom={targetRoomForImport} 
      />
      
      <CreateRoomModal isOpen={showCreateRoomModal} onClose={() => setShowCreateRoomModal(false)} onCreate={handleCreateRoom} />
      
      <AuditModal 
        isOpen={showAuditModal} 
        onClose={() => setShowAuditModal(false)} 
        onProcess={handleAuditGuides}
        targetRoom={targetRoomForAudit}
      />

      <DeleteConfirmationModal
        isOpen={!!roomToDelete}
        onClose={() => setRoomToDelete(null)}
        onConfirm={confirmDeleteRoom}
        roomName={roomToDelete}
      />

      {selectedPatient && (
        <PatientDetailsModal patient={selectedPatient} onClose={() => setSelectedPatient(null)} onCheckout={handleCheckout} />
      )}
    </div>
  );
}

export default HospitalGame;
