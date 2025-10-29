"use client";

import { useState } from "react";

interface Version {
  id: string;
  versionNumber: number;
  timestamp: string;
  message: string;
  documentURL: string;
  data: any;
}

interface VersionHistoryProps {
  versions: Version[];
  onSelectVersion: (version: Version) => void;
  compareMode: boolean;
  onCompare: (v1: Version, v2: Version) => void;
}

export default function VersionHistory({ 
  versions, 
  onSelectVersion, 
  compareMode, 
  onCompare 
}: VersionHistoryProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggleSelect = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(s => s !== id));
    } else if (selected.length < 2) {
      setSelected([...selected, id]);
    }
  };

  const handleCompare = () => {
    if (selected.length === 2) {
      const v1 = versions.find(v => v.id === selected[0]);
      const v2 = versions.find(v => v.id === selected[1]);
      if (v1 && v2) {
        onCompare(v1, v2);
        setSelected([]); // Reset selection
      }
    }
  };

  if (versions.length === 0) {
    return <div className="text-gray-400">No versions yet</div>;
  }

  return (
    <div className="bg-white dark:bg-zinc-900 p-4 rounded">
      <h2 className="text-lg font-bold mb-4 dark:text-white">Versions</h2>
      
      {compareMode && selected.length === 2 && (
        <button 
          onClick={handleCompare}
          className="w-full mb-4 px-4 py-2 bg-green-600 text-white rounded"
        >
          Compare Selected
        </button>
      )}

      <div className="space-y-2">
        {versions.map((v) => (
          <div key={v.id} className="flex items-center gap-2">
            {compareMode && (
              <input 
                type="checkbox"
                checked={selected.includes(v.id)}
                onChange={() => toggleSelect(v.id)}
                disabled={!selected.includes(v.id) && selected.length >= 2}
              />
            )}
            <button
              onClick={() => !compareMode && onSelectVersion(v)}
              disabled={compareMode}
              className="flex-1 text-left p-3 bg-gray-100 dark:bg-zinc-800 rounded hover:bg-gray-200 dark:hover:bg-zinc-700 disabled:opacity-50"
            >
              <div className="font-semibold dark:text-white">{v.message}</div>
              <div className="text-sm text-gray-500">
                {new Date(v.timestamp).toLocaleString()}
              </div>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}