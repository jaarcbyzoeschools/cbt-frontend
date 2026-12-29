// One section of StudentEnrolmentPage.tsx (moved here; markup unchanged).

import React from 'react';
import { Upload, Download, X, Loader2, FileSpreadsheet } from 'lucide-react';
import type { EnrolmentPage } from './useEnrolmentPage';

export function BulkUploadTab({ p }: { readonly p: EnrolmentPage }): React.JSX.Element {
  const { activeMode, isDragOver, setIsDragOver, uploadFile, setUploadFile, isUploading, uploadSummary, setUploadSummary, fileInputRef, handleFileSelect, handleDrop, handleBulkUpload } = p;
  return (
    <>
        {/* ── TAB B: Bulk Upload ───────────────────────────── */}
        {activeMode === 'bulk' && (
          <div className="p-6 space-y-5">

            {/* Template row */}
            <div className="flex items-center justify-between gap-4 bg-[#F4FBF6] border border-[#D7F2E0] rounded-xl px-5 py-4">
              <div className="flex items-center gap-3">
                <FileSpreadsheet size={18} className="text-[#15803D] flex-shrink-0" />
                <div>
                  <p className="text-[#0B1F14] text-base font-semibold">
                    Download the student upload template
                  </p>
                  <p className="text-[#6B8479] text-sm mt-0.5">
                    Columns required: Full Name · Class · Department · Branch
                  </p>
                </div>
              </div>
              <a
                href      = "/templates/student_upload_template.xlsx"
                download
                className = "flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4AE17A] hover:bg-[#22B85C] text-[#0B1F14] text-sm font-bold transition-colors flex-shrink-0"
              >
                <Download size={15} />
                Template
              </a>
            </div>

            {/* Drop zone */}
            <div
              onDragOver = {(e) => { e.preventDefault(); setIsDragOver(true); }}
              onDragLeave= {() => setIsDragOver(false)}
              onDrop     = {handleDrop}
              onClick    = {() => fileInputRef.current?.click()}
              className  = {[
                'border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all',
                isDragOver
                  ? 'border-[#4AE17A] bg-[#E7FBEE]'
                  : uploadFile !== null
                  ? 'border-[#86EFAC] bg-[#E7FBEE]'
                  : 'border-[#D7F2E0] hover:border-[#22B85C] bg-white',
              ].join(' ')}
            >
              <input
                ref      = {fileInputRef}
                type     = "file"
                accept   = ".xlsx,.xls,.csv"
                className= "hidden"
                onChange = {(e) => {
                  const f = e.target.files?.[0];
                  if (f !== undefined) handleFileSelect(f);
                }}
              />
              <Upload
                size      = {32}
                className = {[
                  'mx-auto mb-3 transition-colors',
                  isDragOver      ? 'text-[#4AE17A]' :
                  uploadFile !== null ? 'text-[#15803D]' :
                  'text-[#6B8479]',
                ].join(' ')}
              />
              {uploadFile !== null ? (
                <div>
                  <p className="text-[#15803D] text-base font-bold">{uploadFile.name}</p>
                  <p className="text-[#6B8479] text-sm mt-1">
                    {(uploadFile.size / 1024).toFixed(1)} KB — Click to change file
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-[#3D5347] text-base font-semibold">
                    Drag & drop your Excel file here
                  </p>
                  <p className="text-[#6B8479] text-sm mt-1">
                    or click to browse · .xlsx · .xls · .csv
                  </p>
                </div>
              )}
            </div>

            {/* Upload button row */}
            {uploadFile !== null && (
              <div className="flex items-center justify-between gap-4">
                <button
                  type      = "button"
                  onClick   = {() => { setUploadFile(null); setUploadSummary(null); }}
                  className = "flex items-center gap-1.5 text-[#6B8479] text-sm font-semibold hover:text-[#3D5347] transition-colors"
                >
                  <X size={15} />
                  Remove file
                </button>
                <button
                  type      = "button"
                  onClick   = {() => void handleBulkUpload()}
                  disabled  = {isUploading}
                  className = "flex items-center gap-2 px-6 py-3 rounded-xl text-base font-bold text-[#0B1F14] bg-[#4AE17A] hover:bg-[#22B85C] transition-colors disabled:opacity-50"
                >
                  {isUploading
                    ? <><Loader2 size={16} className="animate-spin" /> Uploading…</>
                    : <><Upload size={16} /> Upload & Register</>
                  }
                </button>
              </div>
            )}

            {/* Upload summary */}
            {uploadSummary !== null && (
              <div className="space-y-4">
                {/* Summary bar */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#E7FBEE] border border-[#86EFAC] rounded-2xl px-5 py-4">
                    <p className="text-3xl font-bold text-[#15803D] tabular-nums">
                      {uploadSummary.inserted_count}
                    </p>
                    <p className="text-[#15803D]/70 text-sm font-medium mt-1">
                      Students registered
                    </p>
                  </div>
                  <div className={[
                    'border rounded-2xl px-5 py-4',
                    uploadSummary.error_count > 0
                      ? 'bg-[#FEF2F2] border-[#FCA5A5]'
                      : 'bg-[#F4FBF6] border-[#D7F2E0]',
                  ].join(' ')}>
                    <p className={`text-3xl font-bold tabular-nums ${uploadSummary.error_count > 0 ? 'text-[#991B1B]' : 'text-[#6B8479]'}`}>
                      {uploadSummary.error_count}
                    </p>
                    <p className={`text-sm font-medium mt-1 ${uploadSummary.error_count > 0 ? 'text-[#991B1B]/70' : 'text-[#6B8479]'}`}>
                      Rows with errors
                    </p>
                  </div>
                </div>

                {/* Error rows table */}
                {uploadSummary.row_errors.length > 0 && (
                  <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-[#D7F2E0] bg-[#FEF2F2]">
                      <p className="text-[#991B1B] text-base font-bold">
                        Rows that were skipped — fix and re-upload:
                      </p>
                    </div>
                    <div className="overflow-x-auto max-h-52 overflow-y-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-[#D7F2E0] bg-[#F4FBF6]">
                            <th className="text-left px-5 py-3 text-[#3D5347] font-semibold text-sm uppercase tracking-wider">Row</th>
                            <th className="text-left px-5 py-3 text-[#3D5347] font-semibold text-sm uppercase tracking-wider">Name</th>
                            <th className="text-left px-5 py-3 text-[#3D5347] font-semibold text-sm uppercase tracking-wider">Error</th>
                          </tr>
                        </thead>
                        <tbody>
                          {uploadSummary.row_errors.map((err, i) => (
                            <tr key={err.row} className={`border-b border-[#F4FBF6] ${i % 2 === 0 ? 'bg-white' : 'bg-[#F4FBF6]'}`}>
                              <td className="px-5 py-3 text-[#6B8479] text-sm">#{err.row}</td>
                              <td className="px-5 py-3 text-[#3D5347] text-sm font-medium">{err.full_name}</td>
                              <td className="px-5 py-3 text-[#991B1B] text-sm">{err.errors.join('; ')}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Inserted PINs */}
                {uploadSummary.inserted_students.length > 0 && (
                  <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-hidden">
                    <div className="px-5 py-3.5 border-b border-[#D7F2E0] bg-[#E7FBEE]">
                      <p className="text-[#15803D] text-base font-bold">
                        Registered students & their PINs:
                      </p>
                    </div>
                    <div className="overflow-x-auto max-h-52 overflow-y-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-[#D7F2E0] bg-[#F4FBF6]">
                            <th className="text-left px-5 py-3 text-[#3D5347] font-semibold text-sm uppercase tracking-wider">Name</th>
                            <th className="text-left px-5 py-3 text-[#3D5347] font-semibold text-sm uppercase tracking-wider">Exam PIN</th>
                          </tr>
                        </thead>
                        <tbody>
                          {uploadSummary.inserted_students.map((s, i) => (
                            <tr key={s.id} className={`border-b border-[#F4FBF6] ${i % 2 === 0 ? 'bg-white' : 'bg-[#F4FBF6]'}`}>
                              <td className="px-5 py-3 text-[#0B1F14] text-base font-semibold">{s.full_name}</td>
                              <td className="px-5 py-3 font-mono text-base font-bold text-[#15803D] tracking-widest">{s.login_pin}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
    </>
  );
}
