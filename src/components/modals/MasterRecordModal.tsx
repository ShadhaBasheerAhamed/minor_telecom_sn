import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Department, Designation, Employee, MasterUser } from '../../lib/dataStore';

type SubPage = 'department' | 'designation' | 'employee' | 'user';

interface MasterRecordModalProps {
  subPage: SubPage;
  editItem: Department | Designation | Employee | MasterUser | null;
  theme: 'light' | 'dark';
  onClose: () => void;
  onSave: (data: Record<string, string>) => void;
  departments: Department[];
  designations: Designation[];
}

export function MasterRecordModal({
  subPage, editItem, theme, onClose, onSave, departments, designations,
}: MasterRecordModalProps) {
  const isDark = theme === 'dark';
  const isEdit = !!editItem;

  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editItem) {
      const { id: _id, ...rest } = editItem as Record<string, string>;
      setForm(rest);
    } else {
      // Default values per sub-page
      if (subPage === 'department') setForm({ name: '', code: '' });
      else if (subPage === 'designation') setForm({ title: '', department: departments[0]?.name ?? '' });
      else if (subPage === 'employee') setForm({ name: '', email: '', department: departments[0]?.name ?? '', designation: designations[0]?.title ?? '', phone: '' });
      else if (subPage === 'user') setForm({ username: '', email: '', role: 'Operator', status: 'Active' });
    }
  }, [editItem, subPage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  const inputClass = `w-full px-4 py-2 rounded-lg border ${
    isDark ? 'bg-[#0F172A] border-[#334155] text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
  } focus:outline-none focus:ring-2 focus:ring-cyan-500`;
  const labelClass = `block text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`;

  const titles: Record<SubPage, string> = {
    department: 'Department',
    designation: 'Designation',
    employee: 'Employee',
    user: 'User',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full max-w-lg rounded-2xl border p-8 shadow-2xl ${
        isDark ? 'bg-[#1e293b] border-[#334155]' : 'bg-white border-gray-200'
      }`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-2xl font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {isEdit ? 'Edit' : 'Add'} {titles[subPage]}
          </h2>
          <button onClick={onClose} className={`p-2 rounded-lg ${isDark ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Department Fields */}
          {subPage === 'department' && (
            <>
              <div>
                <label className={labelClass}>Department Name *</label>
                <input className={inputClass} placeholder="e.g. Technical" value={form.name ?? ''} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className={labelClass}>Code *</label>
                <input className={inputClass} placeholder="e.g. TECH" value={form.code ?? ''} onChange={e => setForm({ ...form, code: e.target.value })} required />
              </div>
            </>
          )}

          {/* Designation Fields */}
          {subPage === 'designation' && (
            <>
              <div>
                <label className={labelClass}>Job Title *</label>
                <input className={inputClass} placeholder="e.g. Network Engineer" value={form.title ?? ''} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label className={labelClass}>Department *</label>
                <select className={inputClass} value={form.department ?? ''} onChange={e => setForm({ ...form, department: e.target.value })}>
                  {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </div>
            </>
          )}

          {/* Employee Fields */}
          {subPage === 'employee' && (
            <>
              <div>
                <label className={labelClass}>Full Name *</label>
                <input className={inputClass} placeholder="Full name" value={form.name ?? ''} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div>
                <label className={labelClass}>Email *</label>
                <input type="email" className={inputClass} placeholder="email@company.com" value={form.email ?? ''} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Department</label>
                  <select className={inputClass} value={form.department ?? ''} onChange={e => setForm({ ...form, department: e.target.value })}>
                    {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Designation</label>
                  <select className={inputClass} value={form.designation ?? ''} onChange={e => setForm({ ...form, designation: e.target.value })}>
                    {designations.map(d => <option key={d.id} value={d.title}>{d.title}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className={labelClass}>Phone</label>
                <input className={inputClass} placeholder="+91 98765 00000" value={form.phone ?? ''} onChange={e => setForm({ ...form, phone: e.target.value })} />
              </div>
            </>
          )}

          {/* User Fields */}
          {subPage === 'user' && (
            <>
              <div>
                <label className={labelClass}>Username *</label>
                <input className={inputClass} placeholder="username" value={form.username ?? ''} onChange={e => setForm({ ...form, username: e.target.value })} required />
              </div>
              <div>
                <label className={labelClass}>Email *</label>
                <input type="email" className={inputClass} placeholder="email@company.com" value={form.email ?? ''} onChange={e => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Role</label>
                  <select className={inputClass} value={form.role ?? 'Operator'} onChange={e => setForm({ ...form, role: e.target.value })}>
                    <option>Admin</option>
                    <option>Operator</option>
                    <option>Viewer</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Status</label>
                  <select className={inputClass} value={form.status ?? 'Active'} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option>Active</option>
                    <option>Inactive</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className={`flex-1 py-3 rounded-lg border transition-all ${isDark ? 'border-[#334155] text-gray-400 hover:bg-white/5' : 'border-gray-300 text-gray-600 hover:bg-gray-50'}`}>
              Cancel
            </button>
            <button type="submit" className="flex-1 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-white transition-all">
              {isEdit ? 'Save Changes' : `Add ${titles[subPage]}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
