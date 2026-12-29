// State, data loading and actions of ScoreBoardPage.tsx (moved here; code unchanged).

import React, { useCallback, useEffect, useRef, useState } from "react";
import axiosInstance from "../../../api/axiosInstance";
import { useAuth } from "../../../context/useAuth";
import { useBranchContext } from "../../../../components/layout/branchContext";
import type { ClassLevel, Department, PaginationMeta } from "../../../types/exam";
import type { ScoreboardRowExtended, FilterState, ExamOption, MyVisibleClassesResponse, ExamListResponse, ClassListResponse, DeptListResponse, ResultsResponse } from './types';
import { PAGE_SIZE, CLASS_ORDER } from './options';

export function useScoreboardPage() {
  const activeBranch = useBranchContext();
  const { role } = useAuth();
  const isRestrictedTeacher = role === "teacher";

  const [classes, setClasses] = useState<ClassLevel[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [examOptions, setExamOptions] = useState<ExamOption[]>([]);
  const [results, setResults] = useState<ScoreboardRowExtended[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    classId: "",
    deptId: "",
    examId: "",
    search: "",
    evaluationType: "",
    session: "",
    term: "",
    page: 1,
  });

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [manualScoreTarget, setManualScoreTarget] = useState<{
    student: { id: number; name: string; pin: string };
    exam: {
      id: number;
      title: string;
      max_raw_mark: number | null;
      evaluation_type: string | null;
    };
    cbtScore: number;
  } | null>(null);

  const [pendingPins, setPendingPins] = useState<Set<number>>(
    new Set<number>(),
  );

  const buildParams = useCallback(
    (f: FilterState, branchId: number | null): URLSearchParams => {
      const qp = new URLSearchParams();
      if (f.classId) qp.set("class_id", f.classId);
      if (f.deptId) qp.set("department_id", f.deptId);
      if (f.examId) qp.set("exam_id", f.examId);
      if (f.search) qp.set("search", f.search);
      if (f.evaluationType) qp.set("evaluation_type", f.evaluationType);
      if (f.session) qp.set("academic_session", f.session);
      if (f.term) qp.set("term", f.term);
      if (branchId !== null) qp.set("branch_id", String(branchId));
      qp.set("page", String(f.page));
      qp.set("limit", String(PAGE_SIZE));
      return qp;
    },
    [],
  );

  const fetchResults = useCallback(
    async (f: FilterState): Promise<void> => {
      setIsLoading(true);
      setError(null);
      try {
        const params = buildParams(f, activeBranch?.id ?? null);
        const res = await axiosInstance.get<ResultsResponse>(
          `/api/teacher/results?${params.toString()}`,
        );
        if (res.data.success) {
          setResults(res.data.results);
          setPagination(res.data.pagination);
        }
      } catch {
        setError("Failed to load results. Please try again.");
      } finally {
        setIsLoading(false);
      }
    },
    [buildParams, activeBranch],
  );

  // ── FETCH LOOKUPS ─────────────────────────────────────────────
  // For a restricted teacher, Class/Department options come from
  // /api/teacher/my-visible-classes — the exact union of subject
  // assignments and homeroom already enforced server-side, instead
  // of the full unfiltered system-wide lists. Admin/Super Admin
  // keep the full lists, unchanged.

  useEffect((): void => {
    const load = async (): Promise<void> => {
      try {
        if (isRestrictedTeacher) {
          const [comboRes, examRes] = await Promise.all([
            axiosInstance.get<MyVisibleClassesResponse>(
              "/api/teacher/my-visible-classes",
            ),
            axiosInstance.get<ExamListResponse>("/api/teacher/analytics/exams"),
          ]);
          if (comboRes.data.success) {
            const uniqueClasses = new Map<number, ClassLevel>();
            const uniqueDepts = new Map<number, Department>();
            comboRes.data.combos.forEach((c) => {
              if (!uniqueClasses.has(c.class_id)) {
                uniqueClasses.set(c.class_id, {
                  id: c.class_id,
                  name: c.class_name as ClassLevel['name'],
                });
              }
              if (!uniqueDepts.has(c.department_id)) {
                uniqueDepts.set(c.department_id, {
                  id: c.department_id,
                  name: c.department_name as Department['name'], 
                });
              }
            });
            setClasses(
              [...uniqueClasses.values()].sort((a, b) =>
                a.name.localeCompare(b.name),
              ),
            );
            setDepartments(
              [...uniqueDepts.values()].sort((a, b) =>
                a.name.localeCompare(b.name),
              ),
            );
          }
          if (examRes.data.success) setExamOptions(examRes.data.exams);
        } else {
          const [clsRes, deptRes, examRes] = await Promise.all([
            axiosInstance.get<ClassListResponse>("/api/shared/classes"),
            axiosInstance.get<DeptListResponse>("/api/shared/departments"),
            axiosInstance.get<ExamListResponse>("/api/teacher/analytics/exams"),
          ]);
          if (clsRes.data.success) setClasses(clsRes.data.classes);
          if (deptRes.data.success) setDepartments(deptRes.data.departments);
          if (examRes.data.success) setExamOptions(examRes.data.exams);
        }
      } catch {
        /* non-fatal */
      }
    };
    void load();
  }, [isRestrictedTeacher]);

  // Load when the page opens and whenever a filter changes. (There
  // was also a separate "on open" effect, so results loaded twice.)
  // Typing in search is left out on purpose: it has its own delay.
  useEffect((): void => {
    void fetchResults(filters);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    filters.classId,
    filters.deptId,
    filters.examId,
    filters.evaluationType,
    filters.session,
    filters.term,
    filters.page,
    activeBranch,
  ]);

  const setFilter = <K extends keyof FilterState>(
    key: K,
    value: FilterState[K],
  ): void => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setFilters((prev) => ({ ...prev, search: value, page: 1 }));
    if (searchTimer.current !== null) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout((): void => {
      void fetchResults({ ...filters, search: value.trim(), page: 1 });
    }, 350);
  };

  const activeFilterCount = [
    filters.classId,
    filters.deptId,
    filters.examId,
    filters.search,
    filters.evaluationType,
    filters.session,
    filters.term,
  ].filter((v) => v !== "").length;

  const hasActiveFilters = activeFilterCount > 0;

  const clearAllFilters = (): void => {
    const cleared: FilterState = {
      classId: "",
      deptId: "",
      examId: "",
      search: "",
      evaluationType: "",
      session: "",
      term: "",
      page: 1,
    };
    setFilters(cleared);
    void fetchResults(cleared);
  };

  const examsByClass = examOptions.reduce<Record<string, ExamOption[]>>(
    (acc, exam) => {
      const key = exam.class_name;
      if (!acc[key]) acc[key] = [];
      acc[key].push(exam);
      return acc;
    },
    {},
  );
  const sortedExamClasses = CLASS_ORDER.filter(
    (c) => examsByClass[c] !== undefined,
  );

  const handleExport = async (): Promise<void> => {
    setIsExporting(true);
    setExportError(null);
    const exportParams = buildParams(
      { ...filters, page: 1 },
      activeBranch?.id ?? null,
    );
    exportParams.delete("page");
    exportParams.delete("limit");
    try {
      const response = await axiosInstance.get(
        `/api/teacher/results/export?${exportParams.toString()}`,
        { responseType: "blob" },
      );
      const disposition =
        (response.headers["content-disposition"] as string | undefined) ?? "";
      const filenameMatch = disposition.match(/filename="?([^";\n]+)"?/);
      const filename =
        filenameMatch?.[1] ??
        `CBT_Marks_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
      const blob = new Blob([response.data as BlobPart], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      setExportError(
        "Export failed. Ensure results match your current filters and try again.",
      );
    } finally {
      setIsExporting(false);
    }
  };


  return {
    classes,
    setClasses,
    departments,
    setDepartments,
    examOptions,
    setExamOptions,
    results,
    setResults,
    pagination,
    setPagination,
    isLoading,
    setIsLoading,
    error,
    setError,
    isExporting,
    setIsExporting,
    exportError,
    setExportError,
    filters,
    setFilters,
    manualScoreTarget,
    setManualScoreTarget,
    pendingPins,
    setPendingPins,
    role,
    activeBranch,
    isRestrictedTeacher,
    searchTimer,
    buildParams,
    fetchResults,
    setFilter,
    handleSearchChange,
    activeFilterCount,
    hasActiveFilters,
    clearAllFilters,
    examsByClass,
    sortedExamClasses,
    handleExport,
  };
}

export type ScoreboardPage = ReturnType<typeof useScoreboardPage>;
