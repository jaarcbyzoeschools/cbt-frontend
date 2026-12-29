// ================================================================
//  CBT SYSTEM — JAMB MOCK CANDIDATE LOBBY
//  File : src/pages/mock/MockLobby.tsx
//  Shown by CandidateLobbyPage when the candidate's batch is a mock.
// ================================================================

import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, FileText, GraduationCap, LogOut, RefreshCw } from 'lucide-react';
import axiosInstance from '../../api/axiosInstance';
import { useAuth } from '../../context/useAuth';
import type { MockLobbyResponse } from '../../types/mock';
import { apiError } from '../admin/training/trainingHelpers';
import { MockLobbyAction } from './MockLobbyAction';
import { MockLobbyResult } from './MockLobbyResult';
import { PracticeCard } from './practice/PracticeCard';

export default function MockLobby(): React.JSX.Element {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData]       = useState<MockLobbyResponse | null>(null);
  const [error, setError]     = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true); setError(null);
    try {
      const res = await axiosInstance.get<MockLobbyResponse>('/api/mock/me');
      setData(res.data);
    } catch (e: unknown) {
      setError(apiError(e, 'Could not load your mock exam. Check that the CBT server is on.'));
    } finally { setLoading(false); }
  }, []);

  useEffect((): void => { void load(); }, [load]);

  const start = (): void => { void navigate('/mock/exam'); };

  return (
    <div className="min-h-screen bg-[#F4FBF6]">
      <header className="bg-white border-b border-[#D7F2E0]">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#4AE17A] flex items-center justify-center flex-shrink-0">
            <GraduationCap size={18} className="text-[#0B1F14]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[#0B1F14] text-base font-bold truncate">JAMB Mock Exam</p>
            <p className="text-[#6B8479] text-sm truncate">{data?.candidate.batch_name ?? ''}</p>
          </div>
          <button type="button" onClick={() => logout('/login/training')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-[#3D5347] border border-[#D7F2E0] hover:bg-[#FEF2F2] hover:text-[#991B1B]">
            <LogOut size={15} /> Log out
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-5">
        {data !== null && <h1 className="text-[#0B1F14] text-2xl font-bold">Welcome, {data.candidate.full_name.split(' ')[0]}</h1>}

        {error !== null && (
          <div className="flex items-center gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-5 py-4">
            <AlertCircle size={18} className="text-[#991B1B]" />
            <p className="text-[#991B1B] text-base flex-1">{error}</p>
            <button type="button" onClick={() => void load()} className="p-2 rounded-lg text-[#991B1B] hover:bg-[#FCA5A5]/30"><RefreshCw size={16} /></button>
          </div>
        )}

        {loading && data === null && <div className="h-24 rounded-2xl bg-white border border-[#D7F2E0] animate-pulse" />}

        {data !== null && (
          <>
            {data.practice != null && (data.practice.state !== 'over' || data.practice.resumable) && data.status !== 'submitted' && (
              <PracticeCard practice={data.practice} onStart={() => { void navigate('/mock/practice'); }} />
            )}
            <MockLobbyAction data={data} onStart={start} />
            {data.results_released && data.result !== null && data.result.results_visible && <MockLobbyResult result={data.result} />}
            {data.subjects.length > 0 && (
              <div className="bg-white border border-[#D7F2E0] rounded-2xl">
                <p className="px-5 py-3 text-[#0B1F14] text-base font-bold border-b border-[#D7F2E0]">Your subjects</p>
                <ul className="divide-y divide-[#D7F2E0]">
                  {data.subjects.map((s) => (
                    <li key={s.exam_id} className="flex items-center gap-3 px-5 py-3">
                      <FileText size={18} className="text-[#3D5347]" />
                      <span className="flex-1 text-[#0B1F14] text-base font-semibold">{s.title}</span>
                      <span className="text-[#6B8479] text-sm">{s.total_questions} questions</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
