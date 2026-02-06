'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function SupabaseDebug() {
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [errorMsg, setErrorMsg] = useState('');
  const [dbStatus, setDbStatus] = useState<any>(null);

  useEffect(() => {
    async function checkConnection() {
      try {
        // 1. Check Auth connection
        const { data: authData, error: authError } = await supabase.auth.getSession();
        if (authError) throw authError;

        // 2. Check Database connection by trying to list tables or select from a known table
        // We'll try to select from categories which we just created
        const { data, error } = await supabase.from('categories').select('id').limit(1);
        
        if (error) {
          // If table doesn't exist yet, it's a specific error
          if (error.code === '42P01') {
            setStatus('error');
            setErrorMsg('Table "categories" not found. Please run the SQL script in Supabase SQL Editor.');
          } else {
            throw error;
          }
        } else {
          setStatus('connected');
        }
      } catch (err: any) {
        setStatus('error');
        setErrorMsg(err.message || 'Unknown connection error');
        console.error('[SupabaseDebug] Connection error:', err);
      }
    }

    checkConnection();
    
    // 3. Monitor Realtime channel status
    const channel = supabase.channel('system-status')
      .subscribe((status) => {
        setDbStatus(status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  if (status === 'connected' && dbStatus === 'SUBSCRIBED') return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 p-4 rounded-lg shadow-xl border bg-white max-w-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-3 h-3 rounded-full ${
          status === 'connected' ? 'bg-green-500' : status === 'error' ? 'bg-red-500' : 'bg-yellow-500'
        }`} />
        <span className="font-bold text-sm">Supabase Status</span>
      </div>
      
      {status === 'checking' && <p className="text-xs text-gray-500">Đang kiểm tra kết nối...</p>}
      
      {status === 'connected' && (
        <div className="text-xs space-y-1">
          <p className="text-green-600 font-medium">✓ Đã kết nối API</p>
          <p className={dbStatus === 'SUBSCRIBED' ? 'text-green-600' : 'text-yellow-600'}>
            {dbStatus === 'SUBSCRIBED' ? '✓ Đã bật Realtime' : `⚠ Realtime: ${dbStatus || 'đang nối...'}`}
          </p>
        </div>
      )}
      
      {status === 'error' && (
        <div className="text-xs">
          <p className="text-red-600 font-medium underline mb-1">Lỗi kết nối:</p>
          <p className="text-red-500 break-words">{errorMsg}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-2 px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
          >
            Thử lại
          </button>
        </div>
      )}
    </div>
  );
}
