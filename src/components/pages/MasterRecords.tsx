import { useState } from 'react';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import type { DataSource } from '../../App';
import { useDataStore } from '../../lib/dataStore';
import type { Department, Designation, Employee, MasterUser } from '../../lib/dataStore';
import { MasterRecordModal } from '../modals/MasterRecordModal';
import { DeleteConfirmModal } from '../modals/DeleteConfirmModal';

interface MasterRecordsProps {
  dataSource: DataSource;
  theme: 'light' | 'dark';
}

type SubPage = 'department' | 'designation' | 'employee' | 'user';

export function MasterRecords({ theme }: MasterRecordsProps) {
  const isDark = theme === 'dark';
  const [currentSubPage, setCurrentSubPage] = useState<SubPage>('department');
  const [searchTerm, setSearchTerm] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<Department | Designation | Employee | MasterUser | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const {
    departments, setDepartments,
    designations, setDesignations,
    employees, setEmployees,
    masterUsers, setMasterUsers,
    syncInsert, syncUpdate, syncDelete,
  } = useDataStore();

  const subPages = [
    { id: 'department' as SubPage, label: 'Department' },
    { id: 'designation' as SubPage, label: 'Designation' },
    { id: 'employee' as SubPage, label: 'Employee' },
    { id: 'user' as SubPage, label: 'User' },
  ];

  // ─── Generic add/edit/delete helpers ────────────────────────────────────────

  const genId = (prefix: string, arr: { id: string }[]) =>
    `${prefix}${String(arr.length + 1).padStart(3, '0')}`;

  const openAdd = () => { setEditItem(null); setModalOpen(true); };
  const openEdit = (item: Department | Designation | Employee | MasterUser) => {
    setEditItem(item); setModalOpen(true);
  };
  const openDelete = (id: string) => { setDeleteTarget(id); setDeleteOpen(true); };

  // Map subPage → Supabase table name
  const subPageTable: Record<SubPage, string> = {
    department: 'departments',
    designation: 'designations',
    employee: 'employees',
    user: 'users',
  };

  const handleSave = (data: Record<string, string>) => {
    const table = subPageTable[currentSubPage];
    if (currentSubPage === 'department') {
      if (editItem) {
        const updated = { ...editItem, ...data } as Department;
        setDepartments(departments.map(d => d.id === editItem.id ? updated : d));
        syncUpdate(table, editItem.id, updated);
      } else {
        const newItem = { id: genId('D', departments), ...data } as Department;
        setDepartments([...departments, newItem]);
        syncInsert(table, newItem);
      }
    } else if (currentSubPage === 'designation') {
      if (editItem) {
        const updated = { ...editItem, ...data } as Designation;
        setDesignations(designations.map(d => d.id === editItem.id ? updated : d));
        syncUpdate(table, editItem.id, updated);
      } else {
        const newItem = { id: genId('DG', designations), ...data } as Designation;
        setDesignations([...designations, newItem]);
        syncInsert(table, newItem);
      }
    } else if (currentSubPage === 'employee') {
      if (editItem) {
        const updated = { ...editItem, ...data } as Employee;
        setEmployees(employees.map(e => e.id === editItem.id ? updated : e));
        syncUpdate(table, editItem.id, updated);
      } else {
        const newItem = { id: genId('E', employees), ...data } as Employee;
        setEmployees([...employees, newItem]);
        syncInsert(table, newItem);
      }
    } else if (currentSubPage === 'user') {
      if (editItem) {
        const updated = { ...editItem, ...data } as MasterUser;
        setMasterUsers(masterUsers.map(u => u.id === editItem.id ? updated : u));
        syncUpdate(table, editItem.id, updated);
      } else {
        const newItem = { id: genId('U', masterUsers), ...data } as MasterUser;
        setMasterUsers([...masterUsers, newItem]);
        syncInsert(table, newItem);
      }
    }
    setModalOpen(false);
    setEditItem(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const table = subPageTable[currentSubPage];
    if (currentSubPage === 'department') setDepartments(departments.filter(d => d.id !== deleteTarget));
    else if (currentSubPage === 'designation') setDesignations(designations.filter(d => d.id !== deleteTarget));
    else if (currentSubPage === 'employee') setEmployees(employees.filter(e => e.id !== deleteTarget));
    else if (currentSubPage === 'user') setMasterUsers(masterUsers.filter(u => u.id !== deleteTarget));
    syncDelete(table, deleteTarget);
    setDeleteOpen(false);
    setDeleteTarget(null);
  };

  // ─── Filtered data ────────────────────────────────────────────────────────────

  const filteredDepts = departments.filter(d =>
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.code.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredDesg = designations.filter(d =>
    d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.department.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredEmps = employees.filter(e =>
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.email.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredUsers = masterUsers.filter(u =>
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ─── Shared styles ─────────────────────────────────────────────────────────

  const cardClass = `rounded-xl border ${
    isDark ? 'bg-[#1e293b]/50 border-[#334155] backdrop-blur-xl' : 'bg-white/80 border-gray-200 backdrop-blur-xl'
  }`;
  const thClass = `text-left py-4 px-6 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`;
  const tdClass = `py-4 px-6 ${isDark ? 'text-gray-300' : 'text-gray-700'}`;

  const ActionBtns = ({ id, item }: { id: string; item: Department | Designation | Employee | MasterUser }) => (
    <div className="flex items-center gap-2">
      <button onClick={() => openEdit(item)} className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10 text-blue-400' : 'hover:bg-gray-100 text-blue-600'}`} title="Edit">
        <Edit className="w-4 h-4" />
      </button>
      <button onClick={() => openDelete(id)} className={`p-2 rounded-lg transition-all ${isDark ? 'hover:bg-white/10 text-red-400' : 'hover:bg-gray-100 text-red-600'}`} title="Delete">
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className={`text-3xl ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Master Records
        </h1>
        <button
          onClick={openAdd}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
            isDark ? 'bg-cyan-500 hover:bg-cyan-600 text-white' : 'bg-cyan-600 hover:bg-cyan-700 text-white'
          }`}
        >
          <Plus className="w-5 h-5" />
          Add {subPages.find(p => p.id === currentSubPage)?.label}
        </button>
      </div>

      {/* Sub Navigation */}
      <div className={`p-2 rounded-xl border inline-flex gap-2 ${
        isDark ? 'bg-[#1e293b]/50 border-[#334155] backdrop-blur-xl' : 'bg-white/80 border-gray-200 backdrop-blur-xl'
      }`}>
        {subPages.map((page) => (
          <button
            key={page.id}
            onClick={() => { setCurrentSubPage(page.id); setSearchTerm(''); }}
            className={`px-6 py-2 rounded-lg transition-all ${
              currentSubPage === page.id
                ? isDark
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'bg-cyan-50 text-cyan-600 border border-cyan-200'
                : isDark
                ? 'text-gray-400 hover:text-white'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {page.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className={`p-4 rounded-xl border ${cardClass}`}>
        <div className="relative max-w-md">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
          <input
            type="text"
            placeholder={`Search ${currentSubPage}s...`}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
              isDark ? 'bg-[#0F172A] border-[#334155] text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
            } focus:outline-none focus:ring-2 focus:ring-cyan-500`}
          />
        </div>
      </div>

      {/* Tables */}
      <div className={`${cardClass} overflow-hidden`}>
        <div className="overflow-x-auto">

          {/* Department Table */}
          {currentSubPage === 'department' && (
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDark ? 'border-[#334155] bg-[#1e293b]' : 'border-gray-200 bg-gray-50'}`}>
                  <th className={thClass}>ID</th>
                  <th className={thClass}>Department Name</th>
                  <th className={thClass}>Code</th>
                  <th className={thClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDepts.map(d => (
                  <tr key={d.id} className={`border-b ${isDark ? 'border-[#334155]' : 'border-gray-200'}`}>
                    <td className={tdClass}>{d.id}</td>
                    <td className={`${tdClass} ${isDark ? 'text-white' : 'text-gray-900'}`}>{d.name}</td>
                    <td className="py-4 px-6">
                      <span className="px-3 py-1 rounded-full text-sm bg-cyan-500/20 text-cyan-400">{d.code}</span>
                    </td>
                    <td className="py-4 px-6"><ActionBtns id={d.id} item={d} /></td>
                  </tr>
                ))}
                {filteredDepts.length === 0 && <tr><td colSpan={4} className={`py-12 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No departments found</td></tr>}
              </tbody>
            </table>
          )}

          {/* Designation Table */}
          {currentSubPage === 'designation' && (
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDark ? 'border-[#334155] bg-[#1e293b]' : 'border-gray-200 bg-gray-50'}`}>
                  <th className={thClass}>ID</th>
                  <th className={thClass}>Title</th>
                  <th className={thClass}>Department</th>
                  <th className={thClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDesg.map(d => (
                  <tr key={d.id} className={`border-b ${isDark ? 'border-[#334155]' : 'border-gray-200'}`}>
                    <td className={tdClass}>{d.id}</td>
                    <td className={`${tdClass} ${isDark ? 'text-white' : 'text-gray-900'}`}>{d.title}</td>
                    <td className="py-4 px-6">
                      <span className="px-3 py-1 rounded-full text-sm bg-purple-500/20 text-purple-400">{d.department}</span>
                    </td>
                    <td className="py-4 px-6"><ActionBtns id={d.id} item={d} /></td>
                  </tr>
                ))}
                {filteredDesg.length === 0 && <tr><td colSpan={4} className={`py-12 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No designations found</td></tr>}
              </tbody>
            </table>
          )}

          {/* Employee Table */}
          {currentSubPage === 'employee' && (
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDark ? 'border-[#334155] bg-[#1e293b]' : 'border-gray-200 bg-gray-50'}`}>
                  <th className={thClass}>ID</th>
                  <th className={thClass}>Name</th>
                  <th className={thClass}>Email</th>
                  <th className={thClass}>Department</th>
                  <th className={thClass}>Designation</th>
                  <th className={thClass}>Phone</th>
                  <th className={thClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmps.map(e => (
                  <tr key={e.id} className={`border-b ${isDark ? 'border-[#334155]' : 'border-gray-200'}`}>
                    <td className={tdClass}>{e.id}</td>
                    <td className={`py-4 px-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${isDark ? 'bg-cyan-500/20 text-cyan-400' : 'bg-cyan-100 text-cyan-600'}`}>
                          {e.name.charAt(0)}
                        </div>
                        {e.name}
                      </div>
                    </td>
                    <td className={tdClass}>{e.email}</td>
                    <td className="py-4 px-6">
                      <span className="px-3 py-1 rounded-full text-sm bg-blue-500/20 text-blue-400">{e.department}</span>
                    </td>
                    <td className={tdClass}>{e.designation}</td>
                    <td className={tdClass}>{e.phone}</td>
                    <td className="py-4 px-6"><ActionBtns id={e.id} item={e} /></td>
                  </tr>
                ))}
                {filteredEmps.length === 0 && <tr><td colSpan={7} className={`py-12 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No employees found</td></tr>}
              </tbody>
            </table>
          )}

          {/* User Table */}
          {currentSubPage === 'user' && (
            <table className="w-full">
              <thead>
                <tr className={`border-b ${isDark ? 'border-[#334155] bg-[#1e293b]' : 'border-gray-200 bg-gray-50'}`}>
                  <th className={thClass}>ID</th>
                  <th className={thClass}>Username</th>
                  <th className={thClass}>Email</th>
                  <th className={thClass}>Role</th>
                  <th className={thClass}>Status</th>
                  <th className={thClass}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id} className={`border-b ${isDark ? 'border-[#334155]' : 'border-gray-200'}`}>
                    <td className={tdClass}>{u.id}</td>
                    <td className={`py-4 px-6 ${isDark ? 'text-white' : 'text-gray-900'}`}>{u.username}</td>
                    <td className={tdClass}>{u.email}</td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-sm ${
                        u.role === 'Admin' ? 'bg-red-500/20 text-red-400' :
                        u.role === 'Operator' ? 'bg-blue-500/20 text-blue-400' : 'bg-gray-500/20 text-gray-400'
                      }`}>{u.role}</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-sm ${u.status === 'Active' ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="py-4 px-6"><ActionBtns id={u.id} item={u} /></td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && <tr><td colSpan={6} className={`py-12 text-center ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>No users found</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modals */}
      {modalOpen && (
        <MasterRecordModal
          subPage={currentSubPage}
          editItem={editItem}
          theme={theme}
          onClose={() => { setModalOpen(false); setEditItem(null); }}
          onSave={handleSave}
          departments={departments}
          designations={designations}
        />
      )}

      {deleteOpen && (
        <DeleteConfirmModal
          title={`Delete ${subPages.find(p => p.id === currentSubPage)?.label}`}
          message="Are you sure you want to delete this record? This action cannot be undone."
          theme={theme}
          onConfirm={handleDelete}
          onCancel={() => { setDeleteOpen(false); setDeleteTarget(null); }}
        />
      )}
    </div>
  );
}
