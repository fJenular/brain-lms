"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  Award,
  BookOpen,
  Zap,
  Target,
  Star,
  TrendingUp,
  Calendar,
  Filter,
  Share2,
} from "lucide-react";
import { achievements, skills, getAchievementStats } from "@/data/prestasi";

type FilterCategory = "all" | "academic" | "competition" | "skill" | "certificate" | "award";

export default function PrestasPage() {
  const [filterCategory, setFilterCategory] = useState<FilterCategory>("all");
  const stats = getAchievementStats();

  const filteredAchievements =
    filterCategory === "all"
      ? achievements
      : achievements.filter((a) => a.category === filterCategory);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "academic":
        return <BookOpen className="w-5 h-5" />;
      case "competition":
        return <Trophy className="w-5 h-5" />;
      case "skill":
        return <Zap className="w-5 h-5" />;
      case "certificate":
        return <Award className="w-5 h-5" />;
      case "award":
        return <Star className="w-5 h-5" />;
      default:
        return <Target className="w-5 h-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "academic":
        return "bg-blue-100 text-blue-800";
      case "competition":
        return "bg-red-100 text-red-800";
      case "skill":
        return "bg-yellow-100 text-yellow-800";
      case "certificate":
        return "bg-purple-100 text-purple-800";
      case "award":
        return "bg-pink-100 text-pink-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "beginner":
        return "bg-green-100 text-green-700";
      case "intermediate":
        return "bg-blue-100 text-blue-700";
      case "advanced":
        return "bg-purple-100 text-purple-700";
      case "expert":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case "beginner":
        return "Pemula";
      case "intermediate":
        return "Menengah";
      case "advanced":
        return "Lanjut";
      case "expert":
        return "Ahli";
      default:
        return level;
    }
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
    <main className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-12 px-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto"
        >
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-8 h-8" />
            <span className="text-purple-100 font-semibold">Dashboard Prestasi</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">Pencapaian Saya</h1>
          <p className="text-purple-100 max-w-2xl">
            Lihat semua prestasi, sertifikat, dan keahlian yang telah Anda raih. Terus tingkatkan
            kemampuan Anda!
          </p>
        </motion.div>
      </section>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Cards */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12"
        >
          {/* Total Achievements */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-blue-600"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Total Prestasi</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </motion.div>

          {/* Total Points */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-yellow-600"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Total Poin</p>
                <p className="text-3xl font-bold text-gray-900">{stats.totalPoints}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Star className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </motion.div>

          {/* Certificates */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-purple-600"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Sertifikat</p>
                <p className="text-3xl font-bold text-gray-900">{stats.certificate}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </motion.div>

          {/* Competitions */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-red-600"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Kompetisi</p>
                <p className="text-3xl font-bold text-gray-900">{stats.competition}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </motion.div>

          {/* Skills */}
          <motion.div
            variants={item}
            className="bg-white rounded-2xl p-6 shadow-md border-l-4 border-green-600"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-1">Keahlian</p>
                <p className="text-3xl font-bold text-gray-900">{skills.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Skills Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl p-8 shadow-md mb-12"
        >
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Zap className="w-6 h-6 text-yellow-600" />
            Keahlian & Kompetensi
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {skills.map((skill) => (
              <motion.div
                key={skill.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 border border-gray-200 rounded-xl hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900">{skill.name}</h3>
                    <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mt-2 ${getLevelColor(skill.level)}`}>
                      {getLevelLabel(skill.level)}
                    </span>
                  </div>
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>

                {/* Proficiency Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-xs text-gray-600 font-semibold">Tingkat Penguasaan</p>
                    <p className="text-xs font-bold text-gray-900">{skill.proficiency}%</p>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${
                        skill.proficiency >= 80
                          ? "bg-green-600"
                          : skill.proficiency >= 60
                            ? "bg-yellow-600"
                            : "bg-blue-600"
                      }`}
                      style={{ width: `${skill.proficiency}%` }}
                    />
                  </div>
                </div>

                {/* Endorsements */}
                <p className="text-xs text-gray-600">
                  👥 <span className="font-semibold">{skill.endorsements}</span> endorsement
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Filter & Achievements Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {/* Filter */}
          <div className="bg-white rounded-2xl p-6 shadow-md mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-purple-600" />
              <h3 className="text-lg font-bold text-gray-900">Filter Prestasi</h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {(["all", "academic", "competition", "skill", "certificate", "award"] as FilterCategory[]).map(
                (category) => (
                  <button
                    key={category}
                    onClick={() => setFilterCategory(category)}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                      filterCategory === category
                        ? "bg-purple-600 text-white shadow-md"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {category === "all"
                      ? "Semua"
                      : category === "academic"
                        ? "Akademik"
                        : category === "competition"
                          ? "Kompetisi"
                          : category === "skill"
                            ? "Keahlian"
                            : category === "certificate"
                              ? "Sertifikat"
                              : "Penghargaan"}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Achievements List */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="space-y-4"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Trophy className="w-6 h-6 text-purple-600" />
              Prestasi ({filteredAchievements.length})
            </h2>

            {filteredAchievements.length === 0 ? (
              <motion.div
                variants={item}
                className="bg-white rounded-2xl p-12 text-center shadow-md"
              >
                <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg font-semibold">Tidak ada prestasi</p>
              </motion.div>
            ) : (
              filteredAchievements.map((achievement) => (
                <motion.div
                  key={achievement.id}
                  variants={item}
                  className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex gap-6">
                    {/* Badge/Icon */}
                    <div
                      className={`w-20 h-20 rounded-xl flex items-center justify-center text-4xl flex-shrink-0 ${
                        achievement.badge?.color || "bg-gray-100"
                      }`}
                    >
                      {achievement.badge?.icon || "🏆"}
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-1">
                            {achievement.title}
                          </h3>
                          <p className="text-gray-600">{achievement.description}</p>
                        </div>
                        {achievement.isRecent && (
                          <span className="inline-block px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                            Baru
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4 mt-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${getCategoryColor(achievement.category)}`}
                          >
                            {getCategoryIcon(achievement.category)}
                            {achievement.category.charAt(0).toUpperCase() +
                              achievement.category.slice(1)}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-600">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm font-semibold">
                            {formatDate(achievement.date)}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 text-yellow-600 font-bold">
                          <Star className="w-4 h-4" />
                          <span className="text-sm">{achievement.points} poin</span>
                        </div>

                        <button className="ml-auto p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          <Share2 className="w-4 h-4 text-gray-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
