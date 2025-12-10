"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ClipboardList,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Download,
  ArrowRight,
  Filter,
  TrendingUp,
} from "lucide-react";
import { tasks, getTaskStats } from "@/data/tugas";
import Link from "next/link";

type FilterStatus = "all" | "pending" | "submitted" | "graded";

export default function TugasPage() {
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const stats = getTaskStats();

  const filteredTasks =
    filterStatus === "all" ? tasks : tasks.filter((task) => task.status === filterStatus);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "submitted":
        return "bg-blue-100 text-blue-800";
      case "graded":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "submitted":
        return <FileText className="w-4 h-4" />;
      case "graded":
        return <CheckCircle2 className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = due.getTime() - today.getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    return days;
  };

  const getUrgencyColor = (daysLeft: number) => {
    if (daysLeft < 0) return "text-red-600";
    if (daysLeft <= 3) return "text-orange-600";
    if (daysLeft <= 7) return "text-yellow-600";
    return "text-green-600";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* HEADER */}
      <section className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-12 px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto"
        >
          <div className="flex items-center gap-3 mb-4">
            <ClipboardList className="w-8 h-8" />
            <span className="text-blue-100 font-semibold">Dashboard Tugas</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">Tugas & Pengumpulan</h1>
          <p className="text-blue-100 max-w-2xl">
            Kelola semua tugas dan pengumpulan dari guru-guru Anda di sini. Lihat progress dan
            nilai untuk setiap tugas.
          </p>
        </motion.div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* STATS CARDS */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          {/* Total Tasks */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-blue-600"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Total Tugas</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </motion.div>

          {/* Pending Tasks */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-yellow-600"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Belum Dikumpulkan</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </motion.div>

          {/* Submitted Tasks */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-blue-500"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Sudah Dikumpulkan</p>
                <p className="text-3xl font-bold text-gray-900">{stats.submitted}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </motion.div>

          {/* Graded Tasks */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-green-600"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Rata-rata Nilai</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.averageGrade.toFixed(1)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* FILTER & SORTING */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 shadow-md mb-8"
        >
          <div className="flex items-center gap-2 mb-4">
            <Filter className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-gray-900">Filter Tugas</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {(["all", "pending", "submitted", "graded"] as FilterStatus[]).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                  filterStatus === status
                    ? "bg-blue-600 text-white shadow-md"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {status === "all"
                  ? "Semua"
                  : status === "pending"
                    ? "Belum Dikumpulkan"
                    : status === "submitted"
                      ? "Sudah Dikumpulkan"
                      : "Sudah Dinilai"}
              </button>
            ))}
          </div>
        </motion.div>

        {/* TASKS LIST */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-4"
        >
          {filteredTasks.length === 0 ? (
            <motion.div
              variants={item}
              className="bg-white rounded-2xl p-12 text-center shadow-md"
            >
              <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg font-semibold">Tidak ada tugas</p>
            </motion.div>
          ) : (
            filteredTasks.map((task) => {
              const daysLeft = getDaysUntilDue(task.dueDate);
              const isOverdue = daysLeft < 0;

              return (
                <motion.div
                  key={task.id}
                  variants={item}
                  className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-all duration-300 border-l-4 border-blue-600"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    {/* Left: Task Info */}
                    <div className="lg:col-span-2">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          {getStatusIcon(task.status)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                            {task.title}
                          </h3>
                          <div className="space-y-2 text-sm">
                            <p className="text-gray-600">
                              <span className="font-semibold">Mapel:</span> {task.subject}
                            </p>
                            <p className="text-gray-600">
                              <span className="font-semibold">Guru:</span> {task.teacher}
                            </p>
                            <p className="text-gray-700 line-clamp-2">{task.description}</p>
                          </div>
                        </div>
                      </div>

                      {/* Attachments */}
                      {task.attachments && task.attachments.length > 0 && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-sm font-semibold text-gray-600 mb-2">File:</p>
                          <div className="flex flex-wrap gap-2">
                            {task.attachments.map((attachment, idx) => (
                              <a
                                key={idx}
                                href={attachment.url}
                                download
                                className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-semibold text-gray-700 transition-colors"
                              >
                                <Download className="w-4 h-4" />
                                {attachment.name}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Middle: Dates & Status */}
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                          Batas Waktu
                        </p>
                        <p className="text-sm font-semibold text-gray-900">
                          {formatDate(task.dueDate)}
                        </p>
                        <p
                          className={`text-xs font-semibold mt-1 ${getUrgencyColor(daysLeft)}`}
                        >
                          {isOverdue
                            ? `${Math.abs(daysLeft)} hari terlambat`
                            : `${daysLeft} hari lagi`}
                        </p>
                      </div>

                      {task.submittedDate && (
                        <div>
                          <p className="text-xs font-semibold text-gray-500 uppercase mb-1">
                            Dikumpulkan
                          </p>
                          <p className="text-sm font-semibold text-gray-900">
                            {formatDate(task.submittedDate)}
                          </p>
                        </div>
                      )}

                      <div>
                        <span
                          className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(task.status)}`}
                        >
                          {getStatusIcon(task.status)}
                          {task.status === "pending"
                            ? "Belum Dikumpulkan"
                            : task.status === "submitted"
                              ? "Sudah Dikumpulkan"
                              : "Sudah Dinilai"}
                        </span>
                      </div>
                    </div>

                    {/* Right: Grade & Feedback */}
                    <div className="space-y-3">
                      {task.status === "graded" && task.grade !== undefined ? (
                        <>
                          <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                              Nilai
                            </p>
                            <div className="flex items-baseline gap-2">
                              <p className="text-3xl font-bold text-green-600">{task.grade}</p>
                              <p className="text-gray-600">/100</p>
                            </div>
                            <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full transition-all ${
                                  task.grade >= 80
                                    ? "bg-green-600"
                                    : task.grade >= 70
                                      ? "bg-yellow-600"
                                      : "bg-red-600"
                                }`}
                                style={{ width: `${task.grade}%` }}
                              />
                            </div>
                          </div>

                          {task.feedback && (
                            <div className="bg-blue-50 rounded-lg p-3 border-l-2 border-blue-600">
                              <p className="text-xs font-semibold text-blue-900 uppercase mb-1">
                                Feedback
                              </p>
                              <p className="text-sm text-blue-900 line-clamp-3">
                                {task.feedback}
                              </p>
                            </div>
                          )}
                        </>
                      ) : (
                        <Link
                          href={`/tugas/${task.id}`}
                          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                        >
                          <ArrowRight className="w-4 h-4" />
                          Lihat Detail
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </motion.div>
      </div>
    </main>
  );
}
