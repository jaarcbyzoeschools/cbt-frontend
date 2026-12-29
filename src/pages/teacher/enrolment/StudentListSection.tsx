// One section of StudentEnrolmentPage.tsx (moved here; markup unchanged).

import React from 'react';
import { GraduationCap, Loader2, Search, ChevronDown, UserX, BarChart3 } from 'lucide-react';
import axiosInstance from '../../../api/axiosInstance';
import { StatusBadge } from './StatusBadge';
import type { EnrolmentPage } from './useEnrolmentPage';

export function StudentListSection({ p }: { readonly p: EnrolmentPage }): React.JSX.Element {
  const { classes, departments, students, setSelectedStudent, isLoadingStudents, filterClassId, setFilterClassId, filterDeptId, setFilterDeptId, filterActive, setFilterActive, searchQuery, actionLoading, setResultModalStudentId, role, handleSearchChange, handleToggleStatus } = p;
  return (
    <>
      {/* ── Student list — Admin/Super Admin only ─────────────
           A subject or class teacher never sees the unscoped full
           roster; they use "My Subjects" / "My Class" above instead. */}
      {role !== 'teacher' && (
      <div className="bg-white border border-[#D7F2E0] rounded-2xl overflow-hidden">

        {/* List header + filters */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#D7F2E0] bg-[#F4FBF6] flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <GraduationCap size={18} className="text-[#3D5347]" />
            <h2 className="text-[#0B1F14] text-base font-bold">Enrolled Students</h2>
            {!isLoadingStudents && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#E7FBEE] border border-[#86EFAC] text-[#15803D] text-sm font-semibold">
                {students.length}
              </span>
            )}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
              <input
                type        = "text"
                value       = {searchQuery}
                onChange    = {handleSearchChange}
                placeholder = "Search name…"
                className   = "bg-white border border-[#D7F2E0] rounded-xl pl-9 pr-3.5 py-2 text-sm text-[#0B1F14] placeholder:text-[#6B8479] focus:outline-none focus:border-[#4AE17A] transition-all w-40"
              />
            </div>

            {/* Class filter */}
            <div className="relative">
              <select
                value     = {filterClassId}
                onChange  = {(e) => setFilterClassId(e.target.value)}
                className = "appearance-none bg-white border border-[#D7F2E0] rounded-xl pl-3 pr-8 py-2 text-sm text-[#3D5347] font-medium focus:outline-none focus:border-[#4AE17A] cursor-pointer transition-all"
              >
                <option value="">All Classes</option>
                {classes.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
            </div>

            {/* Dept filter */}
            <div className="relative">
              <select
                value     = {filterDeptId}
                onChange  = {(e) => setFilterDeptId(e.target.value)}
                className = "appearance-none bg-white border border-[#D7F2E0] rounded-xl pl-3 pr-8 py-2 text-sm text-[#3D5347] font-medium focus:outline-none focus:border-[#4AE17A] cursor-pointer transition-all"
              >
                <option value="">All Depts</option>
                {departments.map((d) => <option key={d.id} value={String(d.id)}>{d.name}</option>)}
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
            </div>

            {/* Status filter */}
            <div className="relative">
              <select
                value     = {filterActive}
                onChange  = {(e) => setFilterActive(e.target.value)}
                className = "appearance-none bg-white border border-[#D7F2E0] rounded-xl pl-3 pr-8 py-2 text-sm text-[#3D5347] font-medium focus:outline-none focus:border-[#4AE17A] cursor-pointer transition-all"
              >
                <option value="">All Status</option>
                <option value="true">Active</option>
                <option value="false">Suspended</option>
              </select>
              <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B8479] pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Skeleton */}
        {isLoadingStudents && (
          <div className="divide-y divide-[#F4FBF6]">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="px-6 py-4 flex items-center gap-4 animate-pulse">
                <div className="w-10 h-10 rounded-full bg-[#F4FBF6] flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-[#F4FBF6] rounded w-1/3" />
                  <div className="h-3 bg-[#F4FBF6] rounded w-1/4" />
                </div>
                <div className="h-7 w-20 rounded-full bg-[#F4FBF6]" />
                <div className="h-8 w-8 rounded-lg bg-[#F4FBF6]" />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoadingStudents && students.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center px-6">
            <div className="w-16 h-16 rounded-2xl bg-[#F4FBF6] border border-[#D7F2E0] flex items-center justify-center mb-5">
              <GraduationCap size={28} className="text-[#6B8479]" />
            </div>
            <p className="text-[#0B1F14] text-base font-bold">No students found</p>
            <p className="text-[#6B8479] text-sm mt-1.5">
              {searchQuery || filterClassId || filterDeptId || filterActive
                ? 'No students match the current filters.'
                : 'Register your first student using the form above.'}
            </p>
          </div>
        )}

        {/* Data table */}
        {!isLoadingStudents && students.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#D7F2E0]">
                  {['Student', 'PIN', 'Class', 'Department', 'Arm', 'Status', 'Results', 'Action'].map((h) => (
                    <th
                      key       = {h}
                      className = "text-left px-6 py-3.5 text-[#3D5347] font-semibold text-sm uppercase tracking-wider whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((student, i) => {
                  const isEven = i % 2 === 0;
                  return (
                    <tr
                      key       = {student.id}
                      className = {`border-b border-[#F4FBF6] hover:bg-[#E7FBEE] transition-colors ${isEven ? 'bg-white' : 'bg-[#F4FBF6]'}`}
                    >
                      <td className="px-6 py-4">
                        <button
                          type      = "button"
                          onClick   = {() => setSelectedStudent(student)}
                          className = "flex items-center gap-3 text-left group"
                        >
                          <div className="w-10 h-10 rounded-full bg-[#E7FBEE] border border-[#86EFAC] flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {student.photo_path ? (
                              <img
                                src       = {`${axiosInstance.defaults.baseURL ?? ''}${student.photo_path}`}
                                alt       = {student.full_name}
                                className = "w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-[#15803D] text-base font-bold">
                                {student.full_name.charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <p className="text-[#0B1F14] text-base font-semibold whitespace-nowrap group-hover:text-[#15803D] group-hover:underline transition-colors">
                            {student.full_name}
                          </p>
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-base font-bold text-[#15803D] tracking-widest">
                          {student.login_pin}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#3D5347] text-sm">{student.class_name}{student.arm_name ?? ''}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#3D5347] text-sm">{student.department_name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-[#3D5347] text-sm">{student.arm_name ?? '—'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge active={student.is_active} />
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type      = "button"
                          onClick   = {() => setResultModalStudentId(student.id)}
                          className = "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-[#15803D] bg-[#E7FBEE] border border-[#86EFAC] hover:bg-[#D1F5DE] transition-colors"
                        >
                          <BarChart3 size={13} />
                          View
                        </button>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          type      = "button"
                          onClick   = {() => void handleToggleStatus(student.id, student.is_active)}
                          disabled  = {actionLoading === student.id}
                          title     = {student.is_active ? 'Suspend student' : 'Reactivate student'}
                          className = {[
                            'p-2 rounded-lg transition-colors',
                            actionLoading === student.id ? 'opacity-50 cursor-not-allowed' : '',
                            student.is_active
                              ? 'text-[#6B8479] hover:text-[#92400E] hover:bg-[#FFFBEB]'
                              : 'text-[#6B8479] hover:text-[#15803D] hover:bg-[#E7FBEE]',
                          ].join(' ')}
                        >
                          {actionLoading === student.id
                            ? <Loader2 size={16} className="animate-spin" />
                            : <UserX size={16} />
                          }
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}
    </>
  );
}
