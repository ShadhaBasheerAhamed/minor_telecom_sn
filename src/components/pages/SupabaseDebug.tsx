import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

interface LogEntry {
  time: string;
  level: 'info' | 'success' | 'error';
  message: string;
  detail?: string;
}

const TEST_DATA = {
  customers: [
    { id: 'C001', name: 'John Doe', email: 'john@example.com', phone: '+91 98765 43210', plan: 'Premium', status: 'Active', source: 'BSNL', joinDate: '2024-01-15' },
    { id: 'C002', name: 'Jane Smith', email: 'jane@example.com', phone: '+91 98765 43211', plan: 'Basic', status: 'Active', source: 'RMAX', joinDate: '2024-02-20' },
    { id: 'C003', name: 'Mike Johnson', email: 'mike@example.com', phone: '+91 98765 43212', plan: 'Premium', status: 'Suspended', source: 'BSNL', joinDate: '2024-03-10' },
  ],
  complaints: [
    { id: 'T001', userId: 'C001', userName: 'John Doe', subject: 'Internet Connectivity Issue', department: 'Technical', priority: 'High', status: 'In Progress', dateSubmitted: '2024-11-10', description: 'No internet connection for 2 days', source: 'BSNL' },
    { id: 'T002', userId: 'C002', userName: 'Jane Smith', subject: 'Billing Discrepancy', department: 'Billing', priority: 'Medium', status: 'Pending', dateSubmitted: '2024-11-09', description: 'Overcharged in last invoice', source: 'RMAX' },
  ],
  leads: [
    { id: 'L001', name: 'Alice Johnson', company: 'Tech Corp', email: 'alice@techcorp.com', phone: '+91 98765 11111', funnel: 'Qualified', status: 'Hot', source: 'BSNL', notes: 'Interested in premium plans' },
    { id: 'L002', name: 'Bob Williams', company: 'Startup Inc', email: 'bob@startup.com', phone: '+91 98765 22222', funnel: 'Contacted', status: 'Warm', source: 'RMAX', notes: 'Looking for bulk deals' },
  ],
  payments: [
    { id: 'P001', invoiceId: 'INV-001', userId: 'C001', userName: 'John Doe', amount: 5000, date: '2024-11-10', status: 'Paid', source: 'BSNL', method: 'UPI' },
    { id: 'P002', invoiceId: 'INV-002', userId: 'C002', userName: 'Jane Smith', amount: 3000, date: '2024-11-09', status: 'Paid', source: 'RMAX', method: 'Card' },
    { id: 'P003', invoiceId: 'INV-003', userId: 'C003', userName: 'Mike Johnson', amount: 7500, date: '2024-11-08', status: 'Pending', source: 'BSNL', method: 'Net Banking' },
  ],
  departments: [
    { id: 'D001', name: 'Technical', code: 'TECH' },
    { id: 'D002', name: 'Billing', code: 'BILL' },
    { id: 'D003', name: 'Sales', code: 'SALE' },
    { id: 'D004', name: 'Customer Support', code: 'SUP' },
  ],
  designations: [
    { id: 'DG001', title: 'Network Engineer', department: 'Technical' },
    { id: 'DG002', title: 'Billing Executive', department: 'Billing' },
    { id: 'DG003', title: 'Sales Manager', department: 'Sales' },
  ],
  employees: [
    { id: 'E001', name: 'Arjun Mehta', email: 'arjun@telecom.com', department: 'Technical', designation: 'Network Engineer', phone: '+91 98765 99001' },
    { id: 'E002', name: 'Divya Nair', email: 'divya@telecom.com', department: 'Billing', designation: 'Billing Executive', phone: '+91 98765 99002' },
  ],
  users: [
    { id: 'U001', username: 'admin', email: 'admin@telecom.com', role: 'Admin', status: 'Active' },
    { id: 'U002', username: 'operator1', email: 'op1@telecom.com', role: 'Operator', status: 'Active' },
  ],
};

interface SupabaseDebugProps {
  theme: 'light' | 'dark';
}

