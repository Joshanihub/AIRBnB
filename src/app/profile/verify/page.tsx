'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useUnifiedAuth';
import api from '@/services/api';
import {
  Shield, CheckCircle, Clock, Upload, Camera, AlertTriangle,
  Loader2, ArrowLeft, FileText, User, Phone, Mail, Lock
} from 'lucide-react';

type VerificationStep = 'overview' | 'email' | 'phone' | 'identity' | 'complete';
type IDType = 'passport' | 'national_id' | 'drivers_license';

interface VerificationStatus {
  email_verified: boolean;
  phone_verified: boolean;
  identity_verified: boolean;
  is_verified: boolean;
  trust_score: number;
}

export default function VerifyProfilePage() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<VerificationStep>('overview');
  const [status, setStatus] = useState<VerificationStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  // Email OTP
  const [emailOtp, setEmailOtp] = useState('');
  const [emailSent, setEmailSent] = useState(false);

  // Phone OTP
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneSent, setPhoneSent] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  // Identity
  const [idType, setIdType] = useState<IDType>('national_id');
  const [idFrontUrl, setIdFrontUrl] = useState('');
  const [idBackUrl, setIdBackUrl] = useState('');
  const [selfieUrl, setSelfieUrl] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadTarget, setUploadTarget] = useState<'front' | 'back' | 'selfie'>('front');

  useEffect(() => {
    if (!token) { router.push('/login?redirect=/profile/verify'); return; }
    loadStatus();
  }, [token]);

  const loadStatus = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/me');
      // API returns { user: {...} } or flat object
      const u = res.data?.user || res.data;
      setStatus({
        email_verified: !!u.email && (u.auth_provider === 'EMAIL' ? u.is_verified : true),
        phone_verified: !!u.phone && u.is_verified,
        identity_verified: !!u.verification_data,
        is_verified: u.is_verified,
        trust_score: u.trust_score || 0,
      });
      if (u.phone) setPhoneNumber(u.phone);
    } catch {
      setMessage({ text: 'Could not load verification status.', ok: false });
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmailOtp = async () => {
    setSubmitting(true);
    try {
      await api.post('/auth/send-otp', { type: 'email_verification' });
      setEmailSent(true);
      setMessage({ text: 'Verification code sent to your email.', ok: true });
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || 'Failed to send code.', ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (!emailOtp.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/auth/verify-otp', { otp: emailOtp.trim(), type: 'email_verification' });
      setMessage({ text: 'Email verified successfully!', ok: true });
      await loadStatus();
      setTimeout(() => setStep('overview'), 1500);
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || 'Invalid code. Try again.', ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendPhoneOtp = async () => {
    if (!phoneNumber.trim()) { setMessage({ text: 'Enter your phone number first.', ok: false }); return; }
    setSubmitting(true);
    try {
      await api.post('/auth/send-phone-otp', { phone: phoneNumber.trim() });
      setPhoneSent(true);
      setMessage({ text: 'Code sent to your phone via SMS.', ok: true });
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || 'Failed to send SMS.', ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPhone = async () => {
    if (!phoneOtp.trim()) return;
    setSubmitting(true);
    try {
      await api.post('/auth/verify-phone-otp', { phone: phoneNumber.trim(), otp: phoneOtp.trim() });
      setMessage({ text: 'Phone number verified!', ok: true });
      await loadStatus();
      setTimeout(() => setStep('overview'), 1500);
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || 'Invalid code.', ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setSubmitting(true);
    try {
      const res = await api.post('/storage/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      const url = res.data?.url || res.data?.secure_url || '';
      if (uploadTarget === 'front') setIdFrontUrl(url);
      else if (uploadTarget === 'back') setIdBackUrl(url);
      else setSelfieUrl(url);
      setMessage({ text: 'Image uploaded successfully!', ok: true });
    } catch {
      // Fallback: use a placeholder for demo
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        if (uploadTarget === 'front') setIdFrontUrl(dataUrl);
        else if (uploadTarget === 'back') setIdBackUrl(dataUrl);
        else setSelfieUrl(dataUrl);
      };
      reader.readAsDataURL(file);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitIdentity = async () => {
    if (!idFrontUrl) { setMessage({ text: 'Please upload the front of your ID.', ok: false }); return; }
    if (!selfieUrl) { setMessage({ text: 'Please upload a selfie photo.', ok: false }); return; }
    setSubmitting(true);
    try {
      await api.post('/auth/verify-identity', {
        id_type: idType,
        id_front_url: idFrontUrl,
        id_back_url: idBackUrl || undefined,
        selfie_url: selfieUrl,
      });
      setMessage({ text: 'Identity documents submitted for review. Verification takes 1-3 business days.', ok: true });
      await loadStatus();
      setTimeout(() => setStep('overview'), 2000);
    } catch (err: any) {
      setMessage({ text: err?.response?.data?.message || 'Failed to submit. Please try again.', ok: false });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bnb-dark flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-bnb-accent animate-spin" />
      </div>
    );
  }

  const steps = [
    { key: 'email', label: 'Email', icon: Mail, done: status?.email_verified },
    { key: 'phone', label: 'Phone', icon: Phone, done: status?.phone_verified },
    { key: 'identity', label: 'Identity', icon: FileText, done: status?.identity_verified },
  ];

  const allDone = steps.every(s => s.done);

  return (
    <div className="min-h-screen bg-bnb-dark pt-28 pb-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => step === 'overview' ? router.push('/profile') : setStep('overview')} className="flex items-center gap-2 text-bnb-silver/50 hover:text-bnb-accent mb-6 text-sm transition-colors">
          <ArrowLeft className="w-4 h-4" /> {step === 'overview' ? 'Back to Profile' : 'Back to Overview'}
        </button>

        {message && (
          <div className={`mb-6 flex items-center gap-3 p-4 rounded-xl text-sm font-medium border ${message.ok ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
            {message.ok ? <CheckCircle className="w-4 h-4 flex-shrink-0" /> : <AlertTriangle className="w-4 h-4 flex-shrink-0" />}
            {message.text}
            <button onClick={() => setMessage(null)} className="ml-auto opacity-60 hover:opacity-100">×</button>
          </div>
        )}

        {step === 'overview' && (
          <>
            <div className="text-center mb-8">
              <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${allDone ? 'bg-green-500/10' : 'bg-bnb-accent/10'}`}>
                <Shield className={`w-10 h-10 ${allDone ? 'text-green-400' : 'text-bnb-accent'}`} />
              </div>
              <h1 className="text-3xl font-bold text-bnb-cream">Verify Your Identity</h1>
              <p className="text-bnb-silver/50 text-sm mt-2">
                Trust score: <span className="text-bnb-accent font-bold">{status?.trust_score}%</span>
              </p>
              {allDone && (
                <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm font-semibold">
                  <CheckCircle className="w-4 h-4" />
                  Fully Verified
                </div>
              )}
            </div>

            {/* Verification Steps */}
            <div className="space-y-4 mb-8">
              {steps.map(s => {
                const Icon = s.icon;
                return (
                  <div key={s.key} className={`glass-panel rounded-2xl p-5 border flex items-center justify-between transition-all ${s.done ? 'border-green-500/20 bg-green-500/[0.02]' : 'border-white/5 hover:border-white/10'}`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${s.done ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-bnb-silver/50'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-bnb-cream text-sm">{s.label} Verification</p>
                        <p className={`text-xs mt-0.5 ${s.done ? 'text-green-400' : 'text-bnb-silver/40'}`}>
                          {s.done ? 'Verified ✓' : 'Not verified'}
                        </p>
                      </div>
                    </div>
                    {!s.done && (
                      <button
                        onClick={() => setStep(s.key as VerificationStep)}
                        className="px-4 py-2 bg-bnb-accent text-white rounded-xl text-xs font-bold hover:bg-bnb-accent/90 transition-colors"
                      >
                        Verify
                      </button>
                    )}
                    {s.done && <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />}
                  </div>
                );
              })}
            </div>

            <div className="glass-panel rounded-2xl p-5 border border-bnb-accent/10 bg-bnb-accent/[0.02]">
              <h3 className="font-semibold text-bnb-cream text-sm mb-2">Why verify?</h3>
              <ul className="space-y-1.5 text-xs text-bnb-silver/60">
                <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-bnb-accent flex-shrink-0" />Builds trust with hosts and guests</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-bnb-accent flex-shrink-0" />Increases booking approval rate</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-bnb-accent flex-shrink-0" />Required to become a host</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-3 h-3 text-bnb-accent flex-shrink-0" />Unlocks AirCover protection</li>
              </ul>
            </div>
          </>
        )}

        {step === 'email' && (
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400"><Mail className="w-5 h-5" /></div>
              <div>
                <h2 className="font-bold text-bnb-cream">Email Verification</h2>
                <p className="text-bnb-silver/40 text-xs">{user?.email}</p>
              </div>
            </div>
            {!emailSent ? (
              <button onClick={handleSendEmailOtp} disabled={submitting} className="w-full py-3.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-colors">
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                Send Verification Code
              </button>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-bnb-silver/60">Enter the 6-digit code sent to your email.</p>
                <input
                  type="text"
                  value={emailOtp}
                  onChange={e => setEmailOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-bnb-cream text-center text-xl font-bold tracking-widest outline-none focus:border-bnb-accent/50 transition-colors"
                />
                <button onClick={handleVerifyEmail} disabled={submitting || emailOtp.length !== 6} className="w-full py-3.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-colors">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Verify Email
                </button>
                <button onClick={handleSendEmailOtp} className="text-xs text-bnb-silver/40 hover:text-bnb-accent transition-colors w-full text-center">
                  Resend code
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'phone' && (
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400"><Phone className="w-5 h-5" /></div>
              <div>
                <h2 className="font-bold text-bnb-cream">Phone Verification</h2>
                <p className="text-bnb-silver/40 text-xs">We'll send an SMS code</p>
              </div>
            </div>
            {!phoneSent ? (
              <div className="space-y-4">
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={e => setPhoneNumber(e.target.value)}
                  placeholder="+254 700 000 000"
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream placeholder:text-bnb-silver/30 outline-none focus:border-bnb-accent/50 transition-colors text-sm"
                />
                <button onClick={handleSendPhoneOtp} disabled={submitting} className="w-full py-3.5 bg-green-500 hover:bg-green-600 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-colors">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Phone className="w-4 h-4" />}
                  Send SMS Code
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-bnb-silver/60">Enter the code sent to <span className="text-bnb-cream font-semibold">{phoneNumber}</span></p>
                <input
                  type="text"
                  value={phoneOtp}
                  onChange={e => setPhoneOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  className="w-full px-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-bnb-cream text-center text-xl font-bold tracking-widest outline-none focus:border-bnb-accent/50 transition-colors"
                />
                <button onClick={handleVerifyPhone} disabled={submitting || phoneOtp.length !== 6} className="w-full py-3.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-colors">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  Verify Phone
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'identity' && (
          <div className="space-y-5">
            <div className="glass-panel rounded-2xl p-6 border border-white/5">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400"><FileText className="w-5 h-5" /></div>
                <div>
                  <h2 className="font-bold text-bnb-cream">Identity Document</h2>
                  <p className="text-bnb-silver/40 text-xs">Upload a government-issued ID</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">Document Type</label>
                  <select value={idType} onChange={e => setIdType(e.target.value as IDType)} className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-bnb-cream outline-none focus:border-bnb-accent/50 text-sm">
                    <option value="national_id">National ID</option>
                    <option value="passport">Passport</option>
                    <option value="drivers_license">Driver's License</option>
                  </select>
                </div>

                {(['front', 'back', 'selfie'] as const).map(side => {
                  const urlMap = { front: idFrontUrl, back: idBackUrl, selfie: selfieUrl };
                  const currentUrl = urlMap[side];
                  const isRequired = side !== 'back';
                  return (
                    <div key={side}>
                      <label className="text-xs font-bold text-bnb-silver/50 uppercase tracking-widest mb-2 block">
                        {side === 'selfie' ? 'Selfie Photo' : `ID ${side.charAt(0).toUpperCase() + side.slice(1)}`}
                        {isRequired ? ' *' : ' (optional)'}
                      </label>
                      <button
                        type="button"
                        onClick={() => { setUploadTarget(side); fileRef.current?.click(); }}
                        className={`w-full border-2 border-dashed rounded-xl p-5 flex flex-col items-center gap-2 transition-all ${currentUrl ? 'border-green-500/30 bg-green-500/5' : 'border-white/10 hover:border-bnb-accent/30 hover:bg-bnb-accent/5'}`}
                      >
                        {currentUrl ? (
                          <>
                            <CheckCircle className="w-6 h-6 text-green-400" />
                            <span className="text-green-400 text-xs font-semibold">Uploaded ✓</span>
                          </>
                        ) : (
                          <>
                            {side === 'selfie' ? <Camera className="w-6 h-6 text-bnb-silver/40" /> : <Upload className="w-6 h-6 text-bnb-silver/40" />}
                            <span className="text-bnb-silver/50 text-xs">Click to upload {side === 'selfie' ? 'selfie' : `ID ${side}`}</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}

                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />

                <button
                  onClick={handleSubmitIdentity}
                  disabled={submitting || !idFrontUrl || !selfieUrl}
                  className="w-full py-3.5 bg-bnb-accent text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                  {submitting ? 'Submitting...' : 'Submit for Review'}
                </button>

                <div className="flex items-start gap-2 p-3 rounded-lg bg-white/5 border border-white/5">
                  <Lock className="w-4 h-4 text-bnb-silver/40 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-bnb-silver/50 leading-relaxed">
                    Your documents are encrypted and only used for identity verification. We never share them with third parties.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
