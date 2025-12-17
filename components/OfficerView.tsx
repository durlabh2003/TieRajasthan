import React, { useState, useRef } from 'react';
import { MapPin, Navigation, Clock, CheckCircle, Camera, AlertTriangle, Play, ChevronRight, Upload } from 'lucide-react';
import { Complaint, Status, Urgency } from '../types';

interface OfficerViewProps {
  complaints: Complaint[];
  onUpdateStatus: (id: string, status: Status, proofImage?: string) => void;
  officerId: string;
}

const OfficerView: React.FC<OfficerViewProps> = ({ complaints, onUpdateStatus, officerId }) => {
  const [selectedTask, setSelectedTask] = useState<Complaint | null>(null);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Field Executive sees ASSIGNED (New), IN_PROGRESS (Started), and REJECTED (Rework)
  const myTasks = complaints.filter(c => 
    c.assignedOfficerId === officerId && 
    (c.status === Status.ASSIGNED || c.status === Status.IN_PROGRESS || c.status === Status.REJECTED)
  );

  const handleStartTask = () => {
    if (selectedTask) {
        onUpdateStatus(selectedTask.id, Status.IN_PROGRESS);
        // Optimistically update local state for immediate UI feedback
        setSelectedTask({...selectedTask, status: Status.IN_PROGRESS});
    }
  };

  const handleSubmitForApproval = () => {
    if (selectedTask && proofImage) {
      onUpdateStatus(selectedTask.id, Status.AWAITING_APPROVAL, proofImage);
      setSelectedTask(null);
      setProofImage(null);
    }
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (selectedTask) {
    return (
      <div className="max-w-md mx-auto p-4 bg-white h-full min-h-screen flex flex-col">
        <button 
          onClick={() => setSelectedTask(null)}
          className="text-gray-500 font-medium text-sm mb-4 flex items-center"
        >
          <ChevronRight className="w-4 h-4 rotate-180 mr-1"/> Back to List
        </button>
        
        <div className="flex-1">
            <div className="flex justify-between items-start mb-4">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                    selectedTask.status === Status.REJECTED ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'
                }`}>
                    {selectedTask.status}
                </span>
                <span className={`text-xs font-bold ${selectedTask.urgency === Urgency.HIGH ? 'text-red-600' : 'text-gray-500'}`}>
                    {selectedTask.urgency} PRIORITY
                </span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-2">{selectedTask.title}</h1>
            <p className="text-gray-600 mb-6">{selectedTask.description}</p>

            {/* Reject Reason */}
            {selectedTask.status === Status.REJECTED && selectedTask.rejectionReason && (
                <div className="bg-red-50 p-4 rounded-xl border border-red-100 mb-6">
                    <p className="text-red-800 font-bold text-sm mb-1">Supervisor Feedback (Rework Required):</p>
                    <p className="text-red-600 text-sm">{selectedTask.rejectionReason}</p>
                </div>
            )}

            <div className="mb-6 rounded-xl overflow-hidden border border-gray-200">
                <img src={selectedTask.imageUrl || 'https://via.placeholder.com/400'} alt="Issue" className="w-full h-48 object-cover" />
                <div className="p-4 bg-gray-50 flex justify-between items-center">
                    <div>
                        <p className="text-xs text-gray-400 uppercase">Location</p>
                        <p className="text-sm font-semibold">{selectedTask.location.address}</p>
                    </div>
                    <button className="bg-indigo-600 p-2 rounded-full text-white shadow hover:bg-indigo-700">
                        <Navigation className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Action Area */}
            {selectedTask.status === Status.ASSIGNED || selectedTask.status === Status.REJECTED ? (
                <button
                    onClick={handleStartTask}
                    className="w-full bg-black text-white py-4 rounded-xl font-bold shadow-lg flex items-center justify-center hover:scale-[1.02] transition-transform"
                >
                    <Play className="w-5 h-5 mr-2" />
                    Start Task
                </button>
            ) : selectedTask.status === Status.IN_PROGRESS ? (
                <div className="space-y-4 animate-in slide-in-from-bottom duration-500">
                    <h3 className="font-bold text-gray-900">Task Completion</h3>
                    <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-indigo-300 bg-indigo-50 rounded-xl p-8 flex flex-col items-center justify-center cursor-pointer"
                    >
                        {proofImage ? (
                            <img src={proofImage} className="h-40 object-cover rounded-lg shadow-sm" alt="Proof"/>
                        ) : (
                            <>
                                <Camera className="w-8 h-8 text-indigo-500 mb-2" />
                                <span className="text-indigo-900 font-medium">Capture 'After' Photo</span>
                                <span className="text-xs text-indigo-400">Mandatory for approval</span>
                            </>
                        )}
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProofUpload} />
                    </div>
                    
                    <button
                        onClick={handleSubmitForApproval}
                        disabled={!proofImage}
                        className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold shadow-lg flex items-center justify-center"
                    >
                        <Upload className="w-5 h-5 mr-2" />
                        Submit for Approval
                    </button>
                </div>
            ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-4 pb-20">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
          <p className="text-sm text-gray-500">Zone 4 • Field Operations</p>
        </div>
        <div className="bg-black text-white px-3 py-1 rounded-full text-xs font-bold">
          {myTasks.length} Active
        </div>
      </header>

      <div className="space-y-4">
        {myTasks.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <CheckCircle className="w-16 h-16 mx-auto mb-4 opacity-10" />
            <p>No tasks assigned right now.</p>
          </div>
        ) : (
            myTasks.map(task => (
            <div 
                key={task.id} 
                onClick={() => setSelectedTask(task)}
                className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 active:scale-[0.98] transition-transform cursor-pointer relative overflow-hidden group hover:border-indigo-300"
            >
                <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-xl flex-shrink-0 ${task.status === Status.IN_PROGRESS ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-500'}`}>
                    {task.urgency === Urgency.HIGH ? <AlertTriangle className="w-6 h-6 text-red-500" /> : <MapPin className="w-6 h-6" />}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                        <h3 className="font-bold text-gray-900 truncate pr-2">{task.title}</h3>
                        {task.status === Status.IN_PROGRESS && <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse mt-2"></span>}
                    </div>
                    <p className="text-sm text-gray-500 mb-3 truncate">{task.location.address}</p>
                    
                    <div className="flex items-center justify-between mt-2">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                            task.status === Status.IN_PROGRESS ? 'bg-indigo-50 border-indigo-100 text-indigo-700' : 
                            task.status === Status.REJECTED ? 'bg-red-50 border-red-100 text-red-700' :
                            'bg-gray-50 border-gray-100 text-gray-600'
                        }`}>
                            {task.status.toUpperCase()}
                        </span>
                        <div className="text-xs text-gray-400 flex items-center">
                            <Clock className="w-3 h-3 mr-1" /> 2h left
                        </div>
                    </div>
                </div>
                </div>
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default OfficerView;