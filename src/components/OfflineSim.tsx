/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, CloudLightning, ArrowUpCircle } from 'lucide-react';
import { Language } from '../types';
import { translations } from './LanguageSelector';

interface OfflineSimProps {
  currentLang: Language;
  onSyncCompleted: () => void;
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
}

export default function OfflineSim({ currentLang, onSyncCompleted, isOnline, setIsOnline }: OfflineSimProps) {
  const [offlineCount, setOfflineCount] = useState<number>(0);
  const [syncing, setSyncing] = useState<boolean>(false);
  const t = translations[currentLang];

  const updateOfflineCount = () => {
    try {
      const offlineOrders = JSON.parse(localStorage.getItem('nino_offline_orders') || '[]');
      setOfflineCount(offlineOrders.length);
    } catch {
      setOfflineCount(0);
    }
  };

  useEffect(() => {
    updateOfflineCount();

    // Listen to storage events to update badge if orders change
    window.addEventListener('storage', updateOfflineCount);
    const interval = setInterval(updateOfflineCount, 2500);

    return () => {
      window.removeEventListener('storage', updateOfflineCount);
      clearInterval(interval);
    };
  }, []);

  // Sync offline queued orders to express backend
  const triggerSyncSync = async () => {
    if (!isOnline) return;
    try {
      const offlineOrders = JSON.parse(localStorage.getItem('nino_offline_orders') || '[]');
      if (offlineOrders.length === 0) return;

      setSyncing(true);

      for (const ord of offlineOrders) {
        await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...ord,
            syncedOffline: true
          })
        });
      }

      // Clear sync logs empty
      localStorage.setItem('nino_offline_orders', '[]');
      updateOfflineCount();
      onSyncCompleted();
    } catch (err) {
      console.error("Offline sync error: ", err);
    } finally {
      setSyncing(false);
    }
  };

  // Auto-sync when online restores
  useEffect(() => {
    if (isOnline && offlineCount > 0) {
      triggerSyncSync();
    }
  }, [isOnline, offlineCount]);

  return (
    <div className="bg-black/90 border border-gray-800 rounded-lg p-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md" id="offline_sim_box">
      <div className="flex items-center gap-2">
        <span className="relative flex h-3 w-3">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isOnline ? 'bg-green-400' : 'bg-red-400'}`}></span>
          <span className={`relative inline-flex rounded-full h-3 w-3 ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></span>
        </span>
        <div className="text-left">
          <p className="text-xs font-semibold text-white flex items-center gap-1">
            {isOnline ? (
              <>
                <Wifi size={13} className="text-green-400" />
                <span>{t.title} - {currentLang === 'en' ? 'Online Mode' : 'وضع الاتصال بالإنترنت'}</span>
              </>
            ) : (
              <>
                <WifiOff size={13} className="text-red-400 animate-pulse" />
                <span className="text-red-400">{currentLang === 'en' ? 'Offline Mode Active' : 'وضع عدم الاتصال بالإنترنت'}</span>
              </>
            )}
          </p>
          {!isOnline && (
            <p className="text-[10px] text-gray-400 max-w-xs mt-0.5">
              {t.offline_warn}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Toggle Simulated Network State */}
        <button
          onClick={() => setIsOnline(!isOnline)}
          className={`px-3 py-1 text-[11px] font-bold rounded cursor-pointer transition-all border ${
            isOnline 
              ? 'bg-red-950/40 border-red-800 text-red-400 hover:bg-red-900/60' 
              : 'bg-green-950/40 border-green-800 text-green-400 hover:bg-green-900/60'
          }`}
          id="btn_network_sim_toggle"
        >
          {isOnline 
            ? (currentLang === 'en' ? 'Simulate Disconnect 🔌' : 'محاكاة قطع الاتصال 🔌') 
            : (currentLang === 'en' ? 'Simulate Reconnect 📶' : 'محاكاة إعادة الاتصال 📶')
          }
        </button>

        {offlineCount > 0 && (
          <button
            onClick={triggerSyncSync}
            disabled={!isOnline || syncing}
            className={`px-3 py-1 text-[11px] font-bold rounded flex items-center gap-1.5 transition-all cursor-pointer ${
              isOnline 
                ? 'bg-amber-500 hover:bg-amber-600 text-black' 
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
            id="btn_sync_trigger_offline"
          >
            {syncing ? (
              <CloudLightning size={12} className="animate-spin" />
            ) : (
              <ArrowUpCircle size={12} />
            )}
            <span>
              {t.offline_sync_btn} ({offlineCount})
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