export function SupabaseDebug({ theme }: SupabaseDebugProps) {
  const isDark = theme === 'dark';
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [running, setRunning] = useState(false);

  const addLog = (level: LogEntry['level'], message: string, detail?: string) => {
    setLogs(prev => [...prev, {
      time: new Date().toLocaleTimeString(),
      level,
      message,
      detail,
    }]);
  };

  const runDiagnostics = async () => {
    setLogs([]);
    setRunning(true);

    // 1. Connection check
    addLog('info', '🔌 Testing Supabase connection...');
    addLog('info', `URL: ${SUPABASE_URL}`);
    addLog('info', `Key: ${SUPABASE_ANON_KEY.slice(0, 20)}...`);

    try {
      // 2. Test connection by querying a table
      const { data, error } = await client.from('customers').select('count').limit(1);
      if (error) {
        addLog('error', '❌ Connection test failed', `${error.message} (code: ${error.code})`);
        if (error.code === '42P01') addLog('error', '⚠️ Table "customers" does not exist — run the SQL from .env first');
        if (error.message?.includes('Invalid API key')) addLog('error', '⚠️ Invalid anon key — check VITE_SUPABASE_ANON_KEY in .env');
        if (error.message?.includes('Failed to fetch')) addLog('error', '⚠️ Cannot reach Supabase — check URL or internet connection');
      } else {
        addLog('success', '✅ Supabase connection OK', JSON.stringify(data));
      }
    } catch (e: unknown) {
      addLog('error', '❌ Network error', String(e));
    }

    // 3. Push test data table by table
    const tables = Object.entries(TEST_DATA) as [string, Record<string, unknown>[]][];
    for (const [table, rows] of tables) {
      addLog('info', `📤 Inserting ${rows.length} rows into "${table}"...`);
      const { error } = await client.from(table).upsert(rows as never[], { onConflict: 'id' });
      if (error) {
        addLog('error', `❌ Failed: ${table}`, `${error.message} (code: ${error.code})`);
        if (error.code === '42P01') addLog('error', `⚠️ Table "${table}" does not exist — check your SQL setup`);
        if (error.code === '42703') addLog('error', `⚠️ Column mismatch in "${table}" — check SQL schema matches the app fields`);
        if (error.code === '23505') addLog('error', `⚠️ Duplicate key in "${table}" — data already exists, that's okay`);
      } else {
        addLog('success', `✅ Inserted into "${table}"`);
      }
    }

    // 4. Read-back check
    addLog('info', '🔍 Verifying data read-back from "customers"...');
    const { data: readBack, error: readErr } = await client.from('customers').select('*');
    if (readErr) {
      addLog('error', '❌ Read-back failed', readErr.message);
    } else {
      addLog('success', `✅ Read back ${readBack?.length ?? 0} customer(s) from Supabase`);
      if (readBack && readBack.length > 0) {
        addLog('info', 'First row: ' + JSON.stringify(readBack[0]));
      }
    }

    setRunning(false);
    addLog('info', '🏁 Diagnostics complete.');
  };

  const clearData = async () => {
    setLogs([]);
    setRunning(true);
    addLog('info', '🗑️ Clearing test data...');
    const tables = Object.keys(TEST_DATA);
    for (const table of tables) {
      const ids = (TEST_DATA as Record<string, { id: string }[]>)[table].map(r => r.id);
      const { error } = await client.from(table).delete().in('id', ids);
      if (error) {
        addLog('error', `❌ Failed to clear ${table}`, error.message);
      } else {
        addLog('success', `✅ Cleared ${table}`);
      }
    }
    setRunning(false);
    addLog('info', '🏁 Clear complete.');
  };

  const logColors: Record<LogEntry['level'], string> = {
    info: isDark ? 'text-gray-300' : 'text-gray-700',
    success: 'text-green-400',
    error: 'text-red-400',
  };

  const logBg: Record<LogEntry['level'], string> = {
    info: '',
    success: isDark ? 'bg-green-500/5' : 'bg-green-50',
    error: isDark ? 'bg-red-500/5' : 'bg-red-50',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className={`text-3xl ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Supabase Diagnostics
          </h1>
          <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Test connection, push sample data, and identify any issues.
          </p>
        </div>
      </div>

      {/* Connection Info */}
      <div className={`p-6 rounded-xl border ${isDark ? 'bg-[#1e293b]/50 border-[#334155]' : 'bg-white/80 border-gray-200'}`}>
        <h2 className={`text-lg mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>Connection Details</h2>
        <div className="space-y-2 font-mono text-sm">
          <div className="flex gap-3">
            <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>URL:</span>
            <span className={isDark ? 'text-cyan-400' : 'text-cyan-600'}>{SUPABASE_URL || '(not set)'}</span>
          </div>
          <div className="flex gap-3">
            <span className={isDark ? 'text-gray-500' : 'text-gray-400'}>Key:</span>
            <span className={isDark ? 'text-cyan-400' : 'text-cyan-600'}>
              {SUPABASE_ANON_KEY ? `${SUPABASE_ANON_KEY.slice(0, 24)}...` : '(not set)'}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4 flex-wrap">
        <button
          onClick={runDiagnostics}
          disabled={running}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
            running
              ? 'opacity-50 cursor-not-allowed bg-cyan-500 text-white'
              : 'bg-cyan-500 hover:bg-cyan-600 text-white'
          }`}
        >
          {running ? '⏳ Running...' : '🚀 Run Diagnostics & Push Test Data'}
        </button>

        <button
          onClick={clearData}
          disabled={running}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg border transition-all ${
            isDark
              ? 'border-red-500/40 text-red-400 hover:bg-red-500/10'
              : 'border-red-300 text-red-600 hover:bg-red-50'
          } ${running ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          🗑️ Clear Test Data
        </button>

        <button
          onClick={() => setLogs([])}
          className={`px-4 py-3 rounded-lg border transition-all ${
            isDark ? 'border-[#334155] text-gray-400 hover:bg-white/5' : 'border-gray-300 text-gray-600 hover:bg-gray-50'
          }`}
        >
          Clear Logs
        </button>
      </div>

      {/* Log Output */}
      <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-[#0D1117] border-[#334155]' : 'bg-gray-50 border-gray-200'}`}>
        <div className={`px-4 py-3 border-b text-sm ${isDark ? 'border-[#334155] text-gray-400' : 'border-gray-200 text-gray-500'}`}>
          Output Log {logs.length > 0 && `(${logs.length} entries)`}
        </div>
        <div className="p-4 font-mono text-sm max-h-[500px] overflow-y-auto space-y-1">
          {logs.length === 0 ? (
            <p className={isDark ? 'text-gray-600' : 'text-gray-400'}>
              Click "Run Diagnostics" to start...
            </p>
          ) : (
            logs.map((log, i) => (
              <div key={i} className={`py-1 px-2 rounded ${logBg[log.level]}`}>
                <span className={isDark ? 'text-gray-600' : 'text-gray-400'}>[{log.time}] </span>
                <span className={logColors[log.level]}>{log.message}</span>
                {log.detail && (
                  <div className={`ml-14 mt-0.5 text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    {log.detail}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* SQL Reference */}
      <div className={`p-6 rounded-xl border ${isDark ? 'bg-[#1e293b]/50 border-[#334155]' : 'bg-white/80 border-gray-200'}`}>
        <h2 className={`text-lg mb-4 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          📋 Required SQL — Run in Supabase SQL Editor
        </h2>
        <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Go to <strong>supabase.com/dashboard → Your Project → SQL Editor</strong> and run:
        </p>
        <pre className={`text-xs p-4 rounded-lg overflow-x-auto ${isDark ? 'bg-[#0D1117] text-green-400' : 'bg-gray-900 text-green-400'}`}>
{`create table if not exists customers (
  id text primary key, name text, email text, phone text,
  plan text, status text, source text, "joinDate" text
);

create table if not exists complaints (
  id text primary key, "userId" text, "userName" text, subject text,
  department text, priority text, status text,
  "dateSubmitted" text, description text, source text
);

create table if not exists leads (
  id text primary key, name text, company text, email text,
  phone text, funnel text, status text, source text, notes text
);

create table if not exists payments (
  id text primary key, "invoiceId" text, "userId" text, "userName" text,
  amount numeric, date text, status text, source text, method text
);

create table if not exists departments (
  id text primary key, name text, code text
);

create table if not exists designations (
  id text primary key, title text, department text
);

create table if not exists employees (
  id text primary key, name text, email text,
  department text, designation text, phone text
);

create table if not exists users (
  id text primary key, username text, email text, role text, status text
);

-- Allow public read/write (for anon key)
alter table customers enable row level security;
alter table complaints enable row level security;
alter table leads enable row level security;
alter table payments enable row level security;
alter table departments enable row level security;
alter table designations enable row level security;
alter table employees enable row level security;
alter table users enable row level security;

create policy "Allow all" on customers for all using (true) with check (true);
create policy "Allow all" on complaints for all using (true) with check (true);
create policy "Allow all" on leads for all using (true) with check (true);
create policy "Allow all" on payments for all using (true) with check (true);
create policy "Allow all" on departments for all using (true) with check (true);
create policy "Allow all" on designations for all using (true) with check (true);
create policy "Allow all" on employees for all using (true) with check (true);
create policy "Allow all" on users for all using (true) with check (true);`}
        </pre>
      </div>
    </div>
  );
}
