import { useRef, useState } from 'react';
import { useSimulationStore } from '@hooks/useSimulationStore';
import { IProcess } from '@models/types';
import { COLOR_PALETTE } from '@utils/constants';

export default function CsvImport() {
  const { setProcesses } = useSimulationStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState<IProcess[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parseCSV = (text: string): IProcess[] => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) throw new Error('CSV must have a header row and at least one data row');

    const header = lines[0].toLowerCase().replace(/\r/g, '');
    const cols = header.split(',').map((h) => h.trim());

    const pidIdx = cols.findIndex((c) => c === 'pid' || c === 'process_id' || c === 'id');
    const atIdx = cols.findIndex((c) => c === 'arrival_time' || c === 'arrivaltime' || c === 'arrival');
    const btIdx = cols.findIndex((c) => c === 'burst_time' || c === 'bursttime' || c === 'burst');
    const prIdx = cols.findIndex((c) => c === 'priority');

    if (btIdx === -1) throw new Error('CSV must have a burst_time (or burst) column');
    if (atIdx === -1) throw new Error('CSV must have an arrival_time (or arrival) column');

    const processes: IProcess[] = [];
    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].replace(/\r/g, '').split(',').map((c) => c.trim());
      if (row.length < 2 || row.every((c) => !c)) continue;

      const pid = pidIdx >= 0 ? row[pidIdx] : `P${i}`;
      const arrivalTime = parseFloat(row[atIdx]);
      const burstTime = parseFloat(row[btIdx]);
      const priority = prIdx >= 0 ? parseInt(row[prIdx]) || 0 : 0;

      if (isNaN(arrivalTime) || isNaN(burstTime) || burstTime <= 0) continue;

      processes.push({
        pid,
        arrivalTime,
        burstTime,
        priority,
        color: COLOR_PALETTE[(i - 1) % COLOR_PALETTE.length]
      });
    }

    if (processes.length === 0) throw new Error('No valid processes found in CSV');
    return processes;
  };

  const handleFile = (file: File) => {
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = parseCSV(text);
        setPreview(parsed);
      } catch (err: any) {
        setError(err.message);
        setPreview(null);
      }
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.name.endsWith('.csv')) handleFile(file);
    else setError('Please drop a .csv file');
  };

  const confirmImport = () => {
    if (preview) {
      setProcesses(preview);
      setPreview(null);
    }
  };

  const downloadTemplate = () => {
    const template = 'pid,arrival_time,burst_time,priority\nP1,0,5,2\nP2,1,3,1\nP3,2,8,3\nP4,3,2,0\nP5,4,4,2\n';
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'processes_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass p-5 animate-fade-in">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <span className="text-lg">📄</span> CSV Import
        </h3>
        <button onClick={downloadTemplate} className="btn-secondary text-xs">
          ⬇ Template
        </button>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-indigo-400 bg-indigo-500/10'
            : 'border-white/10 hover:border-indigo-500/30 hover:bg-white/[0.02]'
        }`}
      >
        <p className="text-2xl mb-1">{isDragging ? '📥' : '📁'}</p>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          Drop CSV here or click to browse
        </p>
        <p className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
          Columns: pid, arrival_time, burst_time, priority
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        className="hidden"
      />

      {/* Error */}
      {error && (
        <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
          {error}
        </div>
      )}

      {/* Preview */}
      {preview && (
        <div className="mt-3 animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              Preview ({preview.length} processes)
            </p>
            <div className="flex gap-2">
              <button onClick={() => setPreview(null)} className="btn-secondary text-xs">
                Cancel
              </button>
              <button onClick={confirmImport} className="btn-primary text-xs">
                Import
              </button>
            </div>
          </div>
          <div className="glass-sm max-h-32 overflow-y-auto text-xs p-2" style={{ fontFamily: 'Fira Code, monospace' }}>
            {preview.map((p) => (
              <div key={p.pid} className="flex gap-4 py-0.5" style={{ color: 'var(--text-secondary)' }}>
                <span className="text-white font-medium w-10">{p.pid}</span>
                <span>AT={p.arrivalTime}</span>
                <span>BT={p.burstTime}</span>
                <span>Pr={p.priority}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
