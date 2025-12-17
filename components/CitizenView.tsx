import React, { useState, useRef, useEffect } from 'react';
import { Camera, MapPin, Mic, Loader2, Search, ArrowRight, CheckCircle2, Home, XCircle, Menu, UserCircle, Map as MapIcon, AlertTriangle, ExternalLink } from 'lucide-react';
import { Complaint, Status, Category, Urgency } from '../types';
import { analyzeComplaintContent } from '../services/geminiService';

interface CitizenViewProps {
  complaints: Complaint[];
  onAddComplaint: (c: Omit<Complaint, 'id' | 'createdAt' | 'updatedAt' | 'comments' | 'status'>) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

const CitizenView: React.FC<CitizenViewProps> = ({ complaints, onAddComplaint, onOpenAuth }) => {
  const [view, setView] = useState<'landing' | 'report' | 'success' | 'track' | 'nearby'>('landing');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detectedLocation, setDetectedLocation] = useState<string>('Detecting location...');
  const [currentCoordinates, setCurrentCoordinates] = useState<{lat: number, lng: number} | null>(null);
  const [submittedId, setSubmittedId] = useState<string>('');
  const [searchId, setSearchId] = useState('');
  const [foundComplaint, setFoundComplaint] = useState<Complaint | null>(null);
  const [countdown, setCountdown] = useState(10);
  
