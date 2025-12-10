// Tasks/Assignments data
export type Task = {
  id: string;
  title: string;
  subject: string;
  subjectSlug: string;
  teacher: string;
  description: string;
  dueDate: string;
  submittedDate?: string;
  status: "pending" | "submitted" | "graded";
  grade?: number;
  feedback?: string;
  attachments?: {
    name: string;
    url: string;
    type: string;
  }[];
};

export const tasks: Task[] = [
  {
    id: "task-001",
    title: "Membuat Website Portofolio dengan HTML & CSS",
    subject: "Pemrograman Web dan Platform Berbasis Web",
    subjectSlug: "pwpb",
    teacher: "Ahmad Dahlan",
    description:
      "Buatlah website portofolio pribadi menggunakan HTML5 dan CSS3. Website harus memiliki minimal 5 halaman dan responsif untuk perangkat mobile.",
    dueDate: "2025-01-15",
    submittedDate: "2025-01-14",
    status: "graded",
    grade: 95,
    feedback:
      "Bagus sekali! Design yang rapi, kode yang bersih, dan responsif sempurna. Pertahankan semangat ini!",
    attachments: [
      {
        name: "portfolio-website.zip",
        url: "/files/portfolio.zip",
        type: "zip",
      },
    ],
  },
  {
    id: "task-002",
    title: "Membuat JavaScript Interactive Form",
    subject: "Pemrograman Web dan Platform Berbasis Web",
    subjectSlug: "pwpb",
    teacher: "Ahmad Dahlan",
    description:
      "Buatlah form dengan validasi menggunakan JavaScript vanilla. Form harus mencakup validasi real-time dan error handling yang baik.",
    dueDate: "2025-01-20",
    submittedDate: "2025-01-19",
    status: "submitted",
    attachments: [
      {
        name: "form-validation.html",
        url: "/files/form.html",
        type: "html",
      },
    ],
  },
  {
    id: "task-003",
    title: "Analisis Keamanan Web Dasar",
    subject: "Pemrograman Web dan Platform Berbasis Web",
    subjectSlug: "pwpb",
    teacher: "Ahmad Dahlan",
    description:
      "Buatlah laporan singkat (1-2 halaman) tentang 5 kerentanan keamanan web yang paling umum dan cara mengatasinya.",
    dueDate: "2025-01-25",
    status: "pending",
  },
  {
    id: "task-004",
    title: "Database Design Project",
    subject: "Basis Data",
    subjectSlug: "database",
    teacher: "Siti Nurhaliza",
    description:
      "Desain database untuk sistem manajemen toko online dengan minimal 5 tabel. Sertakan ERD dan query contoh.",
    dueDate: "2025-01-18",
    submittedDate: "2025-01-18",
    status: "graded",
    grade: 88,
    feedback: "Desain sudah baik, tapi perhatikan normalisasi tabel lebih lanjut.",
    attachments: [
      {
        name: "database-erd.pdf",
        url: "/files/database-erd.pdf",
        type: "pdf",
      },
      {
        name: "queries.sql",
        url: "/files/queries.sql",
        type: "sql",
      },
    ],
  },
  {
    id: "task-005",
    title: "Program Pengelolaan Inventori",
    subject: "Pemrograman Berorientasi Objek",
    subjectSlug: "pbo",
    teacher: "Bambang Sutrisno",
    description:
      "Buatlah program pengelolaan inventori dengan konsep OOP (class, inheritance, polymorphism). Gunakan bahasa Java atau Python.",
    dueDate: "2025-02-01",
    status: "pending",
  },
  {
    id: "task-006",
    title: "UI/UX Design Mockup",
    subject: "Desain Interface",
    subjectSlug: "ui-ux",
    teacher: "Rina Wijaya",
    description:
      "Buatlah mockup desain UI untuk aplikasi mobile e-commerce. Sertakan minimal 5 screen dan design system.",
    dueDate: "2025-01-30",
    submittedDate: "2025-01-28",
    status: "graded",
    grade: 92,
    feedback: "Desain yang kreatif dan user-friendly. Warna dan typography cocok.",
    attachments: [
      {
        name: "mockup-figma-link.txt",
        url: "/files/figma-link.txt",
        type: "txt",
      },
    ],
  },
];

export function getTasksBySubject(subjectSlug: string): Task[] {
  return tasks.filter((task) => task.subjectSlug === subjectSlug);
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find((task) => task.id === id);
}

export function getTaskStats() {
  return {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    submitted: tasks.filter((t) => t.status === "submitted").length,
    graded: tasks.filter((t) => t.status === "graded").length,
    averageGrade:
      tasks
        .filter((t) => t.status === "graded" && t.grade)
        .reduce((sum, t) => sum + (t.grade || 0), 0) /
        tasks.filter((t) => t.status === "graded" && t.grade).length || 0,
  };
}
