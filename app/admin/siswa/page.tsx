/* eslint-disable */
"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Toast from '../../components/ui/Toast';
import * as HeadlessUI from '@headlessui/react';
import { X } from 'lucide-react';

type S = { id: string; nama: string; kelas?: string; asal?: string; minat?: string; email?: string; passwordHash?: string; salt?: string };

export default function AdminSiswa() {
  const [items, setItems] = useState<S[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ nama: '', kelas: '', asal: '', minat: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [kelasOptions, setKelasOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'error' | 'info' } | null>(null);

  const fetchAll = async () => {
    setLoading(true);
    const r = await fetch('/api/admin/siswa');
    const j = await r.json();
    setItems(j.items || []);
    setLoading(false);
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchAll(); }, []);

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/admin/kelas');
        const j = await r.json();
        const opts = (j.items || []).map((it: { id: string; name: string }) => ({ id: it.id, name: it.name }));
        setKelasOptions(opts);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  // modal / filter / delete state
  const [filter, setFilter] = useState('');
  const [open, setOpen] = useState(false);
  const [modalForm, setModalForm] = useState({ nama: '', kelas: '', asal: '', minat: '', email: '', password: '', confirmPassword: '' });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => (i.nama || '').toLowerCase().includes(q) || (i.kelas || '').toLowerCase().includes(q));
  }, [items, filter]);

  const openAdd = () => { setModalForm({ nama: '', kelas: '', asal: '', minat: '', email: '', password: '', confirmPassword: '' }); setEditingId(null); setError(null); setOpen(true); };
  const openEdit = (item: S) => { setEditingId(item.id); setModalForm({ nama: item.nama || '', kelas: item.kelas || '', asal: item.asal || '', minat: item.minat || '', email: item.email || '', password: '', confirmPassword: '' }); setError(null); setOpen(true); };

  const submitModal = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    if (!modalForm.nama.trim()) { setError('Nama diperlukan'); return; }
    if (modalForm.password || modalForm.confirmPassword) {
      if (modalForm.password !== modalForm.confirmPassword) { setError('Password dan konfirmasi tidak cocok'); return; }
    }
    try {
      if (editingId) {
        const res = await fetch('/api/admin/siswa', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: editingId, ...modalForm }) });
        const j = await res.json().catch(() => ({}));
        if (res.ok) { setOpen(false); setEditingId(null); await fetchAll(); setToast({ message: 'Siswa berhasil diperbarui', type: 'success' }); }
        else { setToast({ message: j?.error || 'Gagal memperbarui siswa', type: 'error' }); }
      } else {
        const res = await fetch('/api/admin/siswa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(modalForm) });
        const j = await res.json().catch(() => ({}));
        if (res.ok) { setOpen(false); await fetchAll(); setToast({ message: 'Siswa berhasil ditambahkan', type: 'success' }); }
        else { setToast({ message: j?.error || 'Gagal menambahkan siswa', type: 'error' }); }
      }
    } catch (err) {
      setToast({ message: 'Terjadi kesalahan jaringan', type: 'error' });
    }
  };

  const confirmDelete = (id: string) => { setDeleteId(id); };
  const doDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch('/api/admin/siswa', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: deleteId }) });
      const j = await res.json().catch(() => ({}));
      if (res.ok) { setDeleteId(null); await fetchAll(); setToast({ message: 'Siswa dihapus', type: 'success' }); }
      else { setToast({ message: j?.error || 'Gagal menghapus siswa', type: 'error' }); }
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
            <h2 className="text-xl font-bold mt-2">Kelola Siswa</h2>
          </div>
          <div className="flex items-center gap-2">
            <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Cari nama atau kelas..." className="border p-2 rounded" />
            <button onClick={openAdd} className="px-4 py-2 bg-green-600 text-white rounded">Tambah Siswa</button>
          </div>
        </div>

        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}

        {loading ? <div>Memuat...</div> : (
          <div className="space-y-2">
            {filtered.map((s) => (
              <div key={s.id} className="flex items-center justify-between bg-white p-3 rounded shadow">
                <div>
                  <div className="font-medium">{s.nama}</div>
                  <div className="text-sm text-slate-500">{s.kelas} — {s.asal}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(s)} className="px-3 py-1 bg-yellow-500 text-white rounded">Edit</button>
                  <button onClick={() => confirmDelete(s.id)} className="px-3 py-1 bg-red-600 text-white rounded">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* modal */}
        <HeadlessUI.Dialog open={open} onClose={() => setOpen(false)} className="fixed inset-0 z-50 flex items-center justify-center">
          <HeadlessUI.Dialog.Backdrop className="absolute inset-0 bg-black/40" />
          <HeadlessUI.Dialog.Panel className="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <HeadlessUI.Dialog.Title className="text-lg font-bold">{editingId ? 'Edit Siswa' : 'Tambah Siswa'}</HeadlessUI.Dialog.Title>
              <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-700 rounded-full p-1"><X size={18} /></button>
            </div>
            <form onSubmit={submitModal} className="grid grid-cols-1 gap-3">
              <input value={modalForm.nama} onChange={(e) => setModalForm({ ...modalForm, nama: e.target.value })} placeholder="Nama" className="border p-2 rounded" />
              <select value={modalForm.kelas} onChange={(e) => setModalForm({ ...modalForm, kelas: e.target.value })} className="border p-2 rounded">
                <option value="">Pilih Kelas (opsional)</option>
                {kelasOptions.map((k) => <option key={k.id} value={k.name}>{k.name}</option>)}
              </select>
              <input value={modalForm.asal} onChange={(e) => setModalForm({ ...modalForm, asal: e.target.value })} placeholder="Asal Sekolah" className="border p-2 rounded" />
              <input value={modalForm.email} onChange={(e) => setModalForm({ ...modalForm, email: e.target.value })} placeholder="Email (opsional)" className="border p-2 rounded" />
              <input value={modalForm.password} onChange={(e) => setModalForm({ ...modalForm, password: e.target.value })} placeholder="Password (opsional)" type="password" className="border p-2 rounded" />
              <input value={modalForm.confirmPassword} onChange={(e) => setModalForm({ ...modalForm, confirmPassword: e.target.value })} placeholder="Konfirmasi Password" type="password" className="border p-2 rounded" />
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
