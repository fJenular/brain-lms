/* eslint-disable */
"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Toast from '../../components/ui/Toast';
import * as HeadlessUI from '@headlessui/react';
import { X } from 'lucide-react';

type G = { id: string; nama: string; mapel?: string; bio?: string };

export default function AdminGuru() {
  const [items, setItems] = useState<G[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  // modal state
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalForm, setModalForm] = useState({ nama: '', mapel: '', bio: '' });

  // delete confirm
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' | 'info' } | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    const r = await fetch('/api/admin/guru');
    const j = await r.json();
    setItems(j.items || []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => (i.nama || '').toLowerCase().includes(q) || (i.mapel || '').toLowerCase().includes(q));
  }, [items, filter]);

  const openAdd = () => { setEditingId(null); setModalForm({ nama: '', mapel: '', bio: '' }); setError(null); setOpen(true); };

  const openEdit = (it: G) => { setEditingId(it.id); setModalForm({ nama: it.nama || '', mapel: it.mapel || '', bio: it.bio || '' }); setError(null); setOpen(true); };

  const submitModal = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (!modalForm.nama.trim()) { setError('Nama diperlukan'); return; }
    try {
      if (editingId) {
        const res = await fetch('/api/admin/guru', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editingId, ...modalForm }) });
        const j = await res.json().catch(() => ({}));
        if (res.ok) { setOpen(false); await fetchAll(); setToast({ message: 'Guru berhasil diperbarui', type: 'success' }); }
        else { setToast({ message: j?.error || 'Gagal memperbarui guru', type: 'error' }); }
      } else {
        const res = await fetch('/api/admin/guru', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(modalForm) });
        const j = await res.json().catch(() => ({}));
        if (res.ok) { setOpen(false); await fetchAll(); setToast({ message: 'Guru berhasil ditambahkan', type: 'success' }); }
        else { setToast({ message: j?.error || 'Gagal menambahkan guru', type: 'error' }); }
      }
    } catch (err) {
      setToast({ message: 'Terjadi kesalahan jaringan', type: 'error' });
    }
  };

  const confirmDelete = (id: string) => { setDeleteId(id); };
  const doDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch('/api/admin/guru', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: deleteId }) });
      const j = await res.json().catch(() => ({}));
      if (res.ok) { setDeleteId(null); await fetchAll(); setToast({ message: 'Guru dihapus', type: 'success' }); }
      else { setToast({ message: j?.error || 'Gagal menghapus guru', type: 'error' }); }
    } catch (err) {
      setToast({ message: 'Terjadi kesalahan jaringan', type: 'error' });
    }
  };

  return (
    <main className="min-h-screen p-6 bg-slate-50">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Link href="/admin" className="text-sm text-blue-600">← Dashboard</Link>
            <h2 className="text-xl font-bold mt-2">Kelola Guru</h2>
          </div>
          <div className="flex items-center gap-2">
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Cari nama atau mapel..." className="border p-2 rounded" />
            <button onClick={openAdd} className="px-4 py-2 bg-green-600 text-white rounded">Tambah Guru</button>
          </div>
        </div>

        {loading ? <div>Memuat...</div> : (
          <div className="space-y-2">
            {filtered.map((s) => (
              <div key={s.id} className="flex items-center justify-between bg-white p-3 rounded shadow">
                <div>
                  <div className="font-medium">{s.nama}</div>
                  <div className="text-sm text-slate-500">{s.mapel}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(s)} className="px-3 py-1 bg-yellow-500 text-white rounded">Edit</button>
                  <button onClick={() => confirmDelete(s.id)} className="px-3 py-1 bg-red-600 text-white rounded">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal for add/edit */}
        <HeadlessUI.Dialog open={open} onClose={() => setOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center">
          <HeadlessUI.Dialog.Backdrop className="absolute inset-0 bg-black/40" />
          <HeadlessUI.Dialog.Panel className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <HeadlessUI.Dialog.Title className="text-lg font-bold">{editingId ? 'Edit Guru' : 'Tambah Guru'}</HeadlessUI.Dialog.Title>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-700 rounded-full p-1"><X size={18} /></button>
            </div>

            <form onSubmit={submitModal} className="grid grid-cols-1 gap-3">
              <input value={modalForm.nama} onChange={(e) => setModalForm({ ...modalForm, nama: e.target.value })} placeholder="Nama" className="border p-2 rounded" />
              <input value={modalForm.mapel} onChange={(e) => setModalForm({ ...modalForm, mapel: e.target.value })} placeholder="Mata Pelajaran" className="border p-2 rounded" />
              <textarea value={modalForm.bio} onChange={(e) => setModalForm({ ...modalForm, bio: e.target.value })} placeholder="Bio singkat" className="border p-2 rounded" />
              {error && <div className="text-red-600 text-sm">{error}</div>}
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 bg-gray-200 rounded">Batal</button>
                <button className="px-4 py-2 bg-green-600 text-white rounded">{editingId ? 'Simpan' : 'Tambah'}</button>
              </div>
            </form>
          </HeadlessUI.Dialog.Panel>
        </HeadlessUI.Dialog>

        {/* Delete confirm */}
        <HeadlessUI.Dialog open={!!deleteId} onClose={() => setDeleteId(null)} className="fixed inset-0 z-50 flex items-center justify-center">
          <HeadlessUI.Dialog.Backdrop className="absolute inset-0 bg-black/40" />
          <HeadlessUI.Dialog.Panel className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="text-lg font-bold mb-4">Konfirmasi Hapus</div>
            <div className="mb-4">Apakah Anda yakin ingin menghapus data ini?</div>
            <div className="flex gap-2 justify-end">
              <button onClick={() => setDeleteId(null)} className="px-4 py-2 bg-gray-200 rounded">Batal</button>
              <button onClick={doDelete} className="px-4 py-2 bg-red-600 text-white rounded">Hapus</button>
            </div>
            </HeadlessUI.Dialog.Panel>
        </HeadlessUI.Dialog>

        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </div>
    </main>
  );
}
