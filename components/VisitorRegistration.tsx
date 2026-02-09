
import React, { useState, useRef, useEffect } from 'react';
import { Visitor, VisitStatus, Employee } from '../types';
import { parseVisitorBusinessCard } from '../services/geminiService';

interface VisitorRegistrationProps {
  onRegister: (visitor: Visitor) => void;
  employees: Employee[];
}

const VisitorRegistration: React.FC<VisitorRegistrationProps> = ({ onRegister, employees }) => {
  const [formData, setFormData] = useState({ name: '', phone: '', idProof: '', purpose: '', hostId: '' });
  const [photo, setPhoto] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoUploadRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      console.error("Camera access denied", err);
      setIsCapturing(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setPhoto(dataUrl);
        
        // Stop the stream
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        setIsCapturing(false);
      }
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
      // Ensure camera is closed if user chooses to upload after starting camera
      if (isCapturing && videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
        setIsCapturing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const host = employees.find(e => e.id === formData.hostId);
    onRegister({
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      hostName: host?.name || 'Reception',
      photoUrl: photo || undefined,
      status: VisitStatus.PENDING,
      requestedAt: new Date().toISOString(),
    });
    setIsSubmitted(true);
  };

  const handleScanCard = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsScanning(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1];
      const result = await parseVisitorBusinessCard(base64);
      if (result) setFormData(prev => ({ ...prev, name: result.name || prev.name, phone: result.phone || prev.phone }));
      setIsScanning(false);
    };
    reader.readAsDataURL(file);
  };

  if (isSubmitted) {
    return (
      <div className="max-w-md mx-auto mt-20 p-10 bg-white rounded-[2.5rem] shadow-2xl text-center border border-slate-100">
        <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-5xl mx-auto mb-8 animate-bounce">✓</div>
        <h2 className="text-3xl font-black text-slate-800 mb-4">You're All Set!</h2>
        <p className="text-slate-500 font-medium mb-10 leading-relaxed">Host <span className="text-blue-600 font-bold">{employees.find(e => e.id === formData.hostId)?.name}</span> has been notified. Please wait in the lobby.</p>
        <button onClick={() => { setIsSubmitted(false); setPhoto(null); setFormData({ name: '', phone: '', idProof: '', purpose: '', hostId: '' }); }} className="w-full py-5 bg-slate-900 text-white rounded-3xl font-black text-lg hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">Done</button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-4">
      <div className="bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="bg-blue-600 p-10 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          <h2 className="text-4xl font-black mb-2 relative z-10">Guest Registration</h2>
          <p className="text-blue-100 font-medium relative z-10 text-lg">Safe. Secure. Seamless Access.</p>
        </div>

        <div className="p-10">
          {/* Top Assistant Section: Smart Scan */}
          <div className="mb-10 bg-blue-50 p-6 rounded-3xl border border-blue-100 flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="text-blue-800 font-black text-sm uppercase mb-1 flex items-center gap-2"><span>✨</span> Smart Scan Assistant</h4>
              <p className="text-blue-600 text-xs font-medium">Auto-fill your form by uploading a business card.</p>
            </div>
            <button onClick={() => fileInputRef.current?.click()} disabled={isScanning} className="shrink-0 px-6 py-3 bg-white border-2 border-blue-200 text-blue-600 rounded-2xl font-bold text-sm hover:border-blue-600 transition-all flex items-center justify-center gap-2 shadow-sm">
              {isScanning ? 'Processing...' : 'Scan Business Card'}
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleScanCard} />
          </div>

          {/* Photo Identification Section - Displayed Above Form Fields */}
          <div className="mb-10">
            <label className="block text-xs font-black uppercase text-slate-500 tracking-widest px-1 mb-4 text-center">Identity Verification Photo</label>
            <div className="flex flex-col items-center">
              <div className="w-full max-w-md aspect-video bg-slate-100 rounded-[2rem] border-4 border-dashed border-slate-200 overflow-hidden relative group shadow-inner">
                {isCapturing ? (
                  <video ref={videoRef} className="w-full h-full object-cover rounded-3xl" />
                ) : photo ? (
                  <img src={photo} alt="Visitor" className="w-full h-full object-cover rounded-3xl" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                    <span className="text-5xl mb-3">📸</span>
                    <p className="text-sm font-bold uppercase tracking-wider">No Photo Selected</p>
                    <p className="text-xs mt-2">Capture or upload an image to proceed</p>
                  </div>
                )}
                
                {isCapturing && (
                  <button onClick={capturePhoto} className="absolute bottom-4 left-1/2 -translate-x-1/2 px-8 py-3 bg-blue-600 text-white rounded-full font-bold shadow-xl hover:bg-blue-700 active:scale-95 transition-all">
                    Capture Photo
                  </button>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-4 mt-6">
                {!isCapturing && (
                  <button onClick={startCamera} className="flex items-center gap-2 px-6 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 hover:border-blue-600 transition-all">
                    <span>📷</span> {photo ? 'Retake Photo' : 'Use Camera'}
                  </button>
                )}
                {!isCapturing && (
                  <button onClick={() => photoUploadRef.current?.click()} className="flex items-center gap-2 px-6 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-sm hover:bg-slate-50 hover:border-blue-600 transition-all">
                    <span>📁</span> Upload Photo
                  </button>
                )}
                {photo && !isCapturing && (
                  <button onClick={() => setPhoto(null)} className="flex items-center gap-2 px-6 py-2 bg-red-50 text-red-600 rounded-xl font-bold text-sm hover:bg-red-100 transition-all">
                    <span>🗑️</span> Remove
                  </button>
                )}
              </div>
              <input type="file" ref={photoUploadRef} className="hidden" accept="image/*" onChange={handlePhotoUpload} />
              <canvas ref={canvasRef} className="hidden" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="Full Name" placeholder="Jane Doe" value={formData.name} onChange={v => setFormData({...formData, name: v})} required />
              <FormField label="Mobile Number" placeholder="+1 (555) 000-0000" value={formData.phone} onChange={v => setFormData({...formData, phone: v})} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField label="ID Document Type / Number" placeholder="DL-XXXX-XXXX" value={formData.idProof} onChange={v => setFormData({...formData, idProof: v})} required />
              <div className="space-y-2">
                <label className="text-xs font-black uppercase text-slate-500 tracking-widest px-1">Meeting Host</label>
                <select className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl outline-none font-bold text-slate-700 transition-all" value={formData.hostId} onChange={e => setFormData({...formData, hostId: e.target.value})} required>
                  <option value="">Select Employee...</option>
                  {employees.map(e => <option key={e.id} value={e.id}>{e.name} ({e.department})</option>)}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black uppercase text-slate-500 tracking-widest px-1">Purpose of Visit</label>
              <textarea rows={3} className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl outline-none font-bold text-slate-700 transition-all" placeholder="Tell us why you're visiting today..." value={formData.purpose} onChange={e => setFormData({...formData, purpose: e.target.value})} required />
            </div>

            <button type="submit" className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black text-xl hover:bg-blue-700 shadow-2xl shadow-blue-200 transition-all active:scale-95 flex items-center justify-center gap-3 mt-8">
              Complete Registration <span>🚀</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const FormField: React.FC<{ label: string; placeholder: string; value: string; onChange: (v: string) => void; required?: boolean }> = ({ label, placeholder, value, onChange, required }) => (
  <div className="space-y-2">
    <label className="text-xs font-black uppercase text-slate-500 tracking-widest px-1">{label}</label>
    <input required={required} className="w-full px-5 py-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-2xl outline-none font-bold text-slate-700 transition-all" placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} />
  </div>
);

export default VisitorRegistration;
