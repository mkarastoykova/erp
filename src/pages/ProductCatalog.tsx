import React, { useState } from "react";
import { Plus, Search, Edit2, Trash2, Pencil, Tag, Settings, Database, Link2 } from "lucide-react";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import Modal from "../components/Modal";
import {
  skus as initialSkus, Sku, SkuFieldDef, SkuRelationDef,
  SkuClass, SkuStatus, SkuFieldType, SkuRelationType,
} from "../data/mockData";

const SKU_CLASSES: SkuClass[] = ["Physical", "Digital", "Service", "Bundle"];
const SKU_STATUSES: SkuStatus[] = ["Active", "Draft", "Discontinued"];
const FIELD_TYPES: SkuFieldType[] = ["Text", "Number", "Boolean", "Date", "Select", "URL", "Currency"];
const RELATION_TYPES: SkuRelationType[] = ["Accessory", "Variant", "Component", "Compatible", "Replacement", "Includes", "Alternative", "Complementary"];
const CATEGORIES = ["Electronics", "Software", "Services", "Furniture", "Bundles", "Infrastructure", "Other"];

const RELATION_COLORS: Record<SkuRelationType, string> = {
  Accessory: "#6366f1", Variant: "#8b5cf6", Component: "#0ea5e9",
  Compatible: "#10b981", Replacement: "#f59e0b", Includes: "#ec4899",
  Alternative: "#f97316", Complementary: "#14b8a6",
};

const FIELD_TYPE_COLORS: Record<SkuFieldType, string> = {
  Text: "#64748b", Number: "#2196f3", Boolean: "#10b981",
  Date: "#f59e0b", Select: "#8b5cf6", URL: "#0ea5e9", Currency: "#4caf50",
};

const emptySku = (): Partial<Sku> => ({
  code: "", name: "", label: "", description: "", category: "Electronics",
  skuClass: "Physical", status: "Active", color: "#6366f1", icon: "",
  cost: 0, price: 0, unit: "ea", isActive: true, isTaxable: true,
  isTrackable: true, isSerializable: false,
});
const emptyField = (): Partial<SkuFieldDef> => ({
  name: "", label: "", fieldType: "Text", required: false, defaultValue: "", description: "",
});
const emptyRelation = (): Partial<SkuRelationDef> => ({
  relationType: "Compatible", targetSkuId: "", targetSkuCode: "", targetSkuName: "", notes: "",
});

