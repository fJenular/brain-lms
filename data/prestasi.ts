// Achievements/Prestasi data for students
export type Achievement = {
  id: string;
  title: string;
  description: string;
  category: "academic" | "competition" | "skill" | "certificate" | "award";
  date: string;
  icon?: string;
  points: number;
  badge?: {
    color: string;
    icon: string;
  };
  isRecent?: boolean;
};

export type Skill = {
  id: string;
  name: string;
  level: "beginner" | "intermediate" | "advanced" | "expert";
  proficiency: number; // 0-100
  endorsements: number;
};

export const achievements: Achievement[] = [
  {
    id: "ach-001",
    title: "Perfect Attendance",
    description: "Hadir 100% tanpa absen selama 1 bulan",
    category: "academic",
    date: "2025-01-10",
    points: 50,
    isRecent: true,
    badge: {
      color: "bg-blue-100",
      icon: "🎯",
    },
  },
  {
    id: "ach-002",
    title: "Web Development Master",
    description: "Menyelesaikan sertifikasi PWPB dengan nilai 95+",
    category: "certificate",
    date: "2025-01-08",
    points: 100,
    isRecent: true,
    badge: {
      color: "bg-purple-100",
      icon: "🏆",
    },
  },
  {
    id: "ach-003",
    title: "First Honor Student",
    description: "Mendapatkan nilai tertinggi di kelasnya",
    category: "award",
    date: "2025-01-05",
    points: 150,
    isRecent: true,
    badge: {
      color: "bg-yellow-100",
      icon: "⭐",
    },
  },
  {
    id: "ach-004",
    title: "Programming Competition Winner",
    description: "Juara 1 Kompetisi Coding Tingkat Sekolah",
    category: "competition",
    date: "2024-12-28",
    points: 200,
    badge: {
      color: "bg-red-100",
      icon: "🥇",
    },
  },
  {
    id: "ach-005",
    title: "Database Design Specialist",
    description: "Menguasai teknologi database relational dan NoSQL",
    category: "skill",
    date: "2024-12-20",
    points: 80,
    badge: {
      color: "bg-green-100",
      icon: "💾",
    },
  },
  {
    id: "ach-006",
    title: "JavaScript Expert",
    description: "Menyelesaikan kursus JavaScript Advanced",
    category: "certificate",
    date: "2024-12-15",
    points: 100,
    badge: {
      color: "bg-yellow-100",
      icon: "📜",
    },
  },
  {
    id: "ach-007",
    title: "Math Olympiad Participant",
    description: "Peserta Olimpiade Matematika Tingkat Kota",
    category: "competition",
    date: "2024-12-10",
    points: 75,
    badge: {
      color: "bg-indigo-100",
      icon: "🧮",
    },
  },
  {
    id: "ach-008",
    title: "Class Representative",
    description: "Dipilih sebagai perwakilan kelas",
    category: "award",
    date: "2024-12-01",
    points: 60,
    badge: {
      color: "bg-pink-100",
      icon: "👥",
    },
  },
  {
    id: "ach-009",
    title: "Responsive Web Design Master",
    description: "Menguasai teknik desain web yang responsif",
    category: "skill",
    date: "2024-11-25",
    points: 70,
    badge: {
      color: "bg-cyan-100",
      icon: "📱",
    },
  },
  {
    id: "ach-010",
    title: "CSS Framework Expert",
    description: "Ahli dalam menggunakan Tailwind CSS dan Bootstrap",
    category: "skill",
    date: "2024-11-20",
    points: 65,
    badge: {
      color: "bg-blue-100",
      icon: "🎨",
    },
  },
];

export const skills: Skill[] = [
  {
    id: "skill-001",
    name: "JavaScript",
    level: "expert",
    proficiency: 95,
    endorsements: 15,
  },
  {
    id: "skill-002",
    name: "React",
    level: "advanced",
    proficiency: 88,
    endorsements: 12,
  },
  {
    id: "skill-003",
    name: "TypeScript",
    level: "advanced",
    proficiency: 82,
    endorsements: 8,
  },
  {
    id: "skill-004",
    name: "Database Design",
    level: "advanced",
    proficiency: 85,
    endorsements: 10,
  },
  {
    id: "skill-005",
    name: "HTML & CSS",
    level: "expert",
    proficiency: 92,
    endorsements: 14,
  },
  {
    id: "skill-006",
    name: "UI/UX Design",
    level: "intermediate",
    proficiency: 72,
    endorsements: 6,
  },
  {
    id: "skill-007",
    name: "Python",
    level: "intermediate",
    proficiency: 68,
    endorsements: 5,
  },
  {
    id: "skill-008",
    name: "Git & Version Control",
    level: "advanced",
    proficiency: 84,
    endorsements: 9,
  },
];

export function getAchievementsByCategory(category: string): Achievement[] {
  return achievements.filter((a) => a.category === category);
}

export function getTotalPoints(): number {
  return achievements.reduce((sum, a) => sum + a.points, 0);
}

export function getRecentAchievements(count: number = 5): Achievement[] {
  return achievements
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, count);
}

export function getAchievementStats() {
  return {
    total: achievements.length,
    totalPoints: getTotalPoints(),
    academic: achievements.filter((a) => a.category === "academic").length,
    competition: achievements.filter((a) => a.category === "competition").length,
    skill: achievements.filter((a) => a.category === "skill").length,
    certificate: achievements.filter((a) => a.category === "certificate").length,
    award: achievements.filter((a) => a.category === "award").length,
  };
}
