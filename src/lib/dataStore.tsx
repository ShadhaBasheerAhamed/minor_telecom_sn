import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Customer } from '../components/pages/Customers';
import type { Complaint } from '../components/pages/Complaints';
import type { Lead } from '../components/pages/Leads';
import type { Payment } from '../components/pages/Payment';
import { supabase } from './supabase';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Department {
  id: string;
  name: string;
  code: string;
}

export interface Designation {
  id: string;
  title: string;
  department: string;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  phone: string;
}

export interface MasterUser {
  id: string;
  username: string;
  email: string;
  role: string;
  status: 'Active' | 'Inactive';
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface DataStoreContextType {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  complaints: Complaint[];
  setComplaints: React.Dispatch<React.SetStateAction<Complaint[]>>;
  leads: Lead[];
  setLeads: React.Dispatch<React.SetStateAction<Lead[]>>;
  payments: Payment[];
  setPayments: React.Dispatch<React.SetStateAction<Payment[]>>;
  departments: Department[];
  setDepartments: React.Dispatch<React.SetStateAction<Department[]>>;
  designations: Designation[];
  setDesignations: React.Dispatch<React.SetStateAction<Designation[]>>;
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  masterUsers: MasterUser[];
  setMasterUsers: React.Dispatch<React.SetStateAction<MasterUser[]>>;
  loading: boolean;
  // ─── Supabase sync helpers ────────────────────────────────────────────────
  syncInsert: (table: string, row: object) => Promise<void>;
  syncUpdate: (table: string, id: string, row: object) => Promise<void>;
  syncDelete: (table: string, id: string) => Promise<void>;
}

const DataStoreContext = createContext<DataStoreContextType | null>(null);

export function DataStoreProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [masterUsers, setMasterUsers] = useState<MasterUser[]>([]);
  const [loading, setLoading] = useState(false);

  // Map our table names to Supabase table names
  const tableMap: Record<string, string> = {
    customers: 'customers',
    complaints: 'complaints',
    leads: 'leads',
    payments: 'payments',
    departments: 'departments',
    designations: 'designations',
    employees: 'employees',
    masterUsers: 'users',
  };

  // ─── Supabase sync helpers ───────────────────────────────────────────────

  const syncInsert = useCallback(async (table: string, row: object) => {
    if (!supabase) return;
    const dbTable = tableMap[table] ?? table;
    const { error } = await supabase.from(dbTable).upsert([row as never], { onConflict: 'id' });
    if (error) console.error(`[Supabase] Insert error on ${dbTable}:`, error.message);
  }, []);

  const syncUpdate = useCallback(async (table: string, id: string, row: object) => {
    if (!supabase) return;
    const dbTable = tableMap[table] ?? table;
    const { error } = await supabase.from(dbTable).update(row as never).eq('id', id);
    if (error) console.error(`[Supabase] Update error on ${dbTable}:`, error.message);
  }, []);

  const syncDelete = useCallback(async (table: string, id: string) => {
    if (!supabase) return;
    const dbTable = tableMap[table] ?? table;
    const { error } = await supabase.from(dbTable).delete().eq('id', id);
    if (error) console.error(`[Supabase] Delete error on ${dbTable}:`, error.message);
  }, []);

  // ─── Load from Supabase on mount ─────────────────────────────────────────

  useEffect(() => {
    if (!supabase) return;
    const db = supabase;

    const loadFromSupabase = async () => {
      setLoading(true);
      try {
        const [
          { data: custData },
          { data: compData },
          { data: leadData },
          { data: payData },
          { data: deptData },
          { data: desgData },
          { data: empData },
          { data: usrData },
        ] = await Promise.all([
          db.from('customers').select('*'),
          db.from('complaints').select('*'),
          db.from('leads').select('*'),
          db.from('payments').select('*'),
          db.from('departments').select('*'),
          db.from('designations').select('*'),
          db.from('employees').select('*'),
          db.from('users').select('*'),
        ]);

        if (custData && custData.length > 0) setCustomers(custData as Customer[]);
        if (compData && compData.length > 0) setComplaints(compData as Complaint[]);
        if (leadData && leadData.length > 0) setLeads(leadData as Lead[]);
        if (payData && payData.length > 0) setPayments(payData as Payment[]);
        if (deptData && deptData.length > 0) setDepartments(deptData as Department[]);
        if (desgData && desgData.length > 0) setDesignations(desgData as Designation[]);
        if (empData && empData.length > 0) setEmployees(empData as Employee[]);
        if (usrData && usrData.length > 0) setMasterUsers(usrData as MasterUser[]);
      } catch (err) {
        console.error('Supabase load error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadFromSupabase();
  }, []);

  return (
    <DataStoreContext.Provider value={{
      customers, setCustomers,
      complaints, setComplaints,
      leads, setLeads,
      payments, setPayments,
      departments, setDepartments,
      designations, setDesignations,
      employees, setEmployees,
      masterUsers, setMasterUsers,
      loading,
      syncInsert,
      syncUpdate,
      syncDelete,
    }}>
      {children}
    </DataStoreContext.Provider>
  );
}

export function useDataStore(): DataStoreContextType {
  const ctx = useContext(DataStoreContext);
  if (!ctx) throw new Error('useDataStore must be used inside DataStoreProvider');
  return ctx;
}