const ProductCatalog: React.FC = () => {
  const [skuList, setSkuList] = useState<Sku[]>(initialSkus);
  const [selectedSkuId, setSelectedSkuId] = useState<string | null>(initialSkus[0]?.id ?? null);
  const [skuSearch, setSkuSearch] = useState("");
  const [detailTab, setDetailTab] = useState(0);
  const todayStr = new Date().toISOString().slice(0, 10);

  // SKU modal
  const [skuModal, setSkuModal] = useState(false);
  const [editSku, setEditSku] = useState<Sku | null>(null);
  const [skuForm, setSkuForm] = useState<Partial<Sku>>(emptySku());

  // Field modal
  const [fieldModal, setFieldModal] = useState(false);
  const [editField, setEditField] = useState<SkuFieldDef | null>(null);
  const [fieldForm, setFieldForm] = useState<Partial<SkuFieldDef>>(emptyField());
  const [fieldOptions, setFieldOptions] = useState("");

  // Relation modal
  const [relationModal, setRelationModal] = useState(false);
  const [editRelation, setEditRelation] = useState<SkuRelationDef | null>(null);
  const [relationForm, setRelationForm] = useState<Partial<SkuRelationDef>>(emptyRelation());

  const selectedSku = skuList.find(s => s.id === selectedSkuId) ?? null;

  const filteredSkus = skuList.filter(s => {
    const q = skuSearch.toLowerCase();
    return s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
  });

  // KPIs
  const activeSkus = skuList.filter(s => s.status === "Active").length;
  const totalFields = skuList.reduce((sum, s) => sum + s.fields.length, 0);
  const totalRelations = skuList.reduce((sum, s) => sum + s.relations.length, 0);
  const uniqueCategories = new Set(skuList.map(s => s.category)).size;

  //  SKU CRUD 
  const openAddSku = () => { setEditSku(null); setSkuForm(emptySku()); setSkuModal(true); };
  const openEditSku = (sku: Sku) => { setEditSku(sku); setSkuForm({ ...sku }); setSkuModal(true); };
  const handleSkuSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editSku) {
      setSkuList(prev => prev.map(s => s.id === editSku.id ? { ...s, ...skuForm } as Sku : s));
    } else {
      const newSku: Sku = {
        ...skuForm as Sku,
        id: `SKU${String(skuList.length + 1).padStart(3, "0")}`,
        fields: [], relations: [], createdAt: todayStr,
      };
      setSkuList(prev => [...prev, newSku]);
      setSelectedSkuId(newSku.id);
    }
    setSkuModal(false);
  };
  const handleSkuDelete = (id: string) => {
    setSkuList(prev => prev.filter(s => s.id !== id));
    if (selectedSkuId === id) setSelectedSkuId(skuList.find(s => s.id !== id)?.id ?? null);
  };

  //  FIELD CRUD 
  const openAddField = () => { setEditField(null); setFieldForm(emptyField()); setFieldOptions(""); setFieldModal(true); };
  const openEditField = (f: SkuFieldDef) => { setEditField(f); setFieldForm({ ...f }); setFieldOptions(f.options?.join(", ") ?? ""); setFieldModal(true); };
  const handleFieldSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkuId) return;
    const opts = fieldOptions.split(",").map(o => o.trim()).filter(Boolean);
    const merged: SkuFieldDef = { ...fieldForm as SkuFieldDef, options: fieldForm.fieldType === "Select" ? opts : undefined };
    setSkuList(prev => prev.map(s => {
      if (s.id !== selectedSkuId) return s;
      const fields = editField
        ? s.fields.map(f => f.id === editField.id ? { ...f, ...merged } : f)
        : [...s.fields, { ...merged, id: `F${selectedSkuId.slice(-3)}-${Date.now()}` }];
      return { ...s, fields };
    }));
    setFieldModal(false);
  };
  const handleFieldDelete = (fieldId: string) => {
    if (!selectedSkuId) return;
    setSkuList(prev => prev.map(s => s.id !== selectedSkuId ? s : { ...s, fields: s.fields.filter(f => f.id !== fieldId) }));
  };

  //  RELATION CRUD 
  const openAddRelation = () => { setEditRelation(null); setRelationForm(emptyRelation()); setRelationModal(true); };
  const openEditRelation = (r: SkuRelationDef) => { setEditRelation(r); setRelationForm({ ...r }); setRelationModal(true); };
  const handleRelationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSkuId) return;
    const targetSku = skuList.find(s => s.id === relationForm.targetSkuId);
    const merged: SkuRelationDef = {
      ...relationForm as SkuRelationDef,
      targetSkuCode: targetSku ? targetSku.code : relationForm.targetSkuCode ?? "",
      targetSkuName: targetSku ? targetSku.name : relationForm.targetSkuName ?? "",
    };
    setSkuList(prev => prev.map(s => {
      if (s.id !== selectedSkuId) return s;
      const relations = editRelation
        ? s.relations.map(r => r.id === editRelation.id ? { ...r, ...merged } : r)
        : [...s.relations, { ...merged, id: `R${selectedSkuId.slice(-3)}-${Date.now()}` }];
      return { ...s, relations };
    }));
    setRelationModal(false);
  };
  const handleRelationDelete = (relId: string) => {
    if (!selectedSkuId) return;
    setSkuList(prev => prev.map(s => s.id !== selectedSkuId ? s : { ...s, relations: s.relations.filter(r => r.id !== relId) }));
  };

  const toggleBehaviour = (key: keyof Sku) => {
    if (!selectedSkuId) return;
    setSkuList(prev => prev.map(s => s.id === selectedSkuId ? { ...s, [key]: !(s as any)[key] } : s));
  };

  return (
    <div className="page-content">
      <Topbar title="Product Catalog" subtitle="SKU & Schema Management" />

      {/* KPI strip */}
      <div className="summary-cards">
        <div className="summary-card" style={{ borderTop: "4px solid #6366f1" }}><div className="summary-label">Total SKUs</div><div className="summary-value" style={{ color: "#6366f1" }}>{skuList.length}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #10b981" }}><div className="summary-label">Active SKUs</div><div className="summary-value" style={{ color: "#10b981" }}>{activeSkus}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #0ea5e9" }}><div className="summary-label">Fields Defined</div><div className="summary-value" style={{ color: "#0ea5e9" }}>{totalFields}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #f59e0b" }}><div className="summary-label">Relations Defined</div><div className="summary-value" style={{ color: "#f59e0b" }}>{totalRelations}</div></div>
        <div className="summary-card" style={{ borderTop: "4px solid #8b5cf6" }}><div className="summary-label">Categories</div><div className="summary-value" style={{ color: "#8b5cf6" }}>{uniqueCategories}</div></div>
      </div>

      {/*  Split panel layout  */}
      <div className="catalog-layout">

        {/*  Left: SKU list  */}
        <div className="catalog-sku-panel">
          <div className="catalog-panel-header">
            <span className="catalog-panel-title">USER SKUs</span>
            <button className="catalog-add-btn" onClick={openAddSku} title="Add SKU"><Plus size={15} /></button>
          </div>
          <div className="catalog-search-wrap">
            <Search size={13} className="catalog-search-icon" />
            <input className="catalog-search-input" placeholder="Search SKU..." value={skuSearch} onChange={e => setSkuSearch(e.target.value)} />
          </div>
          <div className="catalog-sku-list">
            {filteredSkus.map(sku => (
              <div
                key={sku.id}
                className={`catalog-sku-item ${selectedSkuId === sku.id ? "catalog-sku-item--active" : ""}`}
                onClick={() => { setSelectedSkuId(sku.id); setDetailTab(0); }}
              >
                <span className="catalog-sku-icon" style={{ background: sku.color + "22", color: sku.color }}>{sku.icon}</span>
                <div className="catalog-sku-info">
                  <span className="catalog-sku-name">{sku.name}</span>
                  <span className="catalog-sku-code">{sku.code}</span>
                </div>
              </div>
            ))}
            {filteredSkus.length === 0 && <div className="catalog-empty-list">No SKUs match search.</div>}
          </div>
        </div>

        {/*  Right: Detail panel  */}
        <div className="catalog-detail-panel">
          {selectedSku ? (
            <>
              {/* Header banner */}
              <div className="catalog-detail-header">
                <div className="catalog-detail-avatar" style={{ background: selectedSku.color + "22", color: selectedSku.color }}>
                  {selectedSku.icon}
                </div>
                <div className="catalog-detail-meta">
                  <div className="catalog-meta-row">
                    <span className="catalog-meta-label">SKU Code:</span>
                    <span className="catalog-meta-val">{selectedSku.code}</span>
                    <span className="catalog-meta-label">Name:</span>
                    <span className="catalog-meta-val" style={{ fontWeight: 700 }}>{selectedSku.name}</span>
                    <span className="catalog-meta-label">Color:</span>
                    <span className="catalog-meta-color" style={{ background: selectedSku.color }} title={selectedSku.color} />
                    <span className="catalog-meta-val">{selectedSku.color}</span>
                  </div>
                  <div className="catalog-meta-row">
                    <span className="catalog-meta-label">Category:</span>
                    <span className="catalog-meta-val">{selectedSku.category}</span>
                    <span className="catalog-meta-label">Class:</span>
                    <span className="catalog-meta-val">{selectedSku.skuClass}</span>
                    <span className="catalog-meta-label">Status:</span>
                    <StatusBadge status={selectedSku.status} />
                  </div>
                  {selectedSku.description && <div className="catalog-meta-desc">{selectedSku.description}</div>}
                </div>
                <div className="catalog-detail-actions">
                  <button className="btn btn--outline btn--sm" onClick={() => openEditSku(selectedSku)}><Edit2 size={13} /> Edit</button>
                  <button className="btn btn--sm" style={{ color: "#ef4444", border: "1px solid #ef4444" }} onClick={() => handleSkuDelete(selectedSku.id)}><Trash2 size={13} /> Delete</button>
                </div>
              </div>

              {/* Tabs */}
              <div className="catalog-detail-tabs">
                <button className={`catalog-tab-btn ${detailTab === 0 ? "catalog-tab-btn--active" : ""}`} onClick={() => setDetailTab(0)}>
                  <Settings size={13} /> SETTINGS
                </button>
                <button className={`catalog-tab-btn ${detailTab === 1 ? "catalog-tab-btn--active" : ""}`} onClick={() => setDetailTab(1)}>
                  <Database size={13} /> FIELDS ({selectedSku.fields.length})
                </button>
                <button className={`catalog-tab-btn ${detailTab === 2 ? "catalog-tab-btn--active" : ""}`} onClick={() => setDetailTab(2)}>
                  <Link2 size={13} /> RELATIONS ({selectedSku.relations.length})
                </button>
              </div>

              {/* Tab content */}
              <div className="catalog-tab-content">

                {/*  SETTINGS  */}
                {detailTab === 0 && (
                  <div className="catalog-settings">
                    <div className="catalog-settings-section">
                      <div className="catalog-settings-title">GENERAL</div>
                      <div className="catalog-settings-grid">
                        {[
                          { label: "Class", value: selectedSku.skuClass },
                          { label: "Category", value: selectedSku.category },
                          { label: "Unit of Measure", value: selectedSku.unit },
                          { label: "Cost", value: `$${selectedSku.cost.toLocaleString()}` },
                          { label: "Price", value: `$${selectedSku.price.toLocaleString()}`, bold: true },
                          { label: "Gross Margin", value: selectedSku.cost > 0 ? `${Math.round(((selectedSku.price - selectedSku.cost) / selectedSku.price) * 100)}%` : "", green: true },
                          { label: "Created", value: selectedSku.createdAt },
                        ].map(({ label, value, bold, green }) => (
                          <div key={label} className="catalog-settings-row">
                            <span className="catalog-settings-label">{label}</span>
                            <span className="catalog-settings-val" style={{ fontWeight: bold ? 700 : undefined, color: green ? "#10b981" : undefined }}>{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="catalog-settings-section">
                      <div className="catalog-settings-title">BEHAVIOUR</div>
                      <div className="catalog-settings-grid">
                        {([ ["isActive", "Is Active"], ["isTaxable", "Is Taxable"], ["isTrackable", "Track Inventory"], ["isSerializable", "Is Serializable"] ] as [keyof Sku, string][]).map(([key, label]) => (
                          <div key={key} className="catalog-settings-row catalog-settings-toggle-row">
                            <span className="catalog-settings-label">{label}</span>
                            <div
                              className={`catalog-toggle ${(selectedSku as any)[key] ? "catalog-toggle--on" : ""}`}
                              onClick={() => toggleBehaviour(key)}
                            >
                              <div className="catalog-toggle-thumb" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/*  FIELDS  */}
                {detailTab === 1 && (
                  <div>
                    <div className="catalog-tab-toolbar">
                      <span className="catalog-tab-count">{selectedSku.fields.length} field{selectedSku.fields.length !== 1 ? "s" : ""} defined</span>
                      <button className="btn btn--primary btn--sm" onClick={openAddField}><Plus size={13} /> Add Field</button>
                    </div>
                    {selectedSku.fields.length > 0 ? (
                      <div className="table-wrapper">
                        <table className="data-table">
                          <thead><tr>
                            <th>Field Name</th>
                            <th>Label</th>
                            <th>Type</th>
                            <th>Required</th>
                            <th>Options / Default</th>
                            <th>Description</th>
                            <th>Actions</th>
                          </tr></thead>
                          <tbody>
                            {selectedSku.fields.map(f => (
                              <tr key={f.id}>
                                <td><code className="catalog-field-code">{f.name}</code></td>
                                <td style={{ fontWeight: 600 }}>{f.label}</td>
                                <td>
                                  <span className="catalog-field-type-badge" style={{ background: FIELD_TYPE_COLORS[f.fieldType] + "18", color: FIELD_TYPE_COLORS[f.fieldType], border: `1px solid ${FIELD_TYPE_COLORS[f.fieldType]}33` }}>
                                    {f.fieldType}
                                  </span>
                                </td>
                                <td>{f.required ? <span style={{ color: "#10b981", fontWeight: 600 }}>Yes</span> : <span style={{ color: "#94a3b8" }}>No</span>}</td>
                                <td style={{ fontSize: 12, color: "var(--text-secondary)" }}>{f.fieldType === "Select" && f.options ? f.options.join(", ") : (f.defaultValue || "")}</td>
                                <td style={{ fontSize: 12, color: "var(--text-secondary)" }}>{f.description || ""}</td>
                                <td>
                                  <button className="link-btn" title="Edit" onClick={() => openEditField(f)}><Pencil size={15} /></button>
                                  <button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleFieldDelete(f.id)}><Trash2 size={15} /></button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="catalog-empty-state">
                        <Database size={36} opacity={0.25} />
                        <p>No fields defined yet.<br/>Click "Add Field" to define custom properties for this SKU.</p>
                      </div>
                    )}
                  </div>
                )}

                {/*  RELATIONS  */}
                {detailTab === 2 && (
                  <div>
                    <div className="catalog-tab-toolbar">
                      <span className="catalog-tab-count">{selectedSku.relations.length} relation{selectedSku.relations.length !== 1 ? "s" : ""} defined</span>
                      <button className="btn btn--primary btn--sm" onClick={openAddRelation}><Plus size={13} /> Add Relation</button>
                    </div>
                    {selectedSku.relations.length > 0 ? (
                      <div className="table-wrapper">
                        <table className="data-table">
                          <thead><tr>
                            <th>Relation Type</th>
                            <th>Target SKU</th>
                            <th>Code</th>
                            <th>Notes</th>
                            <th>Actions</th>
                          </tr></thead>
                          <tbody>
                            {selectedSku.relations.map(r => (
                              <tr key={r.id}>
                                <td>
                                  <span className="catalog-relation-badge" style={{ background: RELATION_COLORS[r.relationType] + "18", color: RELATION_COLORS[r.relationType], border: `1px solid ${RELATION_COLORS[r.relationType]}33` }}>
                                    {r.relationType}
                                  </span>
                                </td>
                                <td style={{ fontWeight: 600 }}>{r.targetSkuName}</td>
                                <td><code className="catalog-field-code">{r.targetSkuCode}</code></td>
                                <td style={{ fontSize: 12, color: "var(--text-secondary)" }}>{r.notes || ""}</td>
                                <td>
                                  <button className="link-btn" title="Edit" onClick={() => openEditRelation(r)}><Pencil size={15} /></button>
                                  <button className="link-btn" title="Delete" style={{ color: "#ef4444" }} onClick={() => handleRelationDelete(r.id)}><Trash2 size={15} /></button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="catalog-empty-state">
                        <Link2 size={36} opacity={0.25} />
                        <p>No relations defined yet.<br/>Click "Add Relation" to link this SKU to others.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="catalog-no-selection">
              <Tag size={52} opacity={0.18} />
              <p>Select a SKU from the list to view its details</p>
              <button className="btn btn--primary" onClick={openAddSku}><Plus size={14} /> Add New SKU</button>
            </div>
          )}
        </div>
      </div>

      {/*  SKU Modal  */}
      {skuModal && (
        <Modal title={editSku ? "Edit SKU" : "New SKU"} onClose={() => setSkuModal(false)}>
          <form onSubmit={handleSkuSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">SKU Code</label><input className="form-input" required placeholder="e.g. SKU-011" value={skuForm.code ?? ""} onChange={e => setSkuForm({ ...skuForm, code: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Name</label><input className="form-input" required placeholder="Product name" value={skuForm.name ?? ""} onChange={e => setSkuForm({ ...skuForm, name: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Label</label><input className="form-input" placeholder="Short label" value={skuForm.label ?? ""} onChange={e => setSkuForm({ ...skuForm, label: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Category</label><select className="form-select" value={skuForm.category ?? "Electronics"} onChange={e => setSkuForm({ ...skuForm, category: e.target.value })}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Class</label><select className="form-select" value={skuForm.skuClass ?? "Physical"} onChange={e => setSkuForm({ ...skuForm, skuClass: e.target.value as SkuClass })}>{SKU_CLASSES.map(c => <option key={c}>{c}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Status</label><select className="form-select" value={skuForm.status ?? "Active"} onChange={e => setSkuForm({ ...skuForm, status: e.target.value as SkuStatus })}>{SKU_STATUSES.map(s => <option key={s}>{s}</option>)}</select></div>
              <div className="form-field">
                <label className="form-label">Color</label>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input type="color" value={skuForm.color ?? "#6366f1"} onChange={e => setSkuForm({ ...skuForm, color: e.target.value })} style={{ width: 38, height: 32, border: "1px solid var(--border)", borderRadius: 6, cursor: "pointer", padding: 2 }} />
                  <input className="form-input" value={skuForm.color ?? "#6366f1"} onChange={e => setSkuForm({ ...skuForm, color: e.target.value })} placeholder="#6366f1" style={{ flex: 1 }} />
                </div>
              </div>
              <div className="form-field"><label className="form-label">Icon (emoji)</label><input className="form-input" placeholder="" value={skuForm.icon ?? ""} onChange={e => setSkuForm({ ...skuForm, icon: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Cost ($)</label><input className="form-input" type="number" min="0" step="0.01" value={skuForm.cost ?? 0} onChange={e => setSkuForm({ ...skuForm, cost: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Price ($)</label><input className="form-input" type="number" min="0" step="0.01" required value={skuForm.price ?? 0} onChange={e => setSkuForm({ ...skuForm, price: Number(e.target.value) })} /></div>
              <div className="form-field"><label className="form-label">Unit of Measure</label><input className="form-input" placeholder="ea, seat/yr, month..." value={skuForm.unit ?? ""} onChange={e => setSkuForm({ ...skuForm, unit: e.target.value })} /></div>
              <div className="form-field span-2"><label className="form-label">Description</label><textarea className="form-input" rows={2} placeholder="Product description..." value={skuForm.description ?? ""} onChange={e => setSkuForm({ ...skuForm, description: e.target.value })} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setSkuModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">{editSku ? "Save Changes" : "Add SKU"}</button>
            </div>
          </form>
        </Modal>
      )}

      {/*  Field Modal  */}
      {fieldModal && (
        <Modal title={editField ? "Edit Field" : "Add Field"} onClose={() => setFieldModal(false)}>
          <form onSubmit={handleFieldSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Field Name (camelCase key)</label><input className="form-input" required placeholder="e.g. screenSize" value={fieldForm.name ?? ""} onChange={e => setFieldForm({ ...fieldForm, name: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Label (display name)</label><input className="form-input" required placeholder="e.g. Screen Size" value={fieldForm.label ?? ""} onChange={e => setFieldForm({ ...fieldForm, label: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Field Type</label><select className="form-select" value={fieldForm.fieldType ?? "Text"} onChange={e => setFieldForm({ ...fieldForm, fieldType: e.target.value as SkuFieldType })}>{FIELD_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Required</label><select className="form-select" value={fieldForm.required ? "Yes" : "No"} onChange={e => setFieldForm({ ...fieldForm, required: e.target.value === "Yes" })}><option>No</option><option>Yes</option></select></div>
              {fieldForm.fieldType === "Select" && (
                <div className="form-field span-2"><label className="form-label">Options (comma-separated)</label><input className="form-input" placeholder="Option 1, Option 2, Option 3" value={fieldOptions} onChange={e => setFieldOptions(e.target.value)} /></div>
              )}
              <div className="form-field"><label className="form-label">Default Value</label><input className="form-input" placeholder="Optional default value" value={fieldForm.defaultValue ?? ""} onChange={e => setFieldForm({ ...fieldForm, defaultValue: e.target.value })} /></div>
              <div className="form-field"><label className="form-label">Description</label><input className="form-input" placeholder="Optional field description" value={fieldForm.description ?? ""} onChange={e => setFieldForm({ ...fieldForm, description: e.target.value })} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setFieldModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">{editField ? "Save Changes" : "Add Field"}</button>
            </div>
          </form>
        </Modal>
      )}

      {/*  Relation Modal  */}
      {relationModal && (
        <Modal title={editRelation ? "Edit Relation" : "Add Relation"} onClose={() => setRelationModal(false)}>
          <form onSubmit={handleRelationSubmit}>
            <div className="form-grid">
              <div className="form-field"><label className="form-label">Relation Type</label><select className="form-select" value={relationForm.relationType ?? "Compatible"} onChange={e => setRelationForm({ ...relationForm, relationType: e.target.value as SkuRelationType })}>{RELATION_TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="form-field"><label className="form-label">Target SKU</label><select className="form-select" required value={relationForm.targetSkuId ?? ""} onChange={e => setRelationForm({ ...relationForm, targetSkuId: e.target.value })}><option value=""> Select Target SKU </option>{skuList.filter(s => s.id !== selectedSkuId).map(s => (<option key={s.id} value={s.id}>{s.code}  {s.name}</option>))}</select></div>
              <div className="form-field span-2"><label className="form-label">Notes (optional)</label><input className="form-input" placeholder="Notes about this relation" value={relationForm.notes ?? ""} onChange={e => setRelationForm({ ...relationForm, notes: e.target.value })} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn--outline btn--sm" onClick={() => setRelationModal(false)}>Cancel</button>
              <button type="submit" className="btn btn--primary btn--sm">{editRelation ? "Save Changes" : "Add Relation"}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default ProductCatalog;
