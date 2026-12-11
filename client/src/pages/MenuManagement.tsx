import React, { useEffect, useState } from "react";
import { api } from "../api";
import { MenuItem, MenuItemInput } from "../types";

const blank: MenuItemInput = { name: "", description: "", category: "", price: 0, stock: 0 };
const fields: (keyof MenuItemInput)[] = ["name", "description", "category", "price", "stock"];

export const MenuManagement: React.FC = () => {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [form, setForm] = useState<MenuItemInput>(blank);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<MenuItemInput>(blank);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => setItems(await api.getMenu());
  useEffect(() => { refresh().catch((cause) => setError(cause.message)); }, []);
  const setValue = (update: React.Dispatch<React.SetStateAction<MenuItemInput>>, key: keyof MenuItemInput, value: string) => {
    update((current) => ({ ...current, [key]: key === "price" || key === "stock" ? Number(value) : value }));
  };
  const create = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError("");
    try { await api.createMenuItem(form); setForm(blank); await refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not create item"); }
    finally { setBusy(false); }
  };
  const save = async (event: React.FormEvent) => {
    event.preventDefault(); if (!editingId) return;
    setBusy(true); setError("");
    try { await api.updateMenuItem(editingId, draft); setEditingId(null); await refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not update item"); }
    finally { setBusy(false); }
  };
  const remove = async (item: MenuItem) => {
    if (!confirm(`Delete ${item.name}? Items used in existing orders are retained.`)) return;
    setError("");
    try { await api.deleteMenuItem(item.id); await refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not delete item"); }
  };
  const itemFields = (value: MenuItemInput, update: React.Dispatch<React.SetStateAction<MenuItemInput>>) => fields.map((key) => <label key={key} style={{ display: "grid", gap: 4, minWidth: 0, fontSize: 13 }}>{key}
    <input required value={value[key]} type={key === "price" ? "number" : key === "stock" ? "number" : "text"} min={key === "price" ? "0.01" : key === "stock" ? "0" : undefined} step={key === "price" ? "0.01" : key === "stock" ? "1" : undefined} onChange={(event) => setValue(update, key, event.target.value)} style={{ boxSizing: "border-box", width: "100%", padding: 8 }} />
  </label>);

  return <section style={{ maxWidth: 1100, margin: "2rem auto", padding: "0 1rem" }}>
    <h1>Manage Menu</h1><p>Create, update, and remove menu items. Order history keeps its item snapshots.</p>
    {error && <div role="alert" style={{ color: "#b91c1c", background: "#fef2f2", padding: 12, borderRadius: 8 }}>{error}</div>}
    <form onSubmit={create} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 8, padding: 16, background: "white", border: "1px solid #e2e8f0", borderRadius: 10 }}>
      <h2 style={{ gridColumn: "1 / -1", margin: 0 }}>Add item</h2>
      {itemFields(form, setForm)}
      <button disabled={busy} style={{ alignSelf: "end", padding: 10 }}>Create menu item</button>
    </form>
    <div style={{ display: "grid", gap: 10, marginTop: 16 }}>{items.map((item) => editingId === item.id ? <form key={item.id} onSubmit={save} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 8, padding: 14, background: "white", border: "1px solid #e2e8f0", borderRadius: 10 }}>
      {itemFields(draft, setDraft)}<div style={{ display: "flex", alignItems: "end", gap: 8 }}><button disabled={busy}>Save changes</button><button type="button" onClick={() => setEditingId(null)}>Cancel</button></div>
    </form> : <article key={item.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 14, background: "white", border: "1px solid #e2e8f0", borderRadius: 10 }}>
      <div><strong>{item.name}</strong><div>{item.category} · ฿{item.price.toFixed(2)} · Stock {item.stock} · {item.isAvailable ? "Available" : "Unavailable"}</div><small>{item.description}</small></div>
      <div style={{ display: "flex", gap: 8 }}><button onClick={() => { setDraft({ name: item.name, description: item.description, category: item.category, price: item.price, stock: item.stock }); setEditingId(item.id); }}>Edit</button><button onClick={() => remove(item)} aria-label={`Delete ${item.name}`}>Delete</button></div>
    </article>)}</div>
  </section>;
};
