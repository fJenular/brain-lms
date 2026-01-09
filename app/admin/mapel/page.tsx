"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Toast from '../../components/ui/Toast';
import * as HeadlessUI from '@headlessui/react';
import { X } from 'lucide-react';

type M = { id: string; name: string; slug?: string; icon?: string };

export default function AdminMapel() {
  const [items, setItems] = useState<M[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalForm, setModalForm] = useState({ name: '', slug: '', icon: '' });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' | 'info' } | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    const r = await fetch('/api/admin/mapel');
    const j = await r.json();
    setItems(j.items || []);
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => (i.name || '').toLowerCase().includes(q) || (i.slug || '').toLowerCase().includes(q));
  }, [items, filter]);

  const openAdd = () => { setEditingId(null); setModalForm({ name: '', slug: '', icon: '' }); setError(null); setOpen(true); };
  const openEdit = (it: M) => { setEditingId(it.id); setModalForm({ name: it.name || '', slug: it.slug || '', icon: it.icon || '' }); setError(null); setOpen(true); };

  const submitModal = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (!modalForm.name.trim()) { setError('Nama mapel diperlukan'); return; }
    try {
      if (editingId) {
        const res = await fetch('/api/admin/mapel', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editingId, ...modalForm }) });
        const j = await res.json().catch(() => ({}));
        if (res.ok) { setOpen(false); await fetchAll(); setToast({ message: 'Mapel berhasil diperbarui', type: 'success' }); }
        else { setToast({ message: j?.error || 'Gagal memperbarui mapel', type: 'error' }); }
      } else {
        const res = await fetch('/api/admin/mapel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(modalForm) });
        const j = await res.json().catch(() => ({}));
        if (res.ok) { setOpen(false); await fetchAll(); setToast({ message: 'Mapel berhasil ditambahkan', type: 'success' }); }
        else { setToast({ message: j?.error || 'Gagal menambahkan mapel', type: 'error' }); }
      }
    } catch (err) {
      setToast({ message: 'Terjadi kesalahan jaringan', type: 'error' });
    }
  };

  const confirmDelete = (id: string) => { setDeleteId(id); };
  const doDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch('/api/admin/mapel', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: deleteId }) });
      const j = await res.json().catch(() => ({}));
      if (res.ok) { setDeleteId(null); await fetchAll(); setToast({ message: 'Mapel dihapus', type: 'success' }); }
      else { setToast({ message: j?.error || 'Gagal menghapus mapel', type: 'error' }); }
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
            <h2 className="text-xl font-bold mt-2">Kelola Mata Pelajaran</h2>
          </div>
          <div className="flex items-center gap-2">
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Cari nama atau slug..." className="border p-2 rounded" />
            <button onClick={openAdd} className="px-4 py-2 bg-green-600 text-white rounded">Tambah Mapel</button>
          </div>
        </div>

        {loading ? <div>Memuat...</div> : (
          <div className="space-y-2">
            {filtered.map((s) => (
              <div key={s.id} className="flex items-center justify-between bg-white p-3 rounded shadow">
                <div>
                  <div className="font-medium">{s.name}</div>
                  <div className="text-sm text-slate-500">{s.slug}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(s)} className="px-3 py-1 bg-yellow-500 text-white rounded">Edit</button>
                  <button onClick={() => confirmDelete(s.id)} className="px-3 py-1 bg-red-600 text-white rounded">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        )}

        <HeadlessUI.Dialog open={open} onClose={() => setOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center">
          <HeadlessUI.Dialog.Backdrop className="absolute inset-0 bg-black/40" />
          <HeadlessUI.Dialog.Panel className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <HeadlessUI.Dialog.Title className="text-lg font-bold">{editingId ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'}</HeadlessUI.Dialog.Title>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-700 rounded-full p-1"><X size={18} /></button>
            </div>
            <form onSubmit={submitModal} className="grid grid-cols-1 gap-3">
              <input value={modalForm.name} onChange={(e) => setModalForm({ ...modalForm, name: e.target.value })} placeholder="Nama Mata Pelajaran" className="border p-2 rounded" />
              <input value={modalForm.slug} onChange={(e) => setModalForm({ ...modalForm, slug: e.target.value })} placeholder="Slug (opsional)" className="border p-2 rounded" />
              <input value={modalForm.icon} onChange={(e) => setModalForm({ ...modalForm, icon: e.target.value })} placeholder="URL Ikon" className="border p-2 rounded" />
              {error && <div className="text-red-600 text-sm">{error}</div>}
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 bg-gray-200 rounded">Batal</button>
                <button className="px-4 py-2 bg-green-600 text-white rounded">{editingId ? 'Simpan' : 'Tambah'}</button>
              </div>
            </form>
          </HeadlessUI.Dialog.Panel>
        </HeadlessUI.Dialog>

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

