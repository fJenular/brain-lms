"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Download,
  Send,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { getTaskById } from "@/data/tugas";

export default function SubjectTaskDetailPage() {
  const params = useParams();
  const router = useRouter();
  const taskId = params?.id as string;
  const task = getTaskById(taskId);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(task?.status === "submitted" || task?.status === "graded");

  if (!task) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold mb-8"
          >
            <ArrowLeft size={20} />
            Kembali
          </button>
          <div className="bg-white rounded-2xl p-12 text-center shadow-md">
            <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600 text-lg font-semibold">Tugas tidak ditemukan</p>
          </div>
        </div>
      </main>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDaysUntilDue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diff = due.getTime() - today.getTime();
    const days = Math.ceil(diff / (1000 * 3600 * 24));
    return days;
  };

  const daysLeft = getDaysUntilDue(task.dueDate);
  const isOverdue = daysLeft < 0;

  const handleSubmit = async () => {
    setSubmitting(true);
    // Simulate submission
    setTimeout(() => {
      setSubmitted(true);
      setSubmitting(false);
    }, 1500);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Back Button */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors"
          >
            <ArrowLeft size={20} />
            Kembali ke Daftar Tugas
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Task Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-8 shadow-md mb-8"
        >
          <div className="mb-6">
            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold ${
              task.status === "pending"
                ? "bg-yellow-100 text-yellow-800"
                : task.status === "submitted"
                  ? "bg-blue-100 text-blue-800"
                  : "bg-green-100 text-green-800"
            }`}>
              {task.status === "pending"
                ? "Belum Dikumpulkan"
                : task.status === "submitted"
                  ? "Sudah Dikumpulkan"
                  : "Sudah Dinilai"}
            </span>
          </div>

          <h1 className="text-4xl font-bold text-gray-900 mb-4">{task.title}</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 pb-8 border-b">
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase mb-2">Mapel</p>
              <p className="text-lg font-semibold text-gray-900">{task.subject}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase mb-2">Guru</p>
              <p className="text-lg font-semibold text-gray-900">{task.teacher}</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-500 uppercase mb-2">Batas Waktu</p>
              <p className="text-lg font-semibold text-gray-900">{formatDate(task.dueDate)}</p>
              <p className={`text-sm font-semibold mt-1 ${
                isOverdue ? "text-red-600" : daysLeft <= 3 ? "text-orange-600" : "text-green-600"
              }`}>
                {isOverdue ? `${Math.abs(daysLeft)} hari terlambat` : `${daysLeft} hari lagi`}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-3">Deskripsi Tugas</h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{task.description}</p>
          </div>
        </motion.div>

        {/* Attachments */}
        {task.attachments && task.attachments.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-8 shadow-md mb-8"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-600" />
              File Tugas
            </h2>
            <div className="space-y-2">
              {task.attachments.map((attachment, idx) => (
                <a
                  key={idx}
                  href={attachment.url}
                  download
                  className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                >
                  <Download className="w-5 h-5 text-blue-600" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{attachment.name}</p>
                    <p className="text-sm text-gray-600">{attachment.type.toUpperCase()}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </a>
              ))}
            </div>
          </motion.div>
        )}

        {/* Grade & Feedback (if graded) */}
        {task.status === "graded" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-8 shadow-md mb-8"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-green-600" />
              Hasil Penilaian
            </h2>

            {/* Grade */}
            <div className="mb-8">
              <div className="flex items-baseline gap-3 mb-4">
                <p className="text-5xl font-bold text-green-600">{task.grade}</p>
                <p className="text-2xl text-gray-600">/100</p>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${
                    task.grade! >= 80
                      ? "bg-green-600"
                      : task.grade! >= 70
                        ? "bg-yellow-600"
                        : "bg-red-600"
                  }`}
                  style={{ width: `${task.grade}%` }}
                />
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {task.grade! >= 80
                  ? "Sangat Baik"
                  : task.grade! >= 70
                    ? "Baik"
                    : task.grade! >= 60
                      ? "Cukup"
                      : "Kurang"}
              </p>
            </div>

            {/* Feedback */}
            {task.feedback && (
              <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-600">
                <p className="text-sm font-semibold text-blue-900 uppercase mb-2">Feedback dari Guru</p>
                <p className="text-gray-900 leading-relaxed">{task.feedback}</p>
              </div>
            )}

            {/* Submitted Date */}
            {task.submittedDate && (
              <div className="mt-6 pt-6 border-t">
                <p className="text-sm text-gray-600">
                  Dikumpulkan pada: <span className="font-semibold">{formatDate(task.submittedDate)}</span>
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* Submit Button (if not submitted) */}
        {task.status === "pending" && !submitted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-8 shadow-md"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4">Kumpulkan Tugas</h2>
            <p className="text-gray-600 mb-6">
              Klik tombol di bawah untuk mengumpulkan tugas Anda ke guru.
            </p>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className={`w-full px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
                submitting
                  ? "bg-gray-400 text-white cursor-not-allowed"
                  : isOverdue
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              {submitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Mengumpulkan...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  {isOverdue ? "Kumpulkan (Terlambat)" : "Kumpulkan Tugas"}
                </>
              )}
            </button>
            {isOverdue && (
              <p className="text-red-600 text-sm font-semibold mt-3">
                ⚠️ Tugas ini sudah melewati batas waktu pengumpulan. Pengumpulan terlambat mungkin akan mengurangi nilai.
              </p>
            )}
          </motion.div>
        )}

        {/* Success Message */}
        {submitted && task.status === "pending" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-green-50 border-2 border-green-600 rounded-2xl p-8 text-center"
          >
            <CheckCircle2 className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-green-900 mb-2">Tugas Berhasil Dikumpulkan!</h3>
            <p className="text-green-700 mb-6">
              Guru akan meninjau tugas Anda dan memberikan feedback dalam waktu dekat.
            </p>
            <button
              onClick={() => router.push("/tugas")}
              className="px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Kembali ke Daftar Tugas
            </button>
          </motion.div>
        )}
      </div>
    </main>
  );
}