  // Duplicate Detection State
  const [potentialDuplicateId, setPotentialDuplicateId] = useState<string | null>(null);
  const [pendingComplaintData, setPendingComplaintData] = useState<any | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-detect location on entering report view
  useEffect(() => {
    if (view === 'report') {
      if (navigator.geolocation) {
        setDetectedLocation("Acquiring GPS location...");
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude, accuracy } = position.coords;
            setCurrentCoordinates({ lat: latitude, lng: longitude });
            setDetectedLocation(`${latitude.toFixed(6)}, ${longitude.toFixed(6)} (±${Math.round(accuracy)}m)`);
          },
          (err) => {
            console.error("Geolocation error:", err);
            setDetectedLocation("GPS Signal Weak - Using Fallback");
            // Fallback coordinates
            setCurrentCoordinates({ lat: 34.0522, lng: -118.2437 });
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
      } else {
        setDetectedLocation("Geolocation not supported");
      }
    }
  }, [view]);

  // Timer for success screen redirect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (view === 'success') {
      setCountdown(10);
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setView('nearby');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [view]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
      // Simple Euclidean approximation for short distances (deg to meters)
      // 1 deg lat ~ 111km. 
      const R = 6371e3; // metres
      const φ1 = lat1 * Math.PI/180;
      const φ2 = lat2 * Math.PI/180;
      const Δφ = (lat2-lat1) * Math.PI/180;
      const Δλ = (lng2-lng1) * Math.PI/180;

      const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      return R * c;
  };

  const handleAnalyzeAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description && !image) return;

    setIsAnalyzing(true);
    setPotentialDuplicateId(null);

    // 1. Gather nearby complaints for Duplicate Detection
    const myLat = currentCoordinates?.lat || 34.0522;
    const myLng = currentCoordinates?.lng || -118.2437;
    
    const nearby = complaints.filter(c => {
        const dist = calculateDistance(myLat, myLng, c.location.lat, c.location.lng);
        return dist < 150; // 150 meters radius
    }).map(c => ({ id: c.id, description: c.description, title: c.title }));

    // 2. Call AI
    const analysis = await analyzeComplaintContent(
        description || "Issue reported by citizen", 
        image || undefined,
        nearby
    );
    
    // Map string to Enum
    let category = Category.OTHER;
    Object.values(Category).forEach(c => { if (c === analysis.category) category = c; });
    let urgency = Urgency.LOW;
    Object.values(Urgency).forEach(u => { if (u === analysis.urgency) urgency = u; });

    const newComplaint = {
      title: analysis.title,
      description: description,
      category: category,
      urgency: urgency,
      location: { 
        lat: myLat, 
        lng: myLng, 
        address: detectedLocation 
      },
      imageUrl: image || undefined,
    };

    setIsAnalyzing(false);

    if (analysis.isDuplicate && analysis.duplicateId) {
        setPotentialDuplicateId(analysis.duplicateId);
        setPendingComplaintData(newComplaint);
        // Show Duplicate Modal
    } else {
        finalizeSubmission(newComplaint);
    }
  };

  const finalizeSubmission = (data: any) => {
    onAddComplaint(data);
    setSubmittedId(`CID-${Math.floor(1000 + Math.random() * 9000)}`);
    setView('success');
    setDescription('');
    setImage(null);
    setPotentialDuplicateId(null);
    setPendingComplaintData(null);
  };

  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = complaints.find(c => c.id === searchId || c.title.toLowerCase().includes(searchId.toLowerCase()));
    setFoundComplaint(found || null);
  };

  const renderLanding = () => (
    <div className="flex flex-col h-full relative">
      <div className="flex justify-between items-center p-6 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">C</span>
            </div>
            <span className="font-bold text-xl text-gray-900 tracking-tight">CivicConnect</span>
        </div>
        <div className="flex space-x-3">
             <button onClick={() => onOpenAuth('login')} className="text-sm font-semibold text-gray-600 hover:text-gray-900 px-3 py-2">Log In</button>
             <button onClick={() => onOpenAuth('signup')} className="text-sm font-semibold text-white bg-gray-900 hover:bg-gray-800 px-4 py-2 rounded-full shadow-sm transition-all">Sign Up</button>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 pb-20">
        <div className="text-center space-y-6">
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Spot it.<br/>Report it.<br/><span className="text-indigo-600">Fixed.</span>
          </h1>
          <p className="text-gray-500 text-lg max-w-xs mx-auto">The fastest way to fix your neighborhood. No account needed to report.</p>
          
          <div className="flex flex-col gap-4">
            <button onClick={() => setView('report')} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-lg font-bold py-5 rounded-2xl shadow-xl shadow-indigo-200 transform transition active:scale-95 flex items-center justify-center">
                <Camera className="w-6 h-6 mr-3" /> Raise an Issue
            </button>
            <button onClick={() => setView('nearby')} className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-lg font-bold py-4 rounded-2xl shadow-sm transition-all flex items-center justify-center">
                <MapIcon className="w-5 h-5 mr-3 text-indigo-600" /> Explore Nearby Issues
            </button>
          </div>

          <div className="relative my-8">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
              <div className="relative flex justify-center text-sm"><span className="px-3 bg-gray-50 text-gray-500 font-medium">OR</span></div>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); setView('track'); }} className="relative">
             <input type="text" placeholder="Track by Complaint ID..." className="w-full pl-5 pr-12 py-4 border-0 shadow-lg rounded-2xl focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900" onFocus={() => setView('track')} />
             <button className="absolute right-4 top-4 text-gray-400"><Search className="w-6 h-6" /></button>
          </form>
        </div>
      </div>
    </div>
  );

  const renderReport = () => (
    <div className="p-4 max-w-lg mx-auto relative">
        {/* Duplicate Warning Modal */}
        {potentialDuplicateId && (
            <div className="absolute inset-0 z-50 flex items-center justify-center p-4">
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm rounded-xl"></div>
                <div className="relative bg-white p-6 rounded-2xl shadow-2xl w-full max-w-sm animate-in zoom-in-95">
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                        <AlertTriangle className="w-6 h-6 text-amber-600" />
                    </div>
                    <h3 className="text-lg font-bold text-center text-gray-900 mb-2">Similar Issue Found</h3>
                    <p className="text-gray-500 text-center text-sm mb-6">
                        Our AI detected a similar report nearby (ID: <span className="font-mono font-bold text-gray-700">{potentialDuplicateId}</span>). 
                        Reporting duplicates slows down resolution.
                    </p>
                    
                    <div className="flex flex-col gap-3">
                        <button 
                            onClick={() => {
                                setFoundComplaint(complaints.find(c => c.id === potentialDuplicateId) || null);
                                setView('track');
                            }}
                            className="w-full py-3 bg-indigo-50 text-indigo-700 font-bold rounded-xl hover:bg-indigo-100 flex items-center justify-center"
                        >
                            View Existing Report <ExternalLink className="w-4 h-4 ml-2"/>
                        </button>
                        <button 
                            onClick={() => finalizeSubmission(pendingComplaintData)}
                            className="w-full py-3 bg-white border border-gray-200 text-gray-600 font-semibold rounded-xl hover:bg-gray-50"
                        >
                            Submit Anyway (It's Different)
                        </button>
                    </div>
                </div>
            </div>
        )}

        <button onClick={() => setView('landing')} className="mb-4 text-gray-500 flex items-center text-sm"><ArrowRight className="w-4 h-4 rotate-180 mr-1"/> Cancel</button>
        <h2 className="text-2xl font-bold mb-6">Capture Evidence</h2>
        
        <form onSubmit={handleAnalyzeAndSubmit} className="space-y-6">
            <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-indigo-200 bg-indigo-50 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer h-64 overflow-hidden relative">
              {image ? (
                <div className="relative w-full h-full group">
                  <img src={image} alt="Preview" className="w-full h-full object-cover rounded-xl" />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-3 text-white text-xs flex items-center justify-between">
                    <div className="flex items-center truncate">
                        <MapPin className="w-3 h-3 mr-2 text-red-400" />
                        <span className="truncate font-mono">{detectedLocation}</span>
                    </div>
                    <span className="ml-2 text-[10px] bg-white/20 px-1 rounded">GEO-TAGGED</span>
                  </div>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setImage(null); }} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full text-xs shadow hover:bg-red-600 transition-colors"><XCircle className="w-5 h-5" /></button>
                </div>
              ) : (
                <>
                  <div className="bg-white p-4 rounded-full shadow-sm mb-3"><Camera className="w-8 h-8 text-indigo-600" /></div>
                  <p className="font-semibold text-gray-700">Tap to Open Camera</p>
                  <p className="text-xs text-gray-400">Geo-tagging enabled</p>
                </>
              )}
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" capture="environment" onChange={handleImageUpload} />
            </div>

            <div className="flex items-center space-x-3 p-3 bg-gray-100 rounded-xl text-gray-600">
                <MapPin className="w-5 h-5 flex-shrink-0 text-indigo-600" />
                <span className="text-sm font-medium truncate">{detectedLocation}</span>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Details (Optional)</label>
                <div className="relative">
                    <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What seems to be the problem?" className="w-full p-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 min-h-[100px]" />
                    <div className="absolute bottom-3 right-3 text-gray-400"><Mic className="w-5 h-5"/></div>
                </div>
            </div>

            <button type="submit" disabled={isAnalyzing || !image} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all disabled:opacity-50 flex items-center justify-center">
                {isAnalyzing ? <><Loader2 className="w-5 h-5 animate-spin mr-2" /> AI Analyzing...</> : 'Analyze & Submit'}
            </button>
        </form>
    </div>
  );

  const renderSuccess = () => (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-in fade-in zoom-in duration-300">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Complaint Registered!</h2>
        <p className="text-gray-500 mb-6">Thank you for being a responsible citizen.</p>
        <div className="bg-gray-100 p-4 rounded-xl w-full mb-8">
            <p className="text-xs text-gray-500 uppercase">Complaint ID</p>
            <p className="text-2xl font-mono font-bold text-gray-800 tracking-wider">{submittedId}</p>
        </div>
        <p className="text-sm text-gray-400 mb-4 animate-pulse">Redirecting to nearby cases in {countdown}s...</p>
        <div className="flex flex-col gap-3 w-full">
            <button onClick={() => setView('nearby')} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-semibold shadow-md">View Nearby Cases Now</button>
            <button onClick={() => setView('landing')} className="w-full bg-white border border-gray-200 text-gray-600 py-4 rounded-xl font-semibold">Return Home</button>
        </div>
    </div>
  );

  const renderNearby = () => (
    <div className="p-4 bg-gray-50 min-h-screen">
       <div className="sticky top-0 bg-gray-50 z-10 pb-4 pt-2">
          <button onClick={() => setView('landing')} className="mb-4 text-gray-500 flex items-center text-sm"><ArrowRight className="w-4 h-4 rotate-180 mr-1"/> Back to Home</button>
          <div className="flex justify-between items-end">
            <div><h2 className="text-2xl font-bold text-gray-900">Issues Around You</h2><p className="text-sm text-gray-500">Based on your current location</p></div>
            <div className="text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full text-xs font-bold">{complaints.length} Found</div>
          </div>
       </div>
       <div className="space-y-4 pb-20 animate-in slide-in-from-bottom duration-500">
           {complaints.map(c => (
               <div key={c.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex flex-col gap-3">
                  <div className="flex gap-4">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                          {c.imageUrl ? <img src={c.imageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Camera className="w-6 h-6 text-gray-300"/></div>}
                      </div>
                      <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                              <h3 className="font-bold text-gray-900 truncate pr-2">{c.title}</h3>
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase whitespace-nowrap ${c.status === Status.RESOLVED ? 'bg-green-100 text-green-700' : 'bg-indigo-100 text-indigo-700'}`}>{c.status}</span>
                          </div>
                          <p className="text-xs text-gray-500 mb-2 truncate">{c.location.address}</p>
                          <p className="text-xs text-gray-600 line-clamp-2">{c.description}</p>
                      </div>
                  </div>
                  <div className="flex items-center gap-1 w-full bg-gray-100 rounded-full h-1.5 mt-1 overflow-hidden">
                        <div className={`h-full ${['Reported', 'Assigned', 'In Progress', 'Awaiting Approval', 'Resolved'].includes(c.status) ? 'bg-indigo-500' : 'bg-gray-300'}`} style={{width: '20%'}}></div>
                        <div className={`h-full ${['Assigned', 'In Progress', 'Awaiting Approval', 'Resolved'].includes(c.status) ? 'bg-indigo-500' : 'bg-gray-300'}`} style={{width: '20%'}}></div>
                        <div className={`h-full ${['In Progress', 'Awaiting Approval', 'Resolved'].includes(c.status) ? 'bg-indigo-500' : 'bg-gray-300'}`} style={{width: '20%'}}></div>
                        <div className={`h-full ${['Awaiting Approval', 'Resolved'].includes(c.status) ? 'bg-indigo-500' : 'bg-gray-300'}`} style={{width: '20%'}}></div>
                        <div className={`h-full ${['Resolved'].includes(c.status) ? 'bg-green-500' : 'bg-gray-300'}`} style={{width: '20%'}}></div>
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400"><span>Reported</span><span>Resolved</span></div>
               </div>
           ))}
       </div>
    </div>
  );

  const renderTrack = () => (
      <div className="p-6">
         <button onClick={() => setView('landing')} className="mb-4 text-gray-500 flex items-center text-sm"><ArrowRight className="w-4 h-4 rotate-180 mr-1"/> Back</button>
         <h2 className="text-xl font-bold mb-4">Track Issue</h2>
         <form onSubmit={handleTrackSearch} className="flex gap-2 mb-8">
             <input type="text" value={searchId} onChange={(e) => setSearchId(e.target.value)} placeholder="Enter Complaint ID" className="flex-1 p-3 border border-gray-300 rounded-xl bg-white" />
             <button type="submit" className="bg-indigo-600 text-white px-4 rounded-xl"><Search className="w-5 h-5"/></button>
         </form>
         {foundComplaint ? (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="h-2 bg-indigo-600 w-full"></div>
                <div className="p-5">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-lg">{foundComplaint.title}</h3>
                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${foundComplaint.status === Status.RESOLVED ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{foundComplaint.status}</span>
                    </div>
                    <div className="space-y-4 my-6">
                        <div className="flex items-center text-sm"><div className={`w-3 h-3 rounded-full mr-3 ${['Reported', 'Assigned', 'In Progress', 'Awaiting Approval', 'Resolved'].includes(foundComplaint.status) ? 'bg-indigo-600' : 'bg-gray-300'}`}></div><span className="text-gray-900 font-medium">Report Received</span></div>
                        <div className="flex items-center text-sm"><div className={`w-3 h-3 rounded-full mr-3 ${['Assigned', 'In Progress', 'Awaiting Approval', 'Resolved'].includes(foundComplaint.status) ? 'bg-indigo-600' : 'bg-gray-300'}`}></div><span className="text-gray-600">Assigned to Field Exec</span></div>
                         <div className="flex items-center text-sm"><div className={`w-3 h-3 rounded-full mr-3 ${['Resolved'].includes(foundComplaint.status) ? 'bg-indigo-600' : 'bg-gray-300'}`}></div><span className="text-gray-600">Resolved & Verified</span></div>
                    </div>
                    {foundComplaint.status === Status.RESOLVED && foundComplaint.resolvedImageUrl && (
                        <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                             <p className="font-bold text-green-800 text-sm mb-2">Resolution Proof</p>
                             <img src={foundComplaint.resolvedImageUrl} className="w-full h-32 object-cover rounded-lg" alt="Fixed" />
                        </div>
                    )}
                </div>
            </div>
         ) : searchId && <div className="text-center text-gray-500 mt-10">No record found. Try a different ID.</div>}
      </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
        {view === 'landing' && renderLanding()}
        {view === 'report' && renderReport()}
        {view === 'success' && renderSuccess()}
        {view === 'track' && renderTrack()}
        {view === 'nearby' && renderNearby()}
    </div>
  );
};

export default CitizenView;