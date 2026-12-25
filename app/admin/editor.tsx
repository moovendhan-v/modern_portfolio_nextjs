'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { fields, type Field } from './fields';

type Data = Record<string, any>;
/** Edits are functions of the latest value, so a slow upload never overwrites what was typed meanwhile. */
type Change = (update: (current: any) => any) => void;
interface Upload { base64: string; preview: string }

/** Shrinks a photo in the browser, so the repository and the pages stay light. */
async function prepare(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  let url = canvas.toDataURL('image/webp', 0.84);
  // Some browsers cannot write WebP and hand back PNG instead.
  if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/png');
  const ext = url.startsWith('data:image/webp') ? 'webp' : 'png';
  const name = file.name.replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  return { path: `/uploads/${name || 'image'}-${Date.now().toString(36)}.${ext}`, base64: url.split(',')[1], preview: url };
}

export default function Editor({ login, repo, branch }: { login: string; repo: string; branch: string }) {
  const [content, setContent] = useState<Data | null>(null);
  const [status, setStatus] = useState<{ error?: boolean; text: string; url?: string }>({ text: 'Loading…' });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const version = useRef('');
  const uploads = useRef(new Map<string, Upload>());
  const committed = useRef(new Set<string>());

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/content');
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setStatus({ error: true, text: data.error || 'Could not load the content.' });
    version.current = data.version;
    setContent(data.content);
    setStatus({ text: '' });
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  async function save() {
    setSaving(true);
    setStatus({ text: 'Saving to GitHub…' });
    // Only send images the content still uses.
    const json = JSON.stringify(content);
    const used = [...uploads.current].filter(
      ([path]) => !committed.current.has(path) && json.includes(`"${path}"`)
    );
    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ version: version.current, content, uploads: used.map(([path, u]) => ({ path, base64: u.base64 })) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Save failed (${res.status}).`);
      version.current = data.version;
      // Committed files are not sent again, but keep their previews:
      // they are not on the live site until it rebuilds.
      used.forEach(([path]) => committed.current.add(path));
      setDirty(false);
      setStatus({ text: 'Saved. The live site updates after it rebuilds, in a few minutes.', url: data.url });
    } catch (error) {
      setStatus({ error: true, text: error instanceof Error ? error.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  }

  async function upload(file: File) {
    try {
      const { path, base64, preview } = await prepare(file);
      uploads.current.set(path, { base64, preview });
      return path;
    } catch {
      setStatus({ error: true, text: `Could not read ${file.name}. Use a JPG, PNG or WebP image.` });
      return null;
    }
  }

  const render = (field: Field, value: any, change: Change, id: string): React.ReactNode => {
    if (field.type === 'group') {
      return (
        <fieldset key={id}>
          <legend>{field.label}</legend>
          {field.fields.map((f) =>
            render(f, value?.[f.key], (update) => change((old) => ({ ...old, [f.key]: update(old?.[f.key]) })), `${id}.${f.key}`)
          )}
        </fieldset>
      );
    }
    if (field.type === 'list') return <List key={id} id={id} field={field} items={value ?? []} change={change} render={render} />;
    if (field.type === 'paragraphs') {
      return (
        <label key={id}>
          {field.label}
          <textarea
            rows={8}
            defaultValue={(value ?? []).join('\n\n')}
            onChange={(e) => {
              const paragraphs = e.target.value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
              change(() => paragraphs);
            }}
          />
        </label>
      );
    }
    return (
      <div key={id} className="field">
        <label>
          {field.label}
          <input
            value={value ?? ''}
            onChange={(e) => {
              const next = e.target.value;
              change(() => next);
            }}
          />
        </label>
        {field.type === 'image' && (
          <div className="upload">
            {value && <img src={uploads.current.get(value)?.preview ?? value} alt="" />}
            <label className="small">
              Upload image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  const path = file && (await upload(file));
                  if (path) change(() => path);
                }}
              />
            </label>
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="band section admin">
      <div className="adminBar glass">
        <div>
          <strong>{login}</strong>
          <span>{repo} · {branch}</span>
        </div>
        <p role="status" className={status.error ? 'error' : ''}>
          {status.text} {status.url && <a href={status.url} target="_blank" rel="noreferrer">View commit</a>}
        </p>
        <button className="btn" onClick={save} disabled={!dirty || saving}>{saving ? 'Saving…' : 'Save changes'}</button>
        <form action="/api/auth/logout" method="post">
          <button>Sign out</button>
        </form>
      </div>
      {content &&
        fields.map((field) =>
          render(field, content[field.key], (update) => {
            setContent((current) => ({ ...current!, [field.key]: update(current![field.key]) }));
            setDirty(true);
          }, field.key)
        )}
    </section>
  );
}

function List({ id, field, items, change, render }: {
  id: string;
  field: Extract<Field, { type: 'list' }>;
  items: Data[];
  change: Change;
  render: (field: Field, value: any, change: Change, id: string) => React.ReactNode;
}) {
  // Stable keys, so that moving an entry moves its inputs with it.
  const keys = useRef<number[]>([]);
  const next = useRef(0);
  while (keys.current.length < items.length) keys.current.push(next.current++);

  const reorder = (from: number, to: number) => {
    keys.current.splice(to, 0, ...keys.current.splice(from, 1));
    change((current: Data[]) => {
      const copy = [...current];
      copy.splice(to, 0, ...copy.splice(from, 1));
      return copy;
    });
  };
  /** Finds the entry by its key when the edit lands, in case it has moved since. */
  const edit = (entry: number, key: string): Change => (update) =>
    change((current: Data[]) => {
      const index = keys.current.indexOf(entry);
      return current.map((old, j) => (j === index ? { ...old, [key]: update(old[key]) } : old));
    });
  const blank = () =>
    Object.fromEntries(field.fields.map((f) => [f.key, f.type === 'list' || f.type === 'paragraphs' ? [] : '']));

  return (
    <details className="list-field">
      <summary>{field.label} ({items.length})</summary>
      {items.map((item, i) => (
        <div className="entry" key={keys.current[i]}>
          <div className="entryBar">
            <span>{i + 1}. {item.name || item.title || item.group || 'New'}</span>
            <button type="button" disabled={i === 0} onClick={() => reorder(i, i - 1)}>Up</button>
            <button type="button" disabled={i === items.length - 1} onClick={() => reorder(i, i + 1)}>Down</button>
            <button
              type="button"
              onClick={() => {
                if (!confirm('Remove this entry?')) return;
                keys.current.splice(i, 1);
                change((current: Data[]) => current.filter((_, j) => j !== i));
              }}
            >
              Remove
            </button>
          </div>
          {field.fields.map((f) =>
            render(f, item[f.key], edit(keys.current[i], f.key), `${id}.${keys.current[i]}.${f.key}`)
          )}
        </div>
      ))}
      <button type="button" className="add" onClick={() => change((current: Data[]) => [...current, blank()])}>Add</button>
    </details>
  );
}
