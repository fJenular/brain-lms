"use client";
import React, { useEffect, useState, ChangeEvent } from 'react';

type UserSettings = {
  itemsPerPage: number;
  contactEmail: string;
  emailNotifications: boolean;
  defaultView: 'grid' | 'list';
  learningMode: 'self-paced' | 'instructor-led';
};

export default function UserSettingsForm() {
  const defaultSettings: UserSettings = {
    itemsPerPage: 10,
    contactEmail: '',
    emailNotifications: true,
    defaultView: 'grid',
    learningMode: 'self-paced',
  };

  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const raw = localStorage.getItem('userSettings');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (mounted) {
            const merged = { ...defaultSettings, ...parsed } as UserSettings;
            setSettings(merged);
            setLoading(false);
          }
          return;
        }

        // fallback to global defaults if available
        try {
          const res = await fetch('/api/admin/settings');
          if (res.ok) {
            const data = await res.json();
            if (mounted) {
              const next = {
                ...defaultSettings,
                itemsPerPage: data.itemsPerPage ?? defaultSettings.itemsPerPage,
                contactEmail: data.contactEmail ?? defaultSettings.contactEmail,
              } as UserSettings;
              setSettings(next);
              setLoading(false);
            }
            return;
          }
        } catch (_) {
          // ignore network errors — keep defaults
        }

        if (mounted) setLoading(false);
      } catch (err) {
        if (mounted) {
          setMsg('Gagal memuat pengaturan');
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const onSave = () => {
    setSaving(true);
    setMsg('');
    try {
      localStorage.setItem('userSettings', JSON.stringify(settings));
      setMsg('Pengaturan tersimpan (lokal)');
    } catch (err) {
      setMsg('Gagal menyimpan');
    }
    setSaving(false);
  };

  const onReset = () => {
    try {
      localStorage.removeItem('userSettings');
      setSettings(defaultSettings);
      setMsg('Dikembalikan ke pengaturan default');
    } catch (err) {
      setMsg('Gagal mereset');
    }
  };

  if (loading) return <div>Memuat pengaturan…</div>;

  return (
    <div>
      <div className="bg-white dark:bg-slate-800 p-6 rounded-md shadow-sm">
        <h2 className="text-lg font-medium">Preferensi Pembelajaran</h2>
        <p className="text-sm text-muted-foreground mt-1 mb-4">Atur bagaimana Anda ingin melihat dan menerima materi pembelajaran.</p>

        <div className="grid grid-cols-1 gap-4">
          <label className="block">
            <span className="text-sm font-medium">Item per halaman</span>
            <input
              type="number"
              min={1}
              className="mt-1 block w-36 rounded border px-3 py-2"
              value={settings.itemsPerPage}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSettings({ ...settings, itemsPerPage: Number(e.target.value) })}
            />
            <p className="text-xs text-muted-foreground mt-1">Jumlah item yang ditampilkan per daftar (mis. kelas atau materi).</p>
          </label>

          <label className="block">
            <span className="text-sm font-medium">Tampilan default</span>
            <select
              className="mt-1 block w-44 rounded border px-3 py-2"
              value={settings.defaultView}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setSettings({ ...settings, defaultView: e.target.value as UserSettings['defaultView'] })}
            >
              <option value="grid">Grid</option>
              <option value="list">Daftar</option>
            </select>
            <p className="text-xs text-muted-foreground mt-1">Pilih tata letak untuk daftar kursus dan materi.</p>
          </label>

          <label className="block">
            <span className="text-sm font-medium">Mode pembelajaran</span>
            <select
              className="mt-1 block w-56 rounded border px-3 py-2"
              value={settings.learningMode}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setSettings({ ...settings, learningMode: e.target.value as UserSettings['learningMode'] })}
            >
              <option value="self-paced">Mandiri (self-paced)</option>
              <option value="instructor-led">Dipandu (instructor-led)</option>
            </select>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSettings({ ...settings, emailNotifications: e.target.checked })}
            />
            <div>
              <div className="text-sm font-medium">Notifikasi Email</div>
              <div className="text-xs text-muted-foreground">Terima pemberitahuan melalui email tentang tugas dan pengumuman.</div>
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-medium">Email kontak</span>
            <input
              className="mt-1 block w-full rounded border px-3 py-2"
              value={settings.contactEmail}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSettings({ ...settings, contactEmail: e.target.value })}
              placeholder="email@domain.com"
            />
            <p className="text-xs text-muted-foreground mt-1">Email yang akan digunakan untuk komunikasi terkait kursus.</p>
          </label>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          className="inline-flex items-center rounded btn-accent px-4 py-2 text-white"
          onClick={onSave}
          disabled={saving}
        >
          {saving ? 'Menyimpan…' : 'Simpan Pengaturan'}
        </button>

        <button
          className="inline-flex items-center rounded border px-3 py-2 text-sm"
          onClick={onReset}
          type="button"
        >
          Reset ke Default
        </button>

        {msg && <span className="text-sm text-gray-600">{msg}</span>}
      </div>
    </div>
  );
}

