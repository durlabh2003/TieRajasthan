import React, { useState } from 'react';
import { INITIAL_COMPLAINTS, MOCK_USERS } from './constants';
import { Role, Complaint, Status, User } from './types';
import CitizenView from './components/CitizenView';
import OfficerView from './components/OfficerView';
import AdminView from './components/AdminView';
import LoginView from './components/LoginView';
import { LogOut } from 'lucide-react';

const App: React.FC = () => {
  // Default to GUEST (Citizen View) instead of null
  const [currentUser, setCurrentUser] = useState<User | 'GUEST'>('GUEST');
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  
  // Auth Modal State
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  const handleLogin = (user: User | 'GUEST') => {
    setCurrentUser(user);
    setIsAuthOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser('GUEST');
  };

  const openAuthModal = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  const handleAddComplaint = (newComplaintData: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'comments' | 'status'>) => {
    const newComplaint: Complaint = {
      ...newComplaintData,
      id: `CID-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: Status.REPORTED, // Goes to Branch Operator Triage
      comments: []
    };
    setComplaints([newComplaint, ...complaints]);
  };

  // Branch Operator: Assign Officer
  const handleAssignOfficer = (complaintId: string, officerId: string) => {
      setComplaints(prev => prev.map(c => 
          c.id === complaintId ? { ...c, status: Status.ASSIGNED, assignedOfficerId: officerId, updatedAt: new Date().toISOString() } : c
      ));
  };

  // Field Officer & Branch Operator: Update Status
  const handleUpdateStatus = (id: string, status: Status, payload?: string) => {
    setComplaints(complaints.map(c => {
      if (c.id === id) {
        const updates: Partial<Complaint> = {
            status,
            updatedAt: new Date().toISOString()
        };
        
        // If Officer is uploading proof
        if (status === Status.AWAITING_APPROVAL && payload) {
            updates.resolvedImageUrl = payload;
        }

        // If Branch Op is rejecting
        if (status === Status.REJECTED && payload) {
            updates.rejectionReason = payload;
        }

        return { ...c, ...updates };
      }
      return c;
    }));
  };

  const getUserRoleLabel = (role: Role) => {
    switch (role) {
      case Role.SUPER_ADMIN: return 'City Administrator';
      case Role.ADMIN: return 'Branch Operator';
      case Role.OFFICER: return 'Field Executive';
      default: return 'Staff';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans relative">
      
      {/* Auth Modal Overlay */}
      {isAuthOpen && (
        <LoginView 
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLogin={handleLogin}
          initialMode={authMode}
        />
      )}

      {/* Render Views based on User Role */}
      {currentUser === 'GUEST' || (typeof currentUser === 'object' && currentUser.role === Role.CITIZEN) ? (
        <CitizenView 
          complaints={complaints}
          onAddComplaint={handleAddComplaint}
          onOpenAuth={openAuthModal}
        />
      ) : (
        <>
          {/* Authenticated Staff Header */}
          <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-center h-16">
                <div className="flex items-center">
                  <span className="text-xl font-bold text-indigo-600 tracking-tight">CivicConnect</span>
                  <span className="hidden md:block ml-4 px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-500">
                    {currentUser.name} • {getUserRoleLabel(currentUser.role)}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-full text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </header>

          <main className="pt-6 pb-12">
            {currentUser.role === Role.OFFICER && (
                <OfficerView 
                    complaints={complaints}
                    officerId={currentUser.id}
                    onUpdateStatus={handleUpdateStatus}
                />
            )}

            {(currentUser.role === Role.ADMIN || currentUser.role === Role.SUPER_ADMIN) && (
                <AdminView 
                    complaints={complaints}
                    onUpdateStatus={handleUpdateStatus}
                    onAssignOfficer={handleAssignOfficer}
                    userRole={currentUser.role}
                />
            )}
          </main>
        </>
      )}
    </div>
  );
};

export default App;