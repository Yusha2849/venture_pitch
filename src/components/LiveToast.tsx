/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { useDatabase } from '../context/DatabaseContext.tsx';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export const LiveToast: React.FC = () => {
  const { toast, clearToast } = useDatabase();

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        clearToast();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast, clearToast]);

  if (!toast) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-3 px-4 py-3 rounded-xl shadow-2xl border glass-panel transition-all duration-300 transform scale-100 glow-purple">
      {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
      {toast.type === 'error' && <AlertTriangle className="w-5 h-5 text-rose-500" />}
      {toast.type === 'info' && <Info className="w-5 h-5 text-teal-400" />}
      
      <p className="text-sm font-medium text-gray-100 max-w-sm">{toast.message}</p>
      
      <button 
        onClick={clearToast}
        className="text-gray-400 hover:text-white transition-colors duration-200 p-0.5 rounded-lg hover:bg-gray-800"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
