"use client";
import React, { useEffect, useState } from 'react';

type Settings = {
  siteTitle: string;
  siteDescription: string;
  theme: string;
  contactEmail: string;
  itemsPerPage: number;
};

export default function SettingsForm() {
  const [settings, setSettings] = useState<Settings>({
    siteTitle: '',
    siteDescription: '',
    theme: 'light',
    contactEmail: '',
    itemsPerPage: 10,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    let mounted = true;
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((data) => {
        if (mounted) {
          setSettings(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) {
          setMsg('Failed to load settings');
          setLoading(false);
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const update = (k: keyof Settings, v: any) =>
    setSettings((p) => ({ ...p, [k]: v }));

  const onSave = async () => {
    setSaving(true);
    setMsg('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setMsg('Settings saved');
      } else {
        setMsg('Save failed');
      }
    } catch (err) {
      setMsg('Save failed');
    }
    setSaving(false);
  };

  if (loading) return <div>Loading settings…</div>;

  return (
    <div>
      <div className="grid grid-cols-1 gap-4">
        <label className="block">
          <span className="text-sm font-medium">Site Title</span>
          <input
            className="mt-1 block w-full rounded border px-3 py-2"
            value={settings.siteTitle}
            onChange={(e) => update('siteTitle', e.target.value)}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Site Description</span>
          <textarea
            className="mt-1 block w-full rounded border px-3 py-2"
            value={settings.siteDescription}
            onChange={(e) => update('siteDescription', e.target.value)}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Theme</span>
          <select
            className="mt-1 block w-full rounded border px-3 py-2"
            value={settings.theme}
            onChange={(e) => update('theme', e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>

        <label className="block">
          <span className="text-sm font-medium">Contact Email</span>
          <input
            className="mt-1 block w-full rounded border px-3 py-2"
            value={settings.contactEmail}
            onChange={(e) => update('contactEmail', e.target.value)}
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium">Items Per Page</span>
          <input
            type="number"
            className="mt-1 block w-36 rounded border px-3 py-2"
            value={settings.itemsPerPage}
            onChange={(e) => update('itemsPerPage', Number(e.target.value))}
          />
        </label>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          className="inline-flex items-center rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          onClick={onSave}
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Save Settings'}
        </button>
        {msg && <span className="text-sm text-gray-600">{msg}</span>}
      </div>
    </div>
  );
}
