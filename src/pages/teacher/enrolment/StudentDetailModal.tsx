// Part of StudentEnrolmentPage.tsx (moved here; code unchanged).

import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, AlertCircle, CheckCircle, Loader2, ChevronDown, Eye, EyeOff, Save, Lock } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import { maskPin } from '../../../utils/pinFormatter';
import { useAuth } from '../../../context/useAuth';
import type { DetailStudent, UpdateStudentResponse, StudentProfileUpdate } from './types';

export function StudentDetailModal({
  student, onClose, onSaved,
}: {
  student : DetailStudent;
  onClose : () => void;
  onSaved : (updated: StudentProfileUpdate) => void;
}): React.JSX.Element {
  const { role } = useAuth();
  const canEditAdmissionNumber = role !== 'teacher';

  const [form, setForm] = useState({
    fullName          : student.full_name,
    gender            : student.gender ?? '',
    admissionNumber   : student.admission_number ?? '',
    fatherName        : student.father_name ?? '',
    motherName        : student.mother_name ?? '',
    residentialAddress: student.residential_address ?? '',
    fatherPhone       : student.father_phone ?? '',
    motherPhone       : student.mother_phone ?? '',
    guardianName      : student.guardian_name ?? '',
    guardianRelationship: student.guardian_relationship ?? '',
    guardianPhone     : student.guardian_phone ?? '',
    dateOfBirth       : student.date_of_birth ?? '',
    stateOfOrigin     : student.state_of_origin ?? '',
    lga               : student.lga ?? '',
    bloodGroup        : student.blood_group ?? '',
    genotype          : student.genotype ?? '',
    previousSchool    : student.previous_school ?? '',
    dateJoined        : student.date_joined ?? '',
  });
  const [photoPath,    setPhotoPath]    = useState<string | null>(student.photo_path ?? null);
  const [isSaving,     setIsSaving]     = useState<boolean>(false);
  const [isPhotoBusy,  setIsPhotoBusy]  = useState<boolean>(false);
  const [showPin,      setShowPin]      = useState<boolean>(false);
  const [error,        setError]        = useState<string | null>(null);
  const [successMsg,   setSuccessMsg]   = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  useEffect((): (() => void) => {
    const h = (e: KeyboardEvent): void => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return (): void => document.removeEventListener('keydown', h);
  }, [onClose]);

  const handleSave = async (): Promise<void> => {
    setIsSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await axiosInstance.put<UpdateStudentResponse>(
        `/api/teacher/students/${student.id}`,
        {
          full_name           : form.fullName.trim(),
          gender              : form.gender,
          father_name         : form.fatherName,
          mother_name         : form.motherName,
          residential_address : form.residentialAddress,
          father_phone          : form.fatherPhone,
          mother_phone          : form.motherPhone,
          guardian_name         : form.guardianName,
          guardian_relationship : form.guardianRelationship,
          guardian_phone        : form.guardianPhone,
          date_of_birth         : form.dateOfBirth || null,
          state_of_origin       : form.stateOfOrigin,
          lga                   : form.lga,
          blood_group           : form.bloodGroup,
          genotype              : form.genotype,
          previous_school       : form.previousSchool,
          date_joined           : form.dateJoined || null,
          ...(canEditAdmissionNumber && { admission_number: form.admissionNumber }),
        }
      );
      if (res.data.success) {
        setSuccessMsg('Saved.');
        onSaved(res.data.student);
      }
    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as { response?: { data?: { message?: string } } };
        setError(err.response?.data?.message ?? 'Failed to save changes.');
      } else {
        setError('Failed to save changes.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoSelected = async (e: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (file === undefined) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Only JPEG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be under 2MB.');
      return;
    }

    setIsPhotoBusy(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('photo', file);
      const res = await axiosInstance.post<{ success: boolean; photo_path: string }>(
        `/api/media/students/${student.id}/photo`,
        fd,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      if (res.data.success) {
        setPhotoPath(res.data.photo_path);
        onSaved({ id: student.id, photo_path: res.data.photo_path });
      }
    } catch (thrown: unknown) {
      if (thrown !== null && typeof thrown === 'object' && 'response' in thrown) {
        const err = thrown as { response?: { data?: { message?: string } } };
        setError(err.response?.data?.message ?? 'Failed to upload photo.');
      } else {
        setError('Failed to upload photo.');
      }
    } finally {
      setIsPhotoBusy(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  const fieldCls = "w-full bg-white border-2 border-[#D7F2E0] rounded-xl px-3.5 py-2.5 text-[#0B1F14] text-base placeholder:text-[#6B8479] focus:outline-none focus:border-[#4AE17A] transition-all";

  return (
    <>
      <div className="fixed inset-0 z-40 bg-[#0B1F14]/50" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
        <div className="w-full max-w-lg bg-white border border-[#D7F2E0] rounded-2xl shadow-2xl my-4">

          <div className="flex items-center justify-between px-6 py-5 border-b border-[#D7F2E0] bg-[#F4FBF6] rounded-t-2xl">
            <h2 className="text-[#0B1F14] text-lg font-bold">Student Details</h2>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-[#6B8479] hover:text-[#0B1F14] hover:bg-white transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="px-6 py-5 space-y-5 max-h-[75vh] overflow-y-auto">

            {error !== null && (
              <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-4 py-3">
                <AlertCircle size={16} className="text-[#991B1B] flex-shrink-0 mt-0.5" />
                <p className="text-[#991B1B] text-base">{error}</p>
              </div>
            )}
            {successMsg !== null && (
              <div className="flex items-center gap-2 bg-[#E7FBEE] border border-[#86EFAC] rounded-xl px-4 py-3">
                <CheckCircle size={16} className="text-[#15803D] flex-shrink-0" />
                <p className="text-[#15803D] text-base">{successMsg}</p>
              </div>
            )}

            {/* Photo */}
            <div className="flex items-center gap-4">
              <input ref={photoInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => void handlePhotoSelected(e)} />
              {photoPath !== null ? (
                <img
                  src       = {`${axiosInstance.defaults.baseURL ?? ''}${photoPath}`}
                  alt       = {form.fullName}
                  className = "w-16 h-16 rounded-2xl object-cover border border-[#D7F2E0] flex-shrink-0"
                  onError   = {() => setPhotoPath(null)}
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-[#E7FBEE] border border-[#86EFAC] flex items-center justify-center flex-shrink-0">
                  <span className="text-[#15803D] text-2xl font-bold">{form.fullName.charAt(0).toUpperCase()}</span>
                </div>
              )}
              <button
                type      = "button"
                onClick   = {() => photoInputRef.current?.click()}
                disabled  = {isPhotoBusy}
                className = "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-[#15803D] bg-[#F4FBF6] border border-[#D7F2E0] hover:border-[#4AE17A] transition-all disabled:opacity-50"
              >
                {isPhotoBusy ? <><Loader2 size={14} className="animate-spin" /> Uploading…</> : <><Camera size={14} /> {photoPath !== null ? 'Change Photo' : 'Add Photo'}</>}
              </button>
            </div>

            {/* Read-only context — shown only if the caller supplied it;
                a class teacher's own roster already knows its one
                classroom via the panel header, so this can be omitted
                there without losing anything the student can't infer. */}
            {(student.class_name || student.branch_name) && (
              <div className="grid grid-cols-2 gap-3">
                {student.class_name && (
                  <div className="flex items-center gap-1.5 px-3 py-2.5 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl">
                    <Lock size={11} className="text-[#6B8479] flex-shrink-0" />
                    <span className="text-[#3D5347] text-sm">{student.class_name}{student.arm_name ?? ''} · {student.department_name ?? ''}</span>
                  </div>
                )}
                {student.branch_name && (
                  <div className="flex items-center gap-1.5 px-3 py-2.5 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl">
                    <Lock size={11} className="text-[#6B8479] flex-shrink-0" />
                    <span className="text-[#3D5347] text-sm">{student.branch_name}</span>
                  </div>
                )}
              </div>
            )}
            <div className="flex items-center gap-2 px-3 py-2.5 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl w-fit">
              <span className="text-[#6B8479] text-sm">Exam PIN:</span>
              <span className="font-mono text-base font-bold text-[#15803D] tracking-widest">
                {showPin ? student.login_pin : maskPin(student.login_pin)}
              </span>
              <button type="button" onClick={() => setShowPin((p) => !p)} className="text-[#6B8479] hover:text-[#15803D] transition-colors">
                {showPin ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            {/* Editable fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Full Name</label>
                <input type="text" value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} className={fieldCls} />
              </div>
              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Gender</label>
                <div className="relative">
                  <select value={form.gender} onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))} className={`${fieldCls} appearance-none pr-10 cursor-pointer`}>
                    <option value="">Not specified</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  <ChevronDown size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-1.5 flex items-center gap-1.5">
                  Admission Number
                  {!canEditAdmissionNumber && <Lock size={11} className="text-[#6B8479]" />}
                </label>
                {canEditAdmissionNumber ? (
                  <input type="text" value={form.admissionNumber} onChange={(e) => setForm((p) => ({ ...p, admissionNumber: e.target.value }))} className={fieldCls} />
                ) : (
                  <div className="flex items-center gap-1.5 px-3.5 py-2.5 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl">
                    <span className="text-[#3D5347] text-base">{form.admissionNumber || 'Not provided'}</span>
                    <span className="text-[#6B8479] text-sm ml-auto">Admin only</span>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Father's Name</label>
                <input type="text" value={form.fatherName} onChange={(e) => setForm((p) => ({ ...p, fatherName: e.target.value }))} className={fieldCls} />
              </div>
              <div>
                <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Mother's Name</label>
                <input type="text" value={form.motherName} onChange={(e) => setForm((p) => ({ ...p, motherName: e.target.value }))} className={fieldCls} />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Residential Address</label>
                <textarea rows={2} value={form.residentialAddress} onChange={(e) => setForm((p) => ({ ...p, residentialAddress: e.target.value }))} className={`${fieldCls} resize-none`} />
              </div>
            </div>

            {/* Contact numbers */}
            <div>
              <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wider mb-3">Contact Numbers</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Father's Phone</label>
                  <input type="tel" value={form.fatherPhone} onChange={(e) => setForm((p) => ({ ...p, fatherPhone: e.target.value }))} placeholder="e.g., 08012345678" className={fieldCls} />
                </div>
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Mother's Phone</label>
                  <input type="tel" value={form.motherPhone} onChange={(e) => setForm((p) => ({ ...p, motherPhone: e.target.value }))} placeholder="e.g., 08012345678" className={fieldCls} />
                </div>
              </div>
            </div>

            {/* Guardian — for students not living with their parents */}
            <div>
              <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wider mb-1">Guardian</p>
              <p className="text-[#6B8479] text-sm mb-3">Only needed if the student lives with someone other than their parents.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Guardian's Name</label>
                  <input type="text" value={form.guardianName} onChange={(e) => setForm((p) => ({ ...p, guardianName: e.target.value }))} className={fieldCls} />
                </div>
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Relationship to Student</label>
                  <input type="text" value={form.guardianRelationship} onChange={(e) => setForm((p) => ({ ...p, guardianRelationship: e.target.value }))} placeholder="e.g., Uncle, Grandmother" className={fieldCls} />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Guardian's Phone</label>
                  <input type="tel" value={form.guardianPhone} onChange={(e) => setForm((p) => ({ ...p, guardianPhone: e.target.value }))} placeholder="e.g., 08012345678" className={fieldCls} />
                </div>
              </div>
            </div>

            {/* Bio-data & health */}
            <div>
              <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wider mb-3">Bio-Data & Health</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Date of Birth</label>
                  <input type="date" value={form.dateOfBirth} onChange={(e) => setForm((p) => ({ ...p, dateOfBirth: e.target.value }))} className={fieldCls} />
                </div>
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">State of Origin</label>
                  <input type="text" value={form.stateOfOrigin} onChange={(e) => setForm((p) => ({ ...p, stateOfOrigin: e.target.value }))} className={fieldCls} />
                </div>
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">LGA</label>
                  <input type="text" value={form.lga} onChange={(e) => setForm((p) => ({ ...p, lga: e.target.value }))} className={fieldCls} />
                </div>
                <div />
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Blood Group</label>
                  <div className="relative">
                    <select value={form.bloodGroup} onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))} className={`${fieldCls} appearance-none pr-10 cursor-pointer`}>
                      <option value="">Not specified</option>
                      {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                    <ChevronDown size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Genotype</label>
                  <div className="relative">
                    <select value={form.genotype} onChange={(e) => setForm((p) => ({ ...p, genotype: e.target.value }))} className={`${fieldCls} appearance-none pr-10 cursor-pointer`}>
                      <option value="">Not specified</option>
                      {['AA','AS','SS','AC','SC','CC'].map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                    <ChevronDown size={15} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                  </div>
                </div>
              </div>
            </div>

            {/* School history */}
            <div>
              <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wider mb-3">School History</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">
                    Date Joined
                    <span className="text-[#6B8479] font-normal text-sm ml-1">(actual admission date, not system entry date)</span>
                  </label>
                  <input type="date" value={form.dateJoined} onChange={(e) => setForm((p) => ({ ...p, dateJoined: e.target.value }))} className={fieldCls} />
                </div>
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Previous School</label>
                  <input type="text" value={form.previousSchool} onChange={(e) => setForm((p) => ({ ...p, previousSchool: e.target.value }))} className={fieldCls} />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-xl text-base font-semibold text-[#3D5347] bg-[#F4FBF6] border border-[#D7F2E0] hover:bg-[#E7FBEE] transition-colors">
                Close
              </button>
              <button
                type      = "button"
                onClick   = {() => void handleSave()}
                disabled  = {isSaving}
                className = "flex items-center gap-2 px-6 py-2.5 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors disabled:opacity-50"
              >
                {isSaving ? <><Loader2 size={16} className="animate-spin" /> Saving…</> : <><Save size={16} /> Save Changes</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
