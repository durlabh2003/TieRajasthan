import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Complaint, Status, Category, Role } from '../types';
import { MOCK_USERS } from '../constants';
import { LayoutDashboard, Users, AlertTriangle, CheckCircle, ClipboardList, CheckSquare, XCircle, ArrowRight } from 'lucide-react';

interface AdminViewProps {
  complaints: Complaint[];
  onUpdateStatus?: (id: string, status: Status, reason?: string) => void;
  onAssignOfficer?: (id: string, officerId: string) => void;
  userRole: Role;
}

const AdminView: React.FC<AdminViewProps> = ({ complaints, onUpdateStatus, onAssignOfficer, userRole }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'triage' | 'qc'>('overview');
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  // Officers for assignment
  const officers = MOCK_USERS.filter(u => u.role === Role.OFFICER);

  // Filter lists
  const triageList = complaints.filter(c => c.status === Status.REPORTED);
  const qcList = complaints.filter(c => c.status === Status.AWAITING_APPROVAL);

  // Stats
  const categoryData = Object.values(Category).map(cat => ({
    name: cat.split(' ')[0],
    value: complaints.filter(c => c.category === cat).length
  })).filter(d => d.value > 0);

  const handleAssign = (officerId: string) => {
    if (selectedComplaint && onAssignOfficer) {
        onAssignOfficer(selectedComplaint.id, officerId);
        setSelectedComplaint(null);
    }
  };

  const handleApproveResolution = () => {
    if (selectedComplaint && onUpdateStatus) {
        onUpdateStatus(selectedComplaint.id, Status.RESOLVED);
        setSelectedComplaint(null);
    }
  };

  const handleRejectResolution = () => {
     if (selectedComplaint && onUpdateStatus) {
        onUpdateStatus(selectedComplaint.id, Status.REJECTED, rejectReason || 'Resolution unsatisfactory');
        setSelectedComplaint(null);
        setRejectReason('');
    }
  };

  const isSuperAdmin = userRole === Role.SUPER_ADMIN;

  const renderOverview = () => (
    <div className="animate-in fade-in duration-300">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-gray-500 text-sm font-medium">Pending Triage</h3>
                    <ClipboardList className="w-5 h-5 text-orange-500"/>
                </div>
                <p className="text-3xl font-bold">{triageList.length}</p>
                <p className="text-xs text-gray-400 mt-1">Requires assignment</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-gray-500 text-sm font-medium">Pending QC</h3>
                    <CheckSquare className="w-5 h-5 text-blue-500"/>
                </div>
                <p className="text-3xl font-bold">{qcList.length}</p>
                <p className="text-xs text-gray-400 mt-1">Awaiting approval</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-gray-500 text-sm font-medium">Field Efficiency</h3>
                    <Users className="w-5 h-5 text-green-500"/>
                </div>
                <p className="text-3xl font-bold">94%</p>
                <p className="text-xs text-gray-400 mt-1">SLA Compliance</p>
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm h-80">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Issue Distribution</h3>
            <ResponsiveContainer width="100%" height="85%">
            <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="value" fill={isSuperAdmin ? "#111827" : "#4f46e5"} radius={[4, 4, 0, 0]} barSize={40} />
            </BarChart>
            </ResponsiveContainer>
        </div>
    </div>
  );

  const renderTriage = () => (
      <div className="space-y-4">
          <h3 className="font-bold text-gray-900 mb-4">New Incoming Reports ({triageList.length})</h3>
          {triageList.length === 0 && <p className="text-gray-500 italic">No new reports.</p>}
          {triageList.map(c => (
              <div key={c.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-32 h-32 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                      {c.imageUrl ? <img src={c.imageUrl} className="w-full h-full object-cover"/> : <div className="flex items-center justify-center h-full text-xs text-gray-400">No Image</div>}
                  </div>
                  <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <div>
                            <h4 className="font-bold text-lg text-gray-900">{c.title}</h4>
                            <p className="text-sm text-gray-500 mb-2">{c.description}</p>
                            <p className="text-xs text-gray-400"><span className="font-semibold text-gray-600">Location:</span> {c.location.address}</p>
                        </div>
                        <span className="bg-orange-100 text-orange-700 text-xs px-2 py-1 rounded font-bold">NEW</span>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-gray-700">Assign to:</span>
                              <select 
                                onChange={(e) => { setSelectedComplaint(c); handleAssign(e.target.value); }}
                                className="bg-white border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-2"
                                value=""
                              >
                                  <option value="" disabled>Select Officer</option>
                                  {officers.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
                              </select>
                          </div>
                      </div>
                  </div>
              </div>
          ))}
      </div>
  );

  const renderQC = () => (
      <div className="space-y-4">
           <h3 className="font-bold text-gray-900 mb-4">Quality Check Pending ({qcList.length})</h3>
           {qcList.length === 0 && <p className="text-gray-500 italic">No tasks awaiting approval.</p>}
           {qcList.map(c => (
               <div key={c.id} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                   <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase mb-2">Before</p>
                            <img src={c.imageUrl} className="w-full h-40 object-cover rounded-lg bg-gray-100" alt="Issue"/>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase mb-2">After Fix</p>
                            <img src={c.resolvedImageUrl} className="w-full h-40 object-cover rounded-lg bg-gray-100" alt="Fix"/>
                        </div>
                   </div>
                   <h4 className="font-bold text-lg text-gray-900">{c.title}</h4>
                   <p className="text-sm text-gray-600 mb-4">Fixed by: {MOCK_USERS.find(u => u.id === c.assignedOfficerId)?.name}</p>
                   
                   <div className="flex gap-3">
                       <button 
                         onClick={() => { setSelectedComplaint(c); handleApproveResolution(); }}
                         className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-medium flex justify-center items-center"
                       >
                           <CheckCircle className="w-4 h-4 mr-2" /> Approve & Close
                       </button>
                       <div className="flex-1 flex gap-2">
                           <input 
                             type="text" 
                             placeholder="Reject reason..." 
                             className="flex-1 border border-gray-300 rounded-lg px-3 text-sm bg-white"
                             value={selectedComplaint?.id === c.id ? rejectReason : ''}
                             onChange={(e) => { setSelectedComplaint(c); setRejectReason(e.target.value); }}
                           />
                           <button 
                             onClick={handleRejectResolution}
                             disabled={!rejectReason || selectedComplaint?.id !== c.id}
                             className="bg-red-100 hover:bg-red-200 text-red-700 px-4 rounded-lg font-medium disabled:opacity-50"
                           >
                               Reject
                           </button>
                       </div>
                   </div>
               </div>
           ))}
      </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6 pb-20">
      <header className="mb-8 flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-gray-900">
                {isSuperAdmin ? 'City Governance Hub' : 'Branch Operations'}
            </h1>
            <p className="text-gray-500">
                {isSuperAdmin ? 'Central Command • All Zones' : 'Supervisor Dashboard • Downtown Branch'}
            </p>
        </div>
        <div className="text-right hidden md:block">
            <p className="text-2xl font-bold text-indigo-600">{new Date().toLocaleDateString()}</p>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex space-x-1 bg-gray-100 p-1 rounded-xl mb-8 w-fit">
          {[
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'triage', label: 'New Requests', icon: ClipboardList, badge: triageList.length },
              { id: 'qc', label: 'Quality Check', icon: CheckSquare, badge: qcList.length }
          ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                  <tab.icon className="w-4 h-4 mr-2" />
                  {tab.label}
                  {tab.badge ? <span className="ml-2 bg-red-500 text-white text-[10px] px-1.5 rounded-full">{tab.badge}</span> : null}
              </button>
          ))}
      </div>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'triage' && renderTriage()}
      {activeTab === 'qc' && renderQC()}
    </div>
  );
};

export default AdminView;