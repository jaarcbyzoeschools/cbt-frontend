// One section of StudentEnrolmentPage.tsx (moved here; markup unchanged).

import React from 'react';
import { Plus, Camera, X, AlertCircle, CheckCircle, Loader2, ChevronDown, Eye, EyeOff } from 'lucide-react';
import { maskPin } from '../../../utils/pinFormatter';
import type { EnrolmentPage } from './useEnrolmentPage';

export function ManualEntryTab({ p }: { readonly p: EnrolmentPage }): React.JSX.Element {
  const { classes, departments, activeMode, manualForm, setManualForm, manualErrors, setManualErrors, manualSubmitting, newPinBanner, setNewPinBanner, showPin, setShowPin, photoUploading, photoUploaded, photoError, availableArms, loadingArms, myClassroom, myClassroomLoading, role, photoInputRef, activeBranch, curriculum, handleManualSubmit, handlePhotoSelected, inputCls } = p;
  return (
    <>
        {/* ── TAB A: Manual Entry ──────────────────────────── */}
        {activeMode === 'manual' && (
          <div className="p-6">

            {/* New PIN banner */}
            {newPinBanner !== null && (
              <div className="mb-6 bg-[#E7FBEE] border border-[#86EFAC] rounded-2xl px-6 py-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle size={17} className="text-[#15803D]" />
                      <p className="text-[#15803D] text-base font-bold">
                        {newPinBanner.name} registered successfully
                      </p>
                    </div>
                    <p className="text-[#6B8479] text-sm mt-1">
                      Share this Exam PIN with the student securely:
                    </p>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="font-mono text-3xl font-bold text-[#15803D] tracking-widest">
                        {showPin ? newPinBanner.pin : maskPin(newPinBanner.pin)}
                      </span>
                      <button
                        type      = "button"
                        onClick   = {() => setShowPin((p) => !p)}
                        className = "p-2 rounded-xl bg-white border border-[#D7F2E0] text-[#6B8479] hover:text-[#3D5347] hover:border-[#22B85C] transition-all"
                        aria-label= {showPin ? 'Hide PIN' : 'Reveal PIN'}
                      >
                        {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <button
                    type      = "button"
                    onClick   = {() => setNewPinBanner(null)}
                    className = "text-[#6B8479] hover:text-[#3D5347] transition-colors flex-shrink-0"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Photo upload step — only possible now that the
                    student has a real ID. Optional; the enrolment
                    itself is already complete regardless. */}
                <div className="mt-4 pt-4 border-t border-[#86EFAC]">
                  <input
                    ref      = {photoInputRef}
                    type     = "file"
                    accept   = "image/jpeg,image/png,image/webp"
                    className= "hidden"
                    onChange = {(e) => void handlePhotoSelected(e)}
                  />
                  {photoUploaded ? (
                    <div className="flex items-center gap-2 text-[#15803D] text-sm font-semibold">
                      <CheckCircle size={15} />
                      Photo uploaded
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 flex-wrap">
                      <button
                        type      = "button"
                        onClick   = {() => photoInputRef.current?.click()}
                        disabled  = {photoUploading}
                        className = "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-[#15803D] bg-white border border-[#86EFAC] hover:border-[#4AE17A] transition-all disabled:opacity-50"
                      >
                        {photoUploading
                          ? <><Loader2 size={14} className="animate-spin" /> Uploading…</>
                          : <><Camera size={14} /> Add Photo (optional)</>
                        }
                      </button>
                      <span className="text-[#6B8479] text-sm">JPEG, PNG, or WEBP, under 2MB</span>
                    </div>
                  )}
                  {photoError !== null && (
                    <p className="text-[#991B1B] text-sm mt-2">{photoError}</p>
                  )}
                </div>
              </div>
            )}

            {/* Branch warning for super admin */}
            {role === 'super_admin' && activeBranch === null && (
              <div className="flex items-start gap-3 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl px-5 py-4 mb-5">
                <AlertCircle size={17} className="text-[#92400E] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#92400E] text-base font-bold">No branch selected</p>
                  <p className="text-[#92400E]/80 text-sm mt-0.5 leading-relaxed">
                    Select a branch from the Branch Context switcher in the sidebar
                    before enrolling students. Students must belong to a specific branch.
                  </p>
                </div>
              </div>
            )}

            {/* General API error */}
            {manualErrors.general !== undefined && (
              <div className="flex items-start gap-3 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl px-5 py-4 mb-5">
                <AlertCircle size={17} className="text-[#991B1B] flex-shrink-0 mt-0.5" />
                <p className="text-[#991B1B] text-base">{manualErrors.general}</p>
              </div>
            )}

            {/* Teacher path: not a class teacher — enrolment is blocked entirely */}
            {role === 'teacher' && !myClassroomLoading && myClassroom === null && manualErrors.general === undefined && (
              <div className="flex items-start gap-3 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl px-5 py-4 mb-5">
                <AlertCircle size={17} className="text-[#92400E] flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[#92400E] text-base font-bold">Only class teachers can enrol students</p>
                  <p className="text-[#92400E]/80 text-sm mt-0.5 leading-relaxed">
                    You are not currently assigned as a class teacher for any classroom.
                    Ask your admin to assign you as a class teacher before you can enrol students.
                  </p>
                </div>
              </div>
            )}

            {/* Form — hidden entirely for a teacher with no classroom */}
            {(role !== 'teacher' || myClassroomLoading || myClassroom !== null) && (
              <form onSubmit={handleManualSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                {/* Full name */}
                <div className="sm:col-span-2">
                  <label className="block text-[#3D5347] text-base font-semibold mb-2">
                    Student Full Name
                  </label>
                  <input
                    type        = "text"
                    value       = {manualForm.fullName}
                    onChange    = {(e) => { setManualForm((p) => ({ ...p, fullName: e.target.value })); setManualErrors((p) => ({ ...p, fullName: '' })); }}
                    disabled    = {manualSubmitting || (role === 'teacher' && myClassroomLoading)}
                    placeholder = "e.g., Adaeze Okafor"
                    className   = {inputCls('fullName')}
                  />
                  {manualErrors.fullName && <p className="text-[#991B1B] text-sm mt-1.5">{manualErrors.fullName}</p>}
                </div>

                {/* New optional profile fields — confirmed scope:
                    Gender, Address, Mother's Name, Father's Name,
                    Admission Number. All optional; can be filled in
                    later if not known at enrolment time. */}
                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-2">
                    Gender <span className="text-[#6B8479] font-normal text-sm">(optional)</span>
                  </label>
                  <div className="relative">
                    <select
                      value     = {manualForm.gender}
                      onChange  = {(e) => setManualForm((p) => ({ ...p, gender: e.target.value }))}
                      disabled  = {manualSubmitting}
                      className = {`${inputCls('gender')} appearance-none pr-12 cursor-pointer ${manualForm.gender === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]'}`}
                    >
                      <option value="">Not specified</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                    <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-2">
                    Admission Number <span className="text-[#6B8479] font-normal text-sm">(optional)</span>
                  </label>
                  <input
                    type        = "text"
                    value       = {manualForm.admissionNumber}
                    onChange    = {(e) => setManualForm((p) => ({ ...p, admissionNumber: e.target.value }))}
                    disabled    = {manualSubmitting}
                    placeholder = "e.g., 2026/0142"
                    className   = {inputCls('admissionNumber')}
                  />
                </div>

                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-2">
                    Father's Name <span className="text-[#6B8479] font-normal text-sm">(optional)</span>
                  </label>
                  <input
                    type        = "text"
                    value       = {manualForm.fatherName}
                    onChange    = {(e) => setManualForm((p) => ({ ...p, fatherName: e.target.value }))}
                    disabled    = {manualSubmitting}
                    placeholder = "e.g., Zulfiqar Ali"
                    className   = {inputCls('fatherName')}
                  />
                </div>

                <div>
                  <label className="block text-[#3D5347] text-base font-semibold mb-2">
                    Mother's Name <span className="text-[#6B8479] font-normal text-sm">(optional)</span>
                  </label>
                  <input
                    type        = "text"
                    value       = {manualForm.motherName}
                    onChange    = {(e) => setManualForm((p) => ({ ...p, motherName: e.target.value }))}
                    disabled    = {manualSubmitting}
                    placeholder = "e.g., Amina Ali"
                    className   = {inputCls('motherName')}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[#3D5347] text-base font-semibold mb-2">
                    Residential Address <span className="text-[#6B8479] font-normal text-sm">(optional)</span>
                  </label>
                  <textarea
                    rows        = {2}
                    value       = {manualForm.residentialAddress}
                    onChange    = {(e) => setManualForm((p) => ({ ...p, residentialAddress: e.target.value }))}
                    disabled    = {manualSubmitting}
                    placeholder = "e.g., 14 Fazil Road, Fazil Nagar"
                    className   = {`${inputCls('residentialAddress')} resize-none`}
                  />
                </div>

                {/* Contact numbers */}
                <div className="sm:col-span-2">
                  <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wider mb-3">Contact Numbers</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Father's Phone</label>
                      <input type="tel" value={manualForm.fatherPhone} onChange={(e) => setManualForm((p) => ({ ...p, fatherPhone: e.target.value }))} disabled={manualSubmitting} placeholder="e.g., 08012345678" className={inputCls('fatherPhone')} />
                    </div>
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Mother's Phone</label>
                      <input type="tel" value={manualForm.motherPhone} onChange={(e) => setManualForm((p) => ({ ...p, motherPhone: e.target.value }))} disabled={manualSubmitting} placeholder="e.g., 08012345678" className={inputCls('motherPhone')} />
                    </div>
                  </div>
                </div>

                {/* Guardian */}
                <div className="sm:col-span-2">
                  <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wider mb-1">Guardian</p>
                  <p className="text-[#6B8479] text-sm mb-3">Only needed if the student lives with someone other than their parents.</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Guardian's Name</label>
                      <input type="text" value={manualForm.guardianName} onChange={(e) => setManualForm((p) => ({ ...p, guardianName: e.target.value }))} disabled={manualSubmitting} className={inputCls('guardianName')} />
                    </div>
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Relationship to Student</label>
                      <input type="text" value={manualForm.guardianRelationship} onChange={(e) => setManualForm((p) => ({ ...p, guardianRelationship: e.target.value }))} disabled={manualSubmitting} placeholder="e.g., Uncle, Grandmother" className={inputCls('guardianRelationship')} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Guardian's Phone</label>
                      <input type="tel" value={manualForm.guardianPhone} onChange={(e) => setManualForm((p) => ({ ...p, guardianPhone: e.target.value }))} disabled={manualSubmitting} placeholder="e.g., 08012345678" className={inputCls('guardianPhone')} />
                    </div>
                  </div>
                </div>

                {/* Bio-data & health */}
                <div className="sm:col-span-2">
                  <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wider mb-3">Bio-Data & Health</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Date of Birth</label>
                      <input type="date" value={manualForm.dateOfBirth} onChange={(e) => setManualForm((p) => ({ ...p, dateOfBirth: e.target.value }))} disabled={manualSubmitting} className={inputCls('dateOfBirth')} />
                    </div>
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">State of Origin</label>
                      <input type="text" value={manualForm.stateOfOrigin} onChange={(e) => setManualForm((p) => ({ ...p, stateOfOrigin: e.target.value }))} disabled={manualSubmitting} className={inputCls('stateOfOrigin')} />
                    </div>
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">LGA</label>
                      <input type="text" value={manualForm.lga} onChange={(e) => setManualForm((p) => ({ ...p, lga: e.target.value }))} disabled={manualSubmitting} className={inputCls('lga')} />
                    </div>
                    <div />
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Blood Group</label>
                      <div className="relative">
                        <select value={manualForm.bloodGroup} onChange={(e) => setManualForm((p) => ({ ...p, bloodGroup: e.target.value }))} disabled={manualSubmitting} className={`${inputCls('bloodGroup')} appearance-none pr-12 cursor-pointer ${manualForm.bloodGroup === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]'}`}>
                          <option value="">Not specified</option>
                          {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((bg) => <option key={bg} value={bg}>{bg}</option>)}
                        </select>
                        <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Genotype</label>
                      <div className="relative">
                        <select value={manualForm.genotype} onChange={(e) => setManualForm((p) => ({ ...p, genotype: e.target.value }))} disabled={manualSubmitting} className={`${inputCls('genotype')} appearance-none pr-12 cursor-pointer ${manualForm.genotype === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]'}`}>
                          <option value="">Not specified</option>
                          {['AA','AS','SS','AC','SC','CC'].map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                        <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* School history */}
                <div className="sm:col-span-2">
                  <p className="text-[#3D5347] text-sm font-bold uppercase tracking-wider mb-3">School History</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">
                        Date Joined
                        <span className="text-[#6B8479] font-normal text-sm ml-1">(actual admission date)</span>
                      </label>
                      <input type="date" value={manualForm.dateJoined} onChange={(e) => setManualForm((p) => ({ ...p, dateJoined: e.target.value }))} disabled={manualSubmitting} className={inputCls('dateJoined')} />
                    </div>
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-1.5">Previous School</label>
                      <input type="text" value={manualForm.previousSchool} onChange={(e) => setManualForm((p) => ({ ...p, previousSchool: e.target.value }))} disabled={manualSubmitting} className={inputCls('previousSchool')} />
                    </div>
                  </div>
                </div>

                {/* Teacher path: locked classroom banner, no picker */}
                {role === 'teacher' && (
                  <div className="sm:col-span-2">
                    <label className="block text-[#3D5347] text-base font-semibold mb-2">
                      Classroom
                    </label>
                    {myClassroomLoading ? (
                      <div className="flex items-center gap-2 text-[#6B8479] text-sm px-4 py-3.5 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl">
                        <Loader2 size={15} className="animate-spin" /> Checking your class teacher assignment…
                      </div>
                    ) : myClassroom !== null ? (
                      <div className="flex items-center gap-2 px-4 py-3.5 bg-[#EFF6FF] border border-[#BAE6FD] rounded-xl">
                        <p className="text-[#0369A1] text-base font-semibold">
                          {myClassroom.class_name}{myClassroom.arm_name} · {myClassroom.department_name}
                        </p>
                        <span className="ml-auto text-[#0369A1] text-sm">Your homeroom</span>
                      </div>
                    ) : null}
                  </div>
                )}

                {/* Admin/Super Admin path: full Class → Department → Arm cascade */}
                {role !== 'teacher' && (
                  <>
                    {/* Class */}
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-2">
                        Class Level
                      </label>
                      <div className="relative">
                        <select
                          value     = {manualForm.classId}
                          onChange  = {(e) => { setManualForm((p) => ({ ...p, classId: e.target.value })); setManualErrors((p) => ({ ...p, classId: '' })); }}
                          disabled  = {manualSubmitting}
                          className = {`${inputCls('classId')} appearance-none pr-12 cursor-pointer ${manualForm.classId === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]'}`}
                        >
                          <option value="" disabled>Select class…</option>
                          {classes.map((c) => (
                            <option key={c.id} value={String(c.id)}>{c.name}</option>
                          ))}
                        </select>
                        <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                      </div>
                      {manualErrors.classId && <p className="text-[#991B1B] text-sm mt-1.5">{manualErrors.classId}</p>}
                    </div>

                    {/* Department */}
                    <div>
                      <label className="block text-[#3D5347] text-base font-semibold mb-2">
                        Department Track
                      </label>
                      <div className="relative">
                        <select
                          value     = {curriculum.effectiveDeptId}
                          onChange  = {(e) => { curriculum.setDeptId(e.target.value); setManualErrors((p) => ({ ...p, deptId: '' })); }}
                          disabled  = {manualSubmitting || curriculum.isDepartmentLocked}
                          className = {[
                            'w-full appearance-none bg-white border-2 rounded-xl px-4 py-3.5 text-base',
                            'focus:outline-none transition-all duration-100 pr-12 cursor-pointer',
                            'disabled:cursor-not-allowed',
                            curriculum.isDepartmentLocked
                              ? 'border-[#FCD34D] bg-[#FFFBEB] opacity-80'
                              : manualErrors.deptId
                              ? 'border-[#FCA5A5] focus:border-[#991B1B]'
                              : 'border-[#D7F2E0] focus:border-[#4AE17A]',
                            curriculum.effectiveDeptId === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]',
                          ].join(' ')}
                        >
                          <option value="" disabled>
                            {curriculum.isDepartmentLocked ? 'General (auto-assigned)' : 'Select department…'}
                          </option>
                          {departments.map((d) => (
                            <option key={d.id} value={String(d.id)}>{d.name}</option>
                          ))}
                        </select>
                        <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                      </div>

                      {curriculum.lockReason !== null && (
                        <div className="flex items-start gap-2 mt-2 px-3 py-2.5 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl">
                          <AlertCircle size={14} className="text-[#92400E] flex-shrink-0 mt-0.5" />
                          <p className="text-[#92400E] text-sm leading-relaxed">
                            {curriculum.lockReason}
                          </p>
                        </div>
                      )}
                      {manualErrors.deptId && <p className="text-[#991B1B] text-sm mt-1.5">{manualErrors.deptId}</p>}
                    </div>

                    {/* Arm — now REQUIRED. If none exist yet for this class/dept,
                        the picker is replaced with a clear instruction instead of
                        silently letting the student be created without one. */}
                    {manualForm.classId && manualForm.deptId && (
                      <div className="sm:col-span-2">
                        <label className="block text-[#3D5347] text-base font-semibold mb-2">
                          Arm
                        </label>
                        {loadingArms ? (
                          <div className="flex items-center gap-2 text-[#6B8479] text-sm px-4 py-3.5 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl">
                            <Loader2 size={15} className="animate-spin" /> Loading arms…
                          </div>
                        ) : availableArms.length === 0 ? (
                          <div className="flex items-start gap-3 bg-[#FFFBEB] border border-[#FCD34D] rounded-xl px-4 py-3">
                            <AlertCircle size={15} className="text-[#92400E] flex-shrink-0 mt-0.5" />
                            <p className="text-[#92400E] text-sm leading-relaxed">
                              No arm exists yet for this class and department. Create one on the
                              Class Arms page before enrolling students here.
                            </p>
                          </div>
                        ) : (
                          <div className="relative">
                            <select
                              value     = {manualForm.armId}
                              onChange  = {(e) => { setManualForm((p) => ({ ...p, armId: e.target.value })); setManualErrors((p) => ({ ...p, armId: '' })); }}
                              disabled  = {manualSubmitting}
                              className = {`${inputCls('armId')} appearance-none pr-12 cursor-pointer ${manualForm.armId === '' ? 'text-[#6B8479]' : 'text-[#0B1F14]'}`}
                            >
                              <option value="" disabled>Select arm…</option>
                              {availableArms.map((a) => (
                                <option key={a.id} value={String(a.id)}>Arm {a.name}</option>
                              ))}
                            </select>
                            <ChevronDown size={15} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
                          </div>
                        )}
                        {manualErrors.armId && <p className="text-[#991B1B] text-sm mt-1.5">{manualErrors.armId}</p>}
                      </div>
                    )}
                  </>
                )}

                {/* Submit */}
                <div className="sm:col-span-2 flex justify-end pt-2">
                  <button
                    type      = "submit"
                    disabled  = {
                      manualSubmitting ||
                      (role === 'teacher' && (myClassroomLoading || myClassroom === null)) ||
                      (role !== 'teacher' && manualForm.classId !== '' && manualForm.deptId !== '' && availableArms.length === 0 && !loadingArms)
                    }
                    className = "flex items-center gap-2 px-6 py-3 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors disabled:opacity-50"
                  >
                    {manualSubmitting
                      ? <><Loader2 size={17} className="animate-spin" /> Registering…</>
                      : <><Plus size={17} /> Register Student</>
                    }
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
    </>
  );
}
