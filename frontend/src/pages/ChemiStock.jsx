import React, { useState, useCallback, useEffect } from "react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
 
// ─── STOCK ────────────────────────────────────────────────────────────────────
const INIT_STOCK = [
  {id:"CHM-001",name:"Hydrochloric Acid (HCl)",   cat:"chemical", qty:240,  unit:"L",    unitPrice:85,   minStock:50,  hazard:"corrosive", location:"Zone A-1"},
  {id:"CHM-002",name:"Sodium Hydroxide (NaOH)",   cat:"chemical", qty:180,  unit:"kg",   unitPrice:120,  minStock:40,  hazard:"corrosive", location:"Zone A-2"},
  {id:"CHM-003",name:"Sulfuric Acid (H₂SO₄)",    cat:"chemical", qty:320,  unit:"L",    unitPrice:95,   minStock:30,  hazard:"corrosive", location:"Zone B-1"},
  {id:"CHM-004",name:"Ethanol 95%",               cat:"chemical", qty:180,  unit:"L",    unitPrice:140,  minStock:60,  hazard:"flammable", location:"Zone B-2"},
  {id:"CHM-005",name:"Acetone",                   cat:"chemical", qty:95,   unit:"L",    unitPrice:110,  minStock:30,  hazard:"flammable", location:"Zone C-1"},
  {id:"CHM-006",name:"Isopropyl Alcohol",         cat:"chemical", qty:60,   unit:"L",    unitPrice:130,  minStock:40,  hazard:"flammable", location:"Zone C-2"},
  {id:"CHM-007",name:"Hydrogen Peroxide 30%",     cat:"chemical", qty:45,   unit:"L",    unitPrice:160,  minStock:20,  hazard:"oxidizing", location:"Zone D-1"},
  {id:"RAW-001",name:"Distilled Water",           cat:"raw",      qty:2000, unit:"L",    unitPrice:8,    minStock:500, hazard:"none",      location:"Tank-1"},
  {id:"RAW-002",name:"Caustic Soda Flakes",       cat:"raw",      qty:500,  unit:"kg",   unitPrice:45,   minStock:100, hazard:"corrosive", location:"Store-R1"},
  {id:"RAW-003",name:"Salt (NaCl) Industrial",   cat:"raw",      qty:800,  unit:"kg",   unitPrice:18,   minStock:200, hazard:"none",      location:"Store-R2"},
  {id:"RAW-004",name:"Citric Acid Powder",        cat:"raw",      qty:120,  unit:"kg",   unitPrice:75,   minStock:50,  hazard:"none",      location:"Store-R3"},
  {id:"RAW-005",name:"SLES (Surfactant)",         cat:"raw",      qty:300,  unit:"kg",   unitPrice:95,   minStock:80,  hazard:"none",      location:"Store-R4"},
  {id:"RAW-006",name:"CDEA (Cocamide DEA)",       cat:"raw",      qty:150,  unit:"kg",   unitPrice:210,  minStock:40,  hazard:"none",      location:"Store-R4"},
  {id:"RAW-007",name:"Fragrance Concentrate",    cat:"raw",      qty:80,   unit:"kg",   unitPrice:450,  minStock:20,  hazard:"flammable", location:"Store-R5"},
  {id:"RAW-008",name:"Preservative (Paraben)",   cat:"raw",      qty:40,   unit:"kg",   unitPrice:380,  minStock:10,  hazard:"none",      location:"Store-R5"},
  {id:"BTL-001",name:"Bottle 100ml (Amber)",     cat:"bottle",   qty:500,  unit:"pcs",  unitPrice:12,   minStock:100, hazard:"none",      location:"Store-B1"},
  {id:"BTL-002",name:"Bottle 250ml (Amber)",     cat:"bottle",   qty:800,  unit:"pcs",  unitPrice:18,   minStock:150, hazard:"none",      location:"Store-B1"},
  {id:"BTL-003",name:"Bottle 500ml (Amber)",     cat:"bottle",   qty:1200, unit:"pcs",  unitPrice:25,   minStock:200, hazard:"none",      location:"Store-B1"},
  {id:"BTL-004",name:"Bottle 1L (Amber)",        cat:"bottle",   qty:400,  unit:"pcs",  unitPrice:38,   minStock:100, hazard:"none",      location:"Store-B2"},
  {id:"BTL-005",name:"Bottle 250ml (HDPE)",      cat:"bottle",   qty:600,  unit:"pcs",  unitPrice:8,    minStock:100, hazard:"none",      location:"Store-B2"},
  {id:"BTL-006",name:"Bottle 500ml (HDPE)",      cat:"bottle",   qty:750,  unit:"pcs",  unitPrice:12,   minStock:150, hazard:"none",      location:"Store-B2"},
  {id:"BTL-007",name:"Bottle 1L (HDPE)",         cat:"bottle",   qty:500,  unit:"pcs",  unitPrice:18,   minStock:100, hazard:"none",      location:"Store-B3"},
  {id:"BTL-008",name:"Bottle 5L (HDPE)",         cat:"bottle",   qty:200,  unit:"pcs",  unitPrice:42,   minStock:50,  hazard:"none",      location:"Store-B3"},
  {id:"BTL-009",name:"Jerry Can 20L",            cat:"bottle",   qty:80,   unit:"pcs",  unitPrice:120,  minStock:30,  hazard:"none",      location:"Store-B4"},
  {id:"BTL-010",name:"Drum 200L (Steel)",        cat:"bottle",   qty:42,   unit:"pcs",  unitPrice:1800, minStock:10,  hazard:"none",      location:"Store-B4"},
  {id:"PKG-001",name:"Shrink Cover 100ml",       cat:"package",  qty:2000, unit:"pcs",  unitPrice:1.0,  minStock:400, hazard:"none",      location:"Pack-1"},
  {id:"PKG-002",name:"Shrink Cover 250ml",       cat:"package",  qty:2000, unit:"pcs",  unitPrice:1.5,  minStock:400, hazard:"none",      location:"Pack-1"},
  {id:"PKG-003",name:"Shrink Cover 500ml",       cat:"package",  qty:1800, unit:"pcs",  unitPrice:2.0,  minStock:400, hazard:"none",      location:"Pack-1"},
  {id:"PKG-004",name:"Shrink Cover 1L",          cat:"package",  qty:1500, unit:"pcs",  unitPrice:2.8,  minStock:300, hazard:"none",      location:"Pack-1"},
  {id:"PKG-005",name:"Shrink Cover 5L",          cat:"package",  qty:800,  unit:"pcs",  unitPrice:5.0,  minStock:200, hazard:"none",      location:"Pack-2"},
  {id:"PKG-006",name:"Cardboard Box Small",      cat:"package",  qty:3400, unit:"pcs",  unitPrice:15,   minStock:500, hazard:"none",      location:"Pack-2"},
  {id:"PKG-007",name:"Cardboard Box Medium",     cat:"package",  qty:1200, unit:"pcs",  unitPrice:22,   minStock:300, hazard:"none",      location:"Pack-2"},
  {id:"PKG-008",name:"Cardboard Box Large",      cat:"package",  qty:600,  unit:"pcs",  unitPrice:35,   minStock:150, hazard:"none",      location:"Pack-3"},
  {id:"PKG-009",name:"Box Sealing Tape 48mm",    cat:"package",  qty:450,  unit:"rolls",unitPrice:28,   minStock:50,  hazard:"none",      location:"Pack-3"},
  {id:"PKG-010",name:"Stretch Wrap Film Roll",   cat:"package",  qty:120,  unit:"rolls",unitPrice:180,  minStock:20,  hazard:"none",      location:"Pack-3"},
  {id:"STK-001",name:"Label – Corrosive",        cat:"sticker",  qty:8500, unit:"pcs",  unitPrice:0.8,  minStock:1000,hazard:"none",      location:"Label-1"},
  {id:"STK-002",name:"Label – Flammable",        cat:"sticker",  qty:4200, unit:"pcs",  unitPrice:0.8,  minStock:1000,hazard:"none",      location:"Label-1"},
  {id:"STK-003",name:"Label – Oxidizing",        cat:"sticker",  qty:2100, unit:"pcs",  unitPrice:0.8,  minStock:500, hazard:"none",      location:"Label-1"},
  {id:"STK-004",name:"Product Barcode Label",    cat:"sticker",  qty:12000,unit:"pcs",  unitPrice:0.5,  minStock:2000,hazard:"none",      location:"Label-2"},
  {id:"STK-005",name:"GHS Safety Label",         cat:"sticker",  qty:3600, unit:"pcs",  unitPrice:1.2,  minStock:500, hazard:"none",      location:"Label-2"},
  {id:"STK-006",name:"Batch / Expiry Label",     cat:"sticker",  qty:5000, unit:"pcs",  unitPrice:0.6,  minStock:1000,hazard:"none",      location:"Label-3"},
];
 
const CAT_LABEL = {chemical:"Chemicals",raw:"Raw Materials",bottle:"Bottles",package:"Packages",sticker:"Stickers"};
const CAT_ICON  = {chemical:"⚗️",raw:"🧪",bottle:"🧴",package:"📦",sticker:"🏷️"};
const HAZ_BG    = {corrosive:"#7f1d1d",flammable:"#78350f",oxidizing:"#1e3a5f",toxic:"#3b1d5c",none:"#1e2235"};
const HAZ_TX    = {corrosive:"#fca5a5",flammable:"#fde68a",oxidizing:"#93c5fd",toxic:"#d8b4fe",none:"#64748b"};
const STAGES    = [
  {key:"pending",   label:"Start",      icon:"📋",color:"#818cf8"},
  {key:"processing",label:"Processing", icon:"⚙️", color:"#fbbf24"},
  {key:"final",     label:"Final QC",   icon:"🔬",color:"#22d3ee"},
  {key:"completed", label:"Completed",  icon:"✅",color:"#34d399"},
];
const UNIT_OPTS = {chemical:["L","ml","kg","g"],raw:["L","ml","kg","g"],bottle:["pcs"],package:["pcs","rolls"],sticker:["pcs"]};
 
function statusOf(q,m){if(q<=0)return"out";if(q<m)return"low";return"ok";}
function fmt(n){return Number(n).toLocaleString("en-IN",{maximumFractionDigits:2});}
const UNIT_MEASURES = {
  L: { dimension: "volume", factor: 1 },
  ml: { dimension: "volume", factor: 0.001 },
  kg: { dimension: "mass", factor: 1 },
  g: { dimension: "mass", factor: 0.001 },
  pcs: { dimension: "count", factor: 1 },
  rolls: { dimension: "roll", factor: 1 },
};
function convertQuantity(qty, fromUnit, toUnit){
  const from = UNIT_MEASURES[fromUnit];
  const to = UNIT_MEASURES[toUnit];
  const amount=Number(qty);
  if(!from||!to||from.dimension!==to.dimension||!Number.isFinite(amount)) return null;
  return amount*from.factor/to.factor;
}
 
const makeOrderId = ()=>`ORD-${Date.now().toString().slice(-6)}`;
 
// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App(){
  const [page,   setPage]   = useState("stock");
  const [stock,  setStock]  = useState(INIT_STOCK);
  const [orders, setOrders] = useState([]);
  const [toast,  setToast]  = useState(null);
  const [loading,setLoading]= useState(true);
  const [stockHistory, setStockHistory] = useState([]);
 
  // Stock page
  const [catF,   setCatF]   = useState("all");
  const [srch,   setSrch]   = useState("");
  const [showAdd,setShowAdd]= useState(false);
  const [editIt, setEditIt] = useState(null);
 
  // Order detail modal
  const [selOrd, setSelOrd] = useState(null);
 
  // New-order page
  const [oComp,  setOComp]  = useState("");
  const [oProd,  setOProd]  = useState("");
  const [oBatch, setOBatch] = useState("");
  const [oType,  setOType]  = useState("");
  const [oQty,   setOQty]   = useState("");
  const [oQtyU,  setOQtyU]  = useState("L");
  const [oLines, setOLines] = useState([]);
  const [oErr,   setOErr]   = useState("");
  const [oStep,  setOStep]  = useState(1); // 1=info 2=materials
 
  // Product recipe modal
  const [showRecipe,setShowRecipe]=useState(false);
  const [recipeName,setRecipeName]=useState("");
  const [recipeLines,setRecipeLines]=useState([]);
  const [recipeYieldUnit,setRecipeYieldUnit]=useState("L");
  const [recipes,setRecipes]=useState([]);
  const [appliedRecipe,setAppliedRecipe]=useState(null);
  const [editingRecipeId,setEditingRecipeId]=useState(null);
  const [pickRSku,setPickRSku]=useState("");
  const [pickRQty,setPickRQty]=useState("");
  const [pickRUnit,setPickRUnit]=useState("L");
  const [pickRCat,setPickRCat]=useState("chemical");

  const hydrateRecipeLines = (lines) => {
    const map = Object.fromEntries(stock.map(s=>[s.id,s]));
    return (lines||[]).map(l=>{
      const stockItem = map[l.stockId];
      return {
        ...l,
        name: stockItem?.name || l.name,
        cat: stockItem?.cat || l.cat,
        unitPrice: stockItem?.unitPrice ?? l.unitPrice
      };
    });
  };
 
  const showToast = useCallback((msg,type="ok")=>{
    setToast({msg,type});
    setTimeout(()=>setToast(null),3000);
  },[]);
 
  const API_URL = import.meta.env.VITE_API_URL || "https://winova-wbul.onrender.com";
  const fetchJson = async (url, options) => {
    const res = await fetch(url, options);
    const contentType = res.headers.get("content-type") || "";
    const data = contentType.includes("application/json") ? await res.json() : await res.text();
    if (!res.ok) {
      const body = typeof data === "string" ? data : JSON.stringify(data);
      throw new Error(`Request failed: ${res.status} ${res.statusText} ${body}`.trim());
    }
    return data;
  };
 
  useEffect(()=>{
    const loadData = async ()=>{
      try {
          const [stockData, ordersData, recipesData, historyData] = await Promise.all([
          fetchJson(`${API_URL}/api/stock`),
          fetchJson(`${API_URL}/api/orders`),
          fetchJson(`${API_URL}/api/recipes`),
          fetchJson(`${API_URL}/api/stock/history`)
        ]);
        const sortedStock = [...stockData].sort((a,b)=>a.name.localeCompare(b.name));
        const sortedOrders = [...ordersData].sort((a,b)=>new Date(b.createdAt) - new Date(a.createdAt));
        setStock(sortedStock);
        setOrders(sortedOrders);
        setRecipes(recipesData.map(r=>({
          ...r,
          id: r.id || r._id,
          lines: hydrateRecipeLines(r.lines)
        })));
        setStockHistory(historyData);
      } catch (error) {
        console.error(error);
        showToast("Unable to load database data","err");
      } finally {
        setLoading(false);
      }
    };
    void loadData();
  },[showToast, API_URL]);
 
  const stockMap = Object.fromEntries(stock.map(s=>[s.id,s]));

  const pdfAutoTable = (doc, opts) => {
    if (typeof doc.autoTable === "function") {
      return doc.autoTable(opts);
    }
    if (typeof autoTable === "function") {
      return autoTable(doc, opts);
    }
    if (typeof autoTable.default === "function") {
      return autoTable.default(doc, opts);
    }
    if (typeof autoTable.autoTable === "function") {
      return autoTable.autoTable(doc, opts);
    }
    throw new Error("jspdf-autotable is not available");
  };

  const downloadStockPdf = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    doc.setFontSize(16);
    doc.text("ChemStock Inventory Report", 40, 40);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 40, 56);

    const rows = visStock.map((s) => [
      s.id,
      s.name,
      CAT_LABEL[s.cat] || s.cat,
      fmt(s.qty),
      s.unit,
      `₹${fmt(s.unitPrice)}`,
      `${fmt(s.gstRate || 0)}%`,
      `₹${fmt((s.unitPrice || 0) * (1 + ((s.gstRate || 0) / 100)))}`,
      s.supplier || "-",
      `${fmt(s.minStock)} ${s.unit}`,
      s.location || "-",
      s.hazard || "-",
      statusOf(s.qty, s.minStock) === "ok" ? "In Stock" : statusOf(s.qty, s.minStock) === "low" ? "Low" : "Out",
    ]);

    try {
      pdfAutoTable(doc, {
        startY: 72,
        head: [["SKU", "Product", "Category", "Qty", "Unit", "Price", "GST%", "Rate w/GST", "Supplier", "Min Stock", "Location", "Hazard", "Status"]],
        body: rows,
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [45, 63, 230], textColor: 255 },
        columnStyles: { 1: { cellWidth: 120 }, 2: { cellWidth: 70 }, 7: { cellWidth: 80 }, 8: { cellWidth: 60 } },
        didDrawPage: (data) => {
          const pageCount = doc.getNumberOfPages();
          doc.setFontSize(8);
          doc.text(`Page ${pageCount}`, doc.internal.pageSize.getWidth() - 60, doc.internal.pageSize.getHeight() - 20);
        },
        margin: { left: 40, right: 40, top: 72, bottom: 40 },
      });
      doc.save(`chemstock-stock-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error(error);
      showToast("Unable to generate stock PDF", "err");
    }
  };

  const downloadHistoryPdf = () => {
    const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
    doc.setFontSize(16);
    doc.text("ChemStock History Report", 40, 40);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 40, 56);

    let head = [];
    let rows = [];

    if (historyTab === "orders") {
      head = [["Order ID", "Product", "Company", "Batch", "Qty", "Total", "Stage", "Created"]];
      rows = orders.map((o) => [
        o.id,
        o.productName,
        o.company,
        o.batchNo,
        o.totalQty,
        `₹${fmt(o.total)}`,
        STAGES.find((s) => s.key === o.stage)?.label || o.stage,
        o.createdAt,
      ]);
    } else {
      head = [["Stock ID", "Name", "Action", "Timestamp", "Details"]];
      rows = stockHistory.map((h) => [
        h.stockId,
        h.name || h.stockId,
        h.action,
        h.timestamp,
        h.action === "updated" && h.changes ? Object.keys(h.changes).join(", ") : h.action === "deleted" ? "Item deleted" : "New item",
      ]);
    }

    try {
      pdfAutoTable(doc, {
        startY: 72,
        head,
        body: rows,
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [45, 63, 230], textColor: 255 },
        columnStyles: { 1: { cellWidth: 150 }, 4: { cellWidth: 120 } },
        didDrawPage: (data) => {
          const pageCount = doc.getNumberOfPages();
          doc.setFontSize(8);
          doc.text(`Page ${pageCount}`, doc.internal.pageSize.getWidth() - 60, doc.internal.pageSize.getHeight() - 20);
        },
        margin: { left: 40, right: 40, top: 72, bottom: 40 },
      });
      doc.save(`chemstock-history-${historyTab}-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      console.error(error);
      showToast("Unable to generate history PDF", "err");
    }
  };

  useEffect(()=>{
    if(stock.length && recipes.length){
      setRecipes(prev=>prev.map(r=>({
        ...r,
        lines: hydrateRecipeLines(r.lines)
      })));
    }
  },[stock]);
 
  // ── Stock CRUD ──────────────────────────────────────────────────────────────
  const blankItem = ()=>({name:"",cat:"chemical",qty:"",unit:"L",unitPrice:"",minStock:"",gstRate:0,supplier:"",hazard:"none",location:""});
  const [newItm,setNewItm] = useState(blankItem());
 
  const saveNew=async ()=>{
    if(!newItm.name.trim()) return showToast("Enter product name","err");
    const q=parseFloat(newItm.qty), p=parseFloat(newItm.unitPrice);
    if(isNaN(q)||q<0) return showToast("Invalid quantity","err");
    if(isNaN(p)||p<0) return showToast("Invalid price","err");
    const newItem={
      ...newItm,
      id:`${newItm.cat.slice(0,3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
      qty:q,
      unitPrice:p,
      minStock:parseFloat(newItm.minStock)||0,
      gstRate:parseFloat(newItm.gstRate)||0,
      supplier:newItm.supplier?.trim()||"",
    };
    try {
      const saved = await fetchJson(`${API_URL}/api/stock`, {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify(newItem),
      });
      setStock(prev=>[...prev,saved].sort((a,b)=>a.name.localeCompare(b.name)));
      setShowAdd(false); setNewItm(blankItem());
      showToast("Item added");
    } catch (error) {
      console.error(error);
      showToast("Unable to save item","err");
    }
  };
  const saveEdit=async ()=>{
    if (!editIt) return showToast("Unable to update item: no item selected","err");
    if (!editIt.id) return showToast("Unable to update item: missing ID","err");
    if(!editIt.name.trim()) return showToast("Enter product name","err");
    const updatedItem={
      ...editIt,
      qty:parseFloat(editIt.qty)||0,
      unitPrice:parseFloat(editIt.unitPrice)||0,
      minStock:parseFloat(editIt.minStock)||0,
      gstRate:parseFloat(editIt.gstRate)||0,
      supplier:editIt.supplier?.trim()||"",
    };
    try {
      const saved = await fetchJson(`${API_URL}/api/stock/${encodeURIComponent(editIt.id)}`, {
        method:'PUT',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(updatedItem),
      });
      setStock(prev=>prev.map(s=>s.id===saved.id?saved:s).sort((a,b)=>a.name.localeCompare(b.name)));
      setEditIt(null);
      showToast("Item updated");
    } catch (error) {
      console.error("saveEdit failed", error, updatedItem);
      showToast(`Unable to update item: ${error.message}`,"err");
    }
  };
  const delItem=async (id)=>{
    try {
      await fetch(`${API_URL}/api/stock/${encodeURIComponent(id)}`, { method:'DELETE' });
      setStock(prev=>prev.filter(s=>s.id!==id));
      showToast("Deleted");
    } catch (error) {
      console.error(error);
      showToast("Unable to delete item","err");
    }
  };
 
  // ── Recipe ─────────────────────────────────────────────────────────────────
  const addRecipeLine=()=>{
    if(!pickRSku) return;
    const q=parseFloat(pickRQty);
    if(!q||q<=0) return;
    if(recipeLines.find(l=>l.stockId===pickRSku)){showToast("Already added","err");return;}
    const s=stockMap[pickRSku];
    if(convertQuantity(q,pickRUnit,s.unit)===null){showToast(`Cannot convert ${pickRUnit} to ${s.unit}`,"err");return;}
    setRecipeLines(prev=>[...prev,{stockId:pickRSku,qty:q,unit:pickRUnit,name:s.name,unitPrice:s.unitPrice,cat:s.cat}]);
    setPickRSku(""); setPickRQty("");
  };
  const saveRecipe=async ()=>{
    if(!recipeName.trim()||recipeLines.length===0){showToast("Fill name & add items","err");return;}
    const recipe={name:recipeName.trim(),yieldUnit:recipeYieldUnit,lines:recipeLines};
    try {
      const url = editingRecipeId ? `${API_URL}/api/recipes/${editingRecipeId}` : `${API_URL}/api/recipes`;
      const method = editingRecipeId ? 'PATCH' : 'POST';
      const saved = await fetchJson(url, {
        method,
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(recipe),
      });
      const normalized = { ...saved, id: saved.id || saved._id };
      setRecipes(prev => editingRecipeId ? prev.map(r=> (r.id||r._id)===normalized.id ? {...normalized, lines: hydrateRecipeLines(normalized.lines)} : r) : [...prev,normalized]);
      setShowRecipe(false);
      setEditingRecipeId(null);
      setRecipeName("");
      setRecipeLines([]);
      showToast(editingRecipeId ? "Recipe updated" : "Product recipe saved");
    } catch (error) {
      console.error(error);
      showToast("Unable to save recipe","err");
    }
  };

  const deleteRecipe = async (id) => {
    if (!window.confirm('Delete this recipe? This cannot be undone.')) return;
    try {
      await fetchJson(`${API_URL}/api/recipes/${id}`, { method: 'DELETE' });
      setRecipes(prev => prev.filter(r => (r.id || r._id) !== id));
      if ((editingRecipeId || editingRecipeId === 0) && editingRecipeId === id) {
        setEditingRecipeId(null);
        setShowRecipe(false);
        setRecipeName('');
        setRecipeLines([]);
      }
      showToast('Recipe deleted');
    } catch (error) {
      console.error(error);
      showToast('Unable to delete recipe', 'err');
    }
  };

  const editRecipe = (recipe) => {
    setEditingRecipeId(recipe.id || recipe._id);
    setRecipeName(recipe.name);
    setRecipeLines(hydrateRecipeLines(recipe.lines));
    setRecipeYieldUnit(recipe.yieldUnit || oQtyU);
    setPickRCat(recipe.lines[0]?.cat || 'chemical');
    setPickRUnit(recipe.lines[0]?.unit || 'L');
    setPickRSku('');
    setPickRQty('');
    setShowRecipe(true);
  };
 
  // ── New order helpers ───────────────────────────────────────────────────────
  const applyRecipe=(r,quantity=oQty,outputUnit=oQtyU)=>{
    const outputQty=quantity===""?1:Number(quantity);
    if(!Number.isFinite(outputQty)||outputQty<=0){setOLines([]);setAppliedRecipe(null);showToast("Enter a valid production quantity","err");return false;}
    const yieldUnit=r.yieldUnit || outputUnit;
    const multiplier=convertQuantity(outputQty,outputUnit,yieldUnit);
    if(multiplier===null){setOLines([]);setAppliedRecipe(null);showToast(`Recipe is for ${yieldUnit}; order quantity is in ${outputUnit}`,"err");return false;}
    const lines=[];
    for(const line of r.lines){
      const item=stockMap[line.stockId];
      if(!item){setOLines([]);setAppliedRecipe(null);showToast(`Recipe material ${line.stockId} is not in stock`,"err");return false;}
      const converted=convertQuantity(line.qty,line.unit||item.unit,item.unit);
      if(converted===null||converted<=0){setOLines([]);setAppliedRecipe(null);showToast(`Cannot convert ${line.unit} to ${item.unit} for ${item.name}`,"err");return false;}
      lines.push({...line,name:item.name,cat:item.cat,unitPrice:item.unitPrice,unit:item.unit,qty:Number((converted*multiplier).toFixed(6))});
    }
    setOLines(lines);
    setAppliedRecipe(r);
    return true;
  };
  const lineOk=(l)=>{ const s=stockMap[l.stockId]; return s&&s.qty>=l.qty; };
  const allOk = oLines.length>0&&oLines.every(lineOk);
  const orderTotal = oLines.reduce((s,l)=>s+l.qty*l.unitPrice,0);
 
  const addOLine=()=>{
    const s=stockMap[selPickSku];
    if(!s) return;
    const q=parseFloat(selPickQty); if(!q||q<=0) return;
    if(oLines.find(l=>l.stockId===selPickSku)){showToast("Already added","err");return;}
    const converted=convertQuantity(q,selPickUnit,s.unit);
    if(converted===null){showToast(`Cannot convert ${selPickUnit} to ${s.unit}`,"err");return;}
    setAppliedRecipe(null);
    setOLines(prev=>[...prev,{stockId:selPickSku,qty:Number(converted.toFixed(6)),unit:s.unit,name:s.name,unitPrice:s.unitPrice,cat:s.cat}]);
    setSelPickSku(""); setSelPickQty("");
  };
  const removeOLine=(sid)=>{setAppliedRecipe(null);setOLines(prev=>prev.filter(l=>l.stockId!==sid));};
 
  const [selPickCat,setSelPickCat]=useState("chemical");
  const [selPickSku,setSelPickSku]=useState("");
  const [selPickQty,setSelPickQty]=useState("");
  const [selPickUnit,setSelPickUnit]=useState("L");
 
  const submitOrder=async ()=>{
    if(!oComp.trim()||!oProd.trim()||!oBatch.trim())return setOErr("Fill company, product name and batch number.");
    if(oLines.length===0)return setOErr("Add at least one material.");
    if(!allOk)return setOErr("Fix insufficient stock items before submitting.");
    const id=makeOrderId();
    const now=new Date().toLocaleString("en-IN",{hour12:false});
    const order={
      id,company:oComp,productName:oProd,batchNo:oBatch,productType:oType,
      totalQty:`${oQty} ${oQtyU}`,items:oLines,total:orderTotal,
      stage:"pending",createdAt:now,
      log:[{stage:"pending",time:now,note:"Order created. Stock reserved."}]
    };
    try {
      const saved = await fetchJson(`${API_URL}/api/orders`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify(order),
      });
      setStock(prev=>prev.map(s=>{
        const l=oLines.find(x=>x.stockId===s.id);
        if(!l) return s;
        return {...s,qty:Math.max(0,s.qty-l.qty)};
      }));
      setOrders(prev=>[saved,...prev]);
      setOComp("");setOProd("");setOBatch("");setOType("");setOQty("");setOLines([]);setAppliedRecipe(null);setOStep(1);setOErr("");
      setPage("orders");
      showToast(`${id} created — stock updated!`);
    } catch (error) {
      console.error(error);
      showToast("Unable to save order","err");
    }
  };
 
  const advanceStage=async (oid)=>{
    const keys=STAGES.map(s=>s.key);
    const order = orders.find(o=>o.id===oid);
    if(!order) return;
    const currentIndex = keys.indexOf(order.stage);
    if(currentIndex>=keys.length-1) return;
    const nextStage = keys[currentIndex+1];
    try {
      const saved = await fetchJson(`${API_URL}/api/orders/${encodeURIComponent(oid)}`, {
        method:'PATCH',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ stage: nextStage }),
      });
      setOrders(prev=>prev.map(o=>o.id===oid?saved:o));
      if(selOrd?.id===oid) setSelOrd(saved);
      showToast("Stage advanced!");
    } catch (error) {
      console.error(error);
      showToast("Unable to update order status","err");
    }
  };
 
  // History view page
  const [historyTab, setHistoryTab] = useState("orders");

  const visStock=stock.filter(s=>{
    const mc=catF==="all"||s.cat===catF;
    const ms=s.name.toLowerCase().includes(srch.toLowerCase())||s.id.toLowerCase().includes(srch.toLowerCase());
    return mc&&ms;
  });
  const stats={
    total:stock.length,
    ok:stock.filter(s=>statusOf(s.qty,s.minStock)==="ok").length,
    low:stock.filter(s=>statusOf(s.qty,s.minStock)==="low").length,
    out:stock.filter(s=>statusOf(s.qty,s.minStock)==="out").length,
    active:orders.filter(o=>o.stage!=="completed").length,
    done:orders.filter(o=>o.stage==="completed").length,
  };
 
  if (loading) {
    return (
      <div id="root" style={{padding:"24px",minHeight:"100vh",background:"#06070d",color:"#d1d9e8",fontFamily:"'IBM Plex Mono',monospace"}}>
        <h2 style={{fontFamily:"'Unbounded',sans-serif",fontSize:24}}>Loading data from MongoDB…</h2>
        <p style={{color:"#8899bb",marginTop:12}}>If this keeps running, make sure your backend server is running and MONGODB_URI is configured.</p>
      </div>
    );
  }
 
  return (
    <div id="root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Unbounded:wght@400;700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        body,#root{background:#06070d;color:#d1d9e8;font-family:'IBM Plex Mono',monospace;min-height:100vh}
        ::-webkit-scrollbar{width:4px;height:4px}::-webkit-scrollbar-track{background:#0a0c15}::-webkit-scrollbar-thumb{background:#1e2540;border-radius:2px}
        h1,h2,h3,.display{font-family:'Unbounded',sans-serif}
        input,select,textarea{background:#0a0c15;border:1px solid #1e2540;border-radius:8px;color:#d1d9e8;font-family:'IBM Plex Mono',monospace;font-size:13px;padding:10px 14px;outline:none;width:100%;transition:border-color .15s}
        input:focus,select:focus{border-color:#4f6ef7}
        select option{background:#0a0c15}
        button{cursor:pointer;font-family:'IBM Plex Mono',monospace;border:none;border-radius:8px;font-size:12px;font-weight:500;transition:all .15s;padding:9px 18px}
        .btn-p{background:#2d3fe6;color:#fff}.btn-p:hover{background:#3d4ff0}
        .btn-g{background:#0f1220;color:#6b7898;border:1px solid #1e2540}.btn-g:hover{background:#141829;color:#9ba8c9}
        .btn-s{background:#0a2818;color:#4ade80;border:1px solid #14532d}.btn-s:hover{background:#0d3320}
        .btn-d{background:#2a0a0a;color:#f87171;border:1px solid #4b1c1c}.btn-d:hover{background:#3a1010}
        .btn-w{background:#2a1f00;color:#fbbf24;border:1px solid #4a3500}.btn-w:hover{background:#3a2b00}
        .btn-sm{padding:5px 10px;font-size:11px;border-radius:6px}
        .card{background:#0a0c15;border:1px solid #1e2540;border-radius:14px}
        .card-glow{border-color:#2d3fe644}
        .nav-btn{background:none;border:none;color:#4a5578;font-size:13px;padding:10px 16px;border-radius:8px;font-family:'IBM Plex Mono',monospace;font-weight:500}
        .nav-btn:hover{background:#0f1220;color:#8899bb}
        .nav-btn.act{background:#0f1220;color:#7b90f5;border:1px solid #2d3fe640}
        .row:hover{background:#0d1020}
        .tag{display:inline-block;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:600;font-family:'IBM Plex Mono',monospace}
        .status-ok{background:#0a2818;color:#4ade80;border:1px solid #14532d44}
        .status-low{background:#2a1f00;color:#fbbf24;border:1px solid #4a350044}
        .status-out{background:#2a0a0a;color:#f87171;border:1px solid #4b1c1c44}
        .input-label{font-size:10px;color:#4a5578;display:block;margin-bottom:5px;text-transform:uppercase;letter-spacing:1px}
        .toast{position:fixed;bottom:20px;right:20px;z-index:9999;padding:11px 18px;border-radius:10px;font-size:12px;font-family:'IBM Plex Mono',monospace;pointer-events:none;animation:fadeUp .25s}
        .t-ok{background:#0a2818;border:1px solid #14532d;color:#4ade80}
        .t-err{background:#2a0a0a;border:1px solid #4b1c1c;color:#f87171}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.85);backdrop-filter:blur(8px);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px}
        .modal{background:#09090f;border:1px solid #2d3fe680;border-radius:18px;padding:28px;width:640px;max-width:100%;max-height:92vh;overflow-y:auto}
        .modal-sm{width:500px}
        .divider{border:none;border-top:1px solid #1e2540;margin:16px 0}
        .step-dot{width:8px;height:8px;border-radius:50%}
        @media(max-width:768px){
          .hide-m{display:none!important}
          .grid-cols-6{grid-template-columns:repeat(2,1fr)!important}
          .th-row,.data-row{grid-template-columns:2fr 1fr 1fr auto!important}
          .th-col-hide{display:none}
          .top-bar{flex-direction:column;gap:10px;align-items:flex-start!important}
          .nav-wrap{overflow-x:auto;width:100%;-webkit-overflow-scrolling:touch}
          .modal{padding:18px}
        }
      `}</style>
 
      {/* HEADER */}
      <div style={{background:"#06070d",borderBottom:"1px solid #1e2540",padding:"12px 20px",position:"sticky",top:0,zIndex:50,display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
          <div style={{width:34,height:34,borderRadius:8,background:"#2d3fe6",display:"flex",alignItems:"center",justifyContent:"center",fontSize:17,flexShrink:0}}>⚗️</div>
          <div>
            <div style={{fontFamily:"'Unbounded',sans-serif",fontWeight:900,fontSize:14,color:"#f0f4ff",letterSpacing:".5px"}}>ChemStock Pro</div>
            <div style={{fontSize:9,color:"#2d3fe6",letterSpacing:"2px",textTransform:"uppercase"}}>Chemical ERP System</div>
          </div>
        </div>
        <div className="nav-wrap" style={{display:"flex",gap:4}}>
          {[{k:"stock",l:"📦 Stock"},{k:"orders",l:"🗂️ Orders"},{k:"history",l:"📜 History"},{k:"neworder",l:"＋ New Order"}].map(n=>(
            <button key={n.k} className={`nav-btn${page===n.k?" act":""}`}
              style={n.k==="neworder"?{background:"#2d3fe6",color:"#fff",border:"none"}:{}}
              onClick={()=>setPage(n.k)}>{n.l}</button>
          ))}
        </div>
      </div>
 
      {/* STAT STRIP */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(6,1fr)",gap:8,padding:"14px 20px 0",className:"grid-cols-6"}}>
        {[
          {l:"Total SKUs",   v:stats.total, c:"#7b90f5"},
          {l:"In Stock",     v:stats.ok,    c:"#4ade80"},
          {l:"Low Stock",    v:stats.low,   c:"#fbbf24"},
          {l:"Out of Stock", v:stats.out,   c:"#f87171"},
          {l:"Active Orders",v:stats.active,c:"#a78bfa"},
          {l:"Completed",    v:stats.done,  c:"#34d399"},
        ].map(s=>(
          <div key={s.l} className="card" style={{padding:"11px 14px"}}>
            <div style={{fontSize:9,color:"#4a5578",textTransform:"uppercase",letterSpacing:"1px",marginBottom:3}}>{s.l}</div>
            <div style={{fontFamily:"'Unbounded',sans-serif",fontWeight:900,fontSize:22,color:s.c}}>{s.v}</div>
          </div>
        ))}
      </div>
 
      <div style={{padding:"16px 20px",maxWidth:1400,margin:"0 auto"}}>
 
{/* ══ STOCK PAGE ══════════════════════════════════════════════════════════════ */}
{page==="stock"&&(
  <div>
    <div className="top-bar" style={{display:"flex",gap:10,marginBottom:12,alignItems:"center",flexWrap:"wrap"}}>
      <div style={{position:"relative",flex:1,minWidth:180}}>
        <span style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",color:"#4a5578",fontSize:13}}>🔍</span>
        <input placeholder="Search name or SKU…" value={srch} onChange={e=>setSrch(e.target.value)} style={{paddingLeft:34}}/>
      </div>
      <div style={{display:"flex",gap:4,flexWrap:"wrap"}}>
        {["all","chemical","raw","bottle","package","sticker"].map(c=>(
          <button key={c} className={`nav-btn${catF===c?" act":""}`} style={{padding:"7px 12px",fontSize:11}} onClick={()=>setCatF(c)}>
            {c==="all"?"All":CAT_ICON[c]+" "+CAT_LABEL[c]}
          </button>
        ))}
      </div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
        <button className="btn-g btn-sm" style={{padding:"9px 16px",fontSize:12}} onClick={downloadStockPdf}>Download PDF</button>
        <button className="btn-p btn-sm" style={{padding:"9px 16px",fontSize:12}} onClick={()=>{setNewItm(blankItem());setShowAdd(true)}}>+ Add Item</button>
      </div>
    </div>
 
    <div className="card" style={{overflow:"hidden"}}>
      <div className="th-row" style={{display:"grid",gridTemplateColumns:"2.2fr .7fr .9fr .8fr .75fr .8fr .7fr .85fr auto",padding:"8px 16px",fontSize:9,color:"#4a5578",textTransform:"uppercase",letterSpacing:"1px",borderBottom:"1px solid #1e2540"}}>
        <span>Product</span><span>Cat</span><span>Qty</span><span className="th-col-hide">Min</span><span className="th-col-hide">₹/Unit</span><span className="th-col-hide">Location</span><span className="th-col-hide">Hazard</span><span>Status</span><span>Actions</span>
      </div>
      {visStock.length===0&&<div style={{padding:"36px",textAlign:"center",color:"#4a5578",fontSize:13}}>No items found</div>}
      {visStock.map((s,i)=>{
        const st=statusOf(s.qty,s.minStock);
        const pct=s.minStock>0?Math.min(100,(s.qty/(s.minStock*3))*100):100;
        const barC=st==="ok"?"#4ade80":st==="low"?"#fbbf24":"#f87171";
        return(
          <div key={s.id} className="row data-row" style={{display:"grid",gridTemplateColumns:"2.2fr .7fr .9fr .8fr .75fr .8fr .7fr .85fr auto",alignItems:"center",padding:"11px 16px",borderBottom:"1px solid #0d1020",fontSize:12,background:i%2===0?"transparent":"#08090f"}}>
            <div>
              <div style={{fontWeight:600,color:"#c5d0e8",fontSize:12.5}}>{s.name}</div>
              <div style={{fontSize:9,color:"#4a5578",marginTop:1}}>{s.id}</div>
              <div style={{fontSize:10,color:"#8ea3c3",marginTop:6}}>
                Supplier: {s.supplier || "-"} · GST: {fmt(s.gstRate || 0)}% · Rate w/GST: ₹{fmt((s.unitPrice || 0) * (1 + ((s.gstRate || 0) / 100)))}
              </div>
            </div>
            <div><span style={{background:"#0f1220",borderRadius:4,padding:"2px 6px",fontSize:10,color:"#6b7898"}}>{CAT_ICON[s.cat]}</span></div>
            <div>
              <div style={{fontFamily:"'Unbounded',sans-serif",fontWeight:700,fontSize:14,color:"#e2e8f0"}}>{fmt(s.qty)}<span style={{fontSize:10,color:"#4a5578",fontWeight:400,marginLeft:3}}>{s.unit}</span></div>
              <div style={{height:2,background:"#1e2540",borderRadius:1,marginTop:4,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:barC,borderRadius:1}}/></div>
            </div>
            <div className="hide-m" style={{fontSize:11,color:"#4a5578"}}>{s.minStock} {s.unit}</div>
            <div className="hide-m" style={{fontSize:11,color:"#fbbf24"}}>₹{fmt(s.unitPrice)}</div>
            <div className="hide-m" style={{fontSize:10,color:"#4a5578"}}>{s.location}</div>
            <div className="hide-m">{s.hazard!=="none"?<span className="tag" style={{background:HAZ_BG[s.hazard],color:HAZ_TX[s.hazard]}}>{s.hazard}</span>:<span style={{color:"#2d3550",fontSize:11}}>—</span>}</div>
            <div><span className={`tag status-${st}`}>{st==="ok"?"In Stock":st==="low"?"Low":"Out"}</span></div>
            <div style={{display:"flex",gap:5}}>
              <button className="btn-w btn-sm" onClick={()=>setEditIt({...s})}>Edit</button>
              <button className="btn-d btn-sm" onClick={()=>delItem(s.id)}>Del</button>
            </div>
          </div>
        );
      })}
    </div>
    <div style={{fontSize:10,color:"#4a5578",marginTop:8}}>Showing {visStock.length} of {stock.length} items</div>
  </div>
)}
 
{/* ══ ORDERS PAGE ═════════════════════════════════════════════════════════════ */}
{page==="orders"&&(
  <div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16,flexWrap:"wrap",gap:10}}>
      <div>
        <h2 style={{fontFamily:"'Unbounded',sans-serif",fontSize:20,color:"#f0f4ff"}}>Active Orders</h2>
        <div style={{fontSize:11,color:"#4a5578",marginTop:3}}>Track orders from start to completion</div>
      </div>
      <button className="btn-p" onClick={()=>setPage("neworder")}>＋ New Order</button>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:18}}>
      {STAGES.map(st=>{
        const cnt=orders.filter(o=>o.stage===st.key).length;
        return(
          <div key={st.key} className="card" style={{padding:"12px 16px",borderColor:st.color+"33"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
              <span style={{fontSize:18}}>{st.icon}</span>
              <span style={{fontFamily:"'Unbounded',sans-serif",fontWeight:900,fontSize:22,color:st.color}}>{cnt}</span>
            </div>
            <div style={{fontSize:11,fontWeight:600,color:st.color}}>{st.label}</div>
          </div>
        );
      })}
    </div>
    {orders.filter(o=>o.stage!=="completed").length===0?(
      <div className="card" style={{padding:"48px",textAlign:"center",color:"#4a5578"}}>
        <div style={{fontSize:32,marginBottom:10}}>📋</div>
        <div style={{marginBottom:12}}>No active orders</div>
        <button className="btn-p" onClick={()=>setPage("neworder")}>Create First Order</button>
      </div>
    ):(
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {orders.filter(o=>o.stage!=="completed").map(order=>{
          const si=STAGES.find(s=>s.key===order.stage);
          const idx=STAGES.findIndex(s=>s.key===order.stage);
          return(
            <div key={order.id} className="card" style={{padding:"16px 20px",borderColor:si.color+"44",cursor:"pointer"}} onClick={()=>setSelOrd(order)}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12,flexWrap:"wrap",gap:8}}>
                <div>
                  <div style={{fontFamily:"'Unbounded',sans-serif",fontWeight:700,fontSize:14,color:"#f0f4ff"}}>{order.productName}</div>
                  <div style={{fontSize:11,color:"#4a5578",marginTop:2}}>{order.id} · {order.company} · Batch: {order.batchNo}</div>
                  {order.productType&&<div style={{fontSize:10,color:"#4a5578",marginTop:1}}>Type: {order.productType} · {order.totalQty}</div>}
                  <div style={{fontSize:11,color:"#fbbf24",marginTop:3}}>₹{fmt(order.total)}</div>
                </div>
                <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                  <span style={{background:si.color+"22",color:si.color,border:`1px solid ${si.color}44`,borderRadius:20,padding:"4px 12px",fontSize:10,fontWeight:600}}>{si.icon} {si.label}</span>
                  <button className="btn-s btn-sm" onClick={e=>{e.stopPropagation();advanceStage(order.id)}}>Advance →</button>
                </div>
              </div>
              {/* Stepper */}
              <div style={{display:"flex",alignItems:"center",marginBottom:10}}>
                {STAGES.map((st,i)=>{
                  const d=idx>i,cur=idx===i;
                  return(
                    <div key={st.key} style={{display:"flex",alignItems:"center",flex:i<STAGES.length-1?1:"auto"}}>
                      <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                        <div style={{width:26,height:26,borderRadius:"50%",background:d?"#166534":cur?si.color+"33":"#1e2540",border:`2px solid ${d?"#4ade80":cur?si.color:"#2d3550"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,boxShadow:cur?`0 0 8px ${si.color}55`:"none"}}>
                          {d?"✓":st.icon}
                        </div>
                        <div style={{fontSize:8,color:d?"#4ade80":cur?si.color:"#4a5578",marginTop:3,textAlign:"center",whiteSpace:"nowrap"}}>{st.label}</div>
                      </div>
                      {i<STAGES.length-1&&<div style={{flex:1,height:2,background:d?"#166534":"#1e2540",margin:"0 3px",marginBottom:14}}/>}
                    </div>
                  );
                })}
              </div>
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                {order.items.slice(0,5).map(it=>(
                  <span key={it.stockId} style={{background:"#0f1220",border:"1px solid #1e2540",borderRadius:5,padding:"2px 8px",fontSize:10,color:"#8899bb"}}>
                    {it.name} <b style={{color:"#7b90f5"}}>{it.qty} {it.unit}</b>
                  </span>
                ))}
                {order.items.length>5&&<span style={{fontSize:10,color:"#4a5578"}}>+{order.items.length-5} more</span>}
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
)}
 
{/* ══ HISTORY PAGE ════════════════════════════════════════════════════════════ */}
{page==="history"&&(
  <div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:10,marginBottom:16}}>
      <div>
        <h2 style={{fontFamily:"'Unbounded',sans-serif",fontSize:20,color:"#f0f4ff",marginBottom:4}}>History</h2>
        <div style={{fontSize:11,color:"#4a5578"}}>Download order or stock change history as PDF</div>
      </div>
      <button className="btn-g btn-sm" style={{padding:"9px 16px",fontSize:12}} onClick={downloadHistoryPdf}>Download History PDF</button>
    </div>
    
    {/* Tabs */}
    <div style={{display:"flex",gap:4,marginBottom:16,background:"#0a0c15",borderRadius:10,border:"1px solid #1e2540",padding:4,width:"fit-content"}}>
      {[{k:"orders",l:"🗂️ Order History"},{k:"stock",l:"📦 Stock Changes"}].map(t=>(
        <button key={t.k} onClick={()=>setHistoryTab(t.k)} style={{padding:"8px 16px",borderRadius:7,border:"none",fontFamily:"'IBM Plex Mono',monospace",fontSize:12,fontWeight:500,
          background:historyTab===t.k?"#2d3fe6":"transparent",color:historyTab===t.k?"#fff":"#4a5578"}}>
          {t.l}
        </button>
      ))}
    </div>

    {/* Order History Tab */}
    {historyTab==="orders"&&(
      <div>
        <div style={{fontSize:11,color:"#4a5578",marginBottom:16}}>All {orders.length} orders — complete record</div>
        {orders.length===0?(
          <div className="card" style={{padding:"48px",textAlign:"center",color:"#4a5578"}}>
            <div style={{fontSize:32,marginBottom:10}}>📜</div>
            <div>No orders yet. Create your first order.</div>
          </div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {orders.map(order=>{
              const si=STAGES.find(s=>s.key===order.stage);
              return(
                <div key={order.id} className="card" style={{padding:"14px 18px",cursor:"pointer",borderColor:si.color+"33"}} onClick={()=>setSelOrd(order)}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8}}>
                    <div>
                      <div style={{fontFamily:"'Unbounded',sans-serif",fontWeight:700,fontSize:13,color:"#f0f4ff"}}>{order.productName}</div>
                      <div style={{fontSize:10,color:"#4a5578",marginTop:2}}>{order.id} · {order.company} · Batch: {order.batchNo} · {order.createdAt}</div>
                      {order.productType&&<div style={{fontSize:10,color:"#4a5578"}}>Type: {order.productType} · Qty: {order.totalQty}</div>}
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <span style={{fontFamily:"'Unbounded',sans-serif",fontWeight:700,fontSize:14,color:"#fbbf24"}}>₹{fmt(order.total)}</span>
                      <span style={{background:si.color+"22",color:si.color,border:`1px solid ${si.color}44`,borderRadius:20,padding:"3px 10px",fontSize:10,fontWeight:600}}>{si.icon} {si.label}</span>
                    </div>
                  </div>
                  <div style={{display:"flex",gap:5,flexWrap:"wrap",marginTop:8}}>
                    {order.items.slice(0,4).map(it=>(
                      <span key={it.stockId} style={{background:"#0f1220",border:"1px solid #1e2540",borderRadius:4,padding:"2px 7px",fontSize:9,color:"#8899bb"}}>
                        {it.name} {it.qty}{it.unit}
                      </span>
                    ))}
                    {order.items.length>4&&<span style={{fontSize:9,color:"#4a5578",padding:"2px 0"}}>+{order.items.length-4} more…</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    )}

    {/* Stock History Tab */}
    {historyTab==="stock"&&(
      <div>
        <div style={{fontSize:11,color:"#4a5578",marginBottom:16}}>Stock item changes — creation, updates, deletions</div>
        {stockHistory.length===0?(
          <div className="card" style={{padding:"48px",textAlign:"center",color:"#4a5578"}}>
            <div style={{fontSize:32,marginBottom:10}}>📋</div>
            <div>No stock history yet.</div>
          </div>
        ):(
          <div style={{display:"flex",flexDirection:"column",gap:8}}>
            {stockHistory.map((h,i)=>{
              const actionColor={created:"#4ade80",updated:"#fbbf24",deleted:"#f87171"}[h.action];
              const actionIcon={created:"➕",updated:"✏️",deleted:"🗑️"}[h.action];
              const stockName = typeof h.changes === 'object' && h.changes.name ? h.changes.name : h.stockId;
              return(
                <div key={i} className="card" style={{padding:"14px 18px",borderColor:actionColor+"33"}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8}}>
                    <div style={{flex:1}}>
                      <div style={{fontFamily:"'Unbounded',sans-serif",fontWeight:700,fontSize:13,color:"#f0f4ff"}}>{stockName}</div>
                      <div style={{fontSize:10,color:"#4a5578",marginTop:2}}>{h.stockId} · {h.timestamp}</div>
                      <div style={{fontSize:10,color:"#8899bb",marginTop:4}}>
                        {h.action==='created'&&"Item created"}
                        {h.action==='updated'&&Object.keys(h.changes).length>0&&`Updated: ${Object.keys(h.changes).join(", ")}`}
                        {h.action==='deleted'&&"Item deleted"}
                      </div>
                    </div>
                    <span style={{background:actionColor+"22",color:actionColor,border:`1px solid ${actionColor}44`,borderRadius:20,padding:"4px 12px",fontSize:11,fontWeight:600,whiteSpace:"nowrap"}}>
                      {actionIcon} {h.action}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    )}
  </div>
)}
 
{/* ══ NEW ORDER PAGE ══════════════════════════════════════════════════════════ */}
{page==="neworder"&&(
  <div style={{maxWidth:920,margin:"0 auto"}}>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18,flexWrap:"wrap",gap:10}}>
      <div>
        <h2 style={{fontFamily:"'Unbounded',sans-serif",fontSize:20,color:"#f0f4ff"}}>New Order</h2>
        <div style={{fontSize:11,color:"#4a5578",marginTop:2}}>Step {oStep} of 2 — {oStep===1?"Order details":"Materials & stock check"}</div>
      </div>
      <div style={{display:"flex",gap:6,alignItems:"center"}}>
        <button className="btn-p btn-sm" onClick={()=>{setShowRecipe(true);setRecipeName("");setRecipeLines([]);setEditingRecipeId(null);setRecipeYieldUnit(oQtyU);setPickRSku("");setPickRQty("");setPickRUnit("L");setPickRCat("chemical");}}>+ Save Product Recipe</button>
        <button className="btn-g" onClick={()=>setPage("orders")}>Cancel</button>
      </div>
    </div>
 
    {/* Step tabs */}
    <div style={{display:"flex",gap:0,marginBottom:18,background:"#0a0c15",borderRadius:10,border:"1px solid #1e2540",padding:4,width:"fit-content"}}>
      {[{n:1,l:"1 · Order Info"},{n:2,l:"2 · Materials"}].map(s=>(
        <button key={s.n} onClick={()=>setOStep(s.n)} style={{padding:"8px 20px",borderRadius:7,border:"none",fontFamily:"'IBM Plex Mono',monospace",fontSize:12,fontWeight:500,
          background:oStep===s.n?"#2d3fe6":"transparent",color:oStep===s.n?"#fff":"#4a5578"}}>
          {s.l}
        </button>
      ))}
    </div>
 
    {/* ── Step 1: Order Info ── */}
    {oStep===1&&(
      <div className="card" style={{padding:22}}>
        <div style={{fontSize:10,color:"#4a5578",textTransform:"uppercase",letterSpacing:"1px",fontWeight:600,marginBottom:14}}>Order Details</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div>
            <label className="input-label">Company Name *</label>
            <input placeholder="e.g. Acme Chemicals Pvt Ltd" value={oComp} onChange={e=>setOComp(e.target.value)}/>
          </div>
          <div>
            <label className="input-label">Product Name *</label>
            <input placeholder="e.g. Hand Wash (Rose)" value={oProd} onChange={e=>setOProd(e.target.value)}/>
          </div>
          <div>
            <label className="input-label">Batch Number *</label>
            <input placeholder="e.g. BT-2026-0601" value={oBatch} onChange={e=>setOBatch(e.target.value)}/>
          </div>
          <div>
            <label className="input-label">Product Type / Category</label>
            <input placeholder="e.g. Soap, Hand Wash, Sanitizer" value={oType} onChange={e=>setOType(e.target.value)}/>
          </div>
          <div>
            <label className="input-label">Total Quantity to Produce</label>
            <input type="number" placeholder="e.g. 600" value={oQty} onChange={e=>{const value=e.target.value;setOQty(value);if(appliedRecipe)applyRecipe(appliedRecipe,value,oQtyU);}}/>
          </div>
          <div>
            <label className="input-label">Quantity Unit</label>
            <select value={oQtyU} onChange={e=>{const unit=e.target.value;setOQtyU(unit);if(appliedRecipe)applyRecipe(appliedRecipe,oQty,unit);}}>
              {["L","ml","kg","g","pcs"].map(u=><option key={u}>{u}</option>)}
            </select>
          </div>
        </div>
        {oQty&&<div style={{marginTop:14,background:"#0f1220",border:"1px solid #2d3fe640",borderRadius:8,padding:"10px 14px",fontSize:12,color:"#7b90f5"}}>
          📋 Producing <b style={{color:"#fff"}}>{oQty} {oQtyU}</b> of <b style={{color:"#fff"}}>{oProd||"this product"}</b>
          {recipes.length>0&&<span style={{marginLeft:12,color:"#4a5578"}}>· Apply a recipe below to auto-fill materials</span>}
        </div>}
        {recipes.length>0&&(
          <div style={{marginTop:12}}>
            <label className="input-label">Apply Saved Recipe (scales to {oQty||"1"} {oQtyU})</label>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))",gap:8,flexWrap:"wrap"}}>
              {recipes.map((r,i)=>(
                <div key={r.id || i} style={{display:"flex",gap:8,alignItems:"center"}}>
                  <button className="btn-g" style={{fontSize:11,padding:"6px 12px",flex:1}} onClick={()=>{if(applyRecipe(r))setOStep(2);}}>
                    📋 {r.name}
                  </button>
                  <button className="btn-d btn-sm" style={{whiteSpace:"nowrap"}} onClick={()=>editRecipe(r)}>
                    Edit
                  </button>
                  <button className="btn-d btn-sm" style={{whiteSpace:"nowrap"}} onClick={()=>deleteRecipe(r.id || r._id)}>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        <div style={{marginTop:18,display:"flex",justifyContent:"flex-end"}}>
          <button className="btn-p" style={{padding:"11px 28px"}} onClick={()=>{
            if(!oComp.trim()||!oProd.trim()||!oBatch.trim()) return showToast("Fill Company, Product Name and Batch No","err");
            setOStep(2);
          }}>Next: Add Materials →</button>
        </div>
      </div>
    )}
 
    {/* ── Step 2: Materials ── */}
    {oStep===2&&(
      <div>
        {/* Summary bar */}
        <div className="card" style={{padding:"12px 18px",marginBottom:12,display:"flex",gap:16,flexWrap:"wrap",fontSize:12}}>
          <span style={{color:"#4a5578"}}>Company: <b style={{color:"#c5d0e8"}}>{oComp}</b></span>
          <span style={{color:"#4a5578"}}>Product: <b style={{color:"#c5d0e8"}}>{oProd}</b></span>
          <span style={{color:"#4a5578"}}>Batch: <b style={{color:"#c5d0e8"}}>{oBatch}</b></span>
          {oType&&<span style={{color:"#4a5578"}}>Type: <b style={{color:"#c5d0e8"}}>{oType}</b></span>}
          {oQty&&<span style={{color:"#4a5578"}}>Qty: <b style={{color:"#7b90f5"}}>{oQty} {oQtyU}</b></span>}
          {appliedRecipe&&<span style={{color:"#4a5578"}}>Recipe: <b style={{color:"#7b90f5"}}>{appliedRecipe.name}</b></span>}
        </div>
 
        {/* Add material row */}
        <div className="card" style={{padding:18,marginBottom:12}}>
          <div style={{fontSize:10,color:"#4a5578",textTransform:"uppercase",letterSpacing:"1px",fontWeight:600,marginBottom:12}}>Add Material</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1.4fr 1fr 1fr auto",gap:10,alignItems:"end",flexWrap:"wrap"}}>
            <div>
              <label className="input-label">Category</label>
              <select value={selPickCat} onChange={e=>{setSelPickCat(e.target.value);setSelPickSku("");setSelPickUnit(UNIT_OPTS[e.target.value][0]);}}>
                {Object.keys(CAT_LABEL).map(k=><option key={k} value={k}>{CAT_LABEL[k]}</option>)}
              </select>
            </div>
            <div>
              <label className="input-label">Product</label>
              <select value={selPickSku} onChange={e=>{const id=e.target.value;setSelPickSku(id);if(id&&stockMap[id])setSelPickUnit(stockMap[id].unit);}}>
                <option value="">— Select —</option>
                {stock.filter(s=>s.cat===selPickCat).sort((a,b)=>a.name.localeCompare(b.name)).map(s=>(
                  <option key={s.id} value={s.id}>{s.name} (avail: {s.qty} {s.unit})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="input-label">Quantity</label>
              <input type="number" min="0.001" step="any" placeholder="0" value={selPickQty}
                onChange={e=>setSelPickQty(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&addOLine()}/>
            </div>
            <div>
              <label className="input-label">Unit</label>
              <select value={selPickUnit} onChange={e=>setSelPickUnit(e.target.value)}>
                {(UNIT_OPTS[selPickCat]||["pcs"]).map(u=><option key={u}>{u}</option>)}
              </select>
            </div>
            <button className="btn-p" style={{whiteSpace:"nowrap"}} onClick={addOLine}>+ Add</button>
          </div>
 
          {/* Live preview */}
          {selPickSku&&stockMap[selPickSku]&&(()=>{
            const s=stockMap[selPickSku];
            const st=statusOf(s.qty,s.minStock);
            return(
              <div style={{marginTop:10,background:"#0a1628",border:"1px solid #2d3fe640",borderRadius:8,padding:"9px 14px",fontSize:11,display:"flex",justifyContent:"space-between",alignItems:"center",flexWrap:"wrap",gap:8}}>
                <div style={{display:"flex",gap:14,flexWrap:"wrap"}}>
                  <span style={{color:"#7b90f5",fontWeight:600}}>{s.name}</span>
                  <span style={{color:"#4a5578"}}>Avail: <b style={{color:"#fff"}}>{s.qty} {s.unit}</b></span>
                  <span style={{color:"#4a5578"}}>₹{fmt(s.unitPrice)}/{s.unit}</span>
                  <span style={{color:"#4a5578"}}>📍{s.location}</span>
                </div>
                <span className={`tag status-${st}`}>{st==="ok"?"In Stock":st==="low"?"Low Stock":"Out of Stock"}</span>
              </div>
            );
          })()}
        </div>
 
       {/* Lines table */}
{oLines.length > 0 ? (
  <div className="card" style={{overflow:"hidden",marginBottom:12}}>
    {/* ── UPDATED TABLE HEADERS: ADDED AUDIT COLUMNS ── */}
    <div style={{
      display:"grid",
      gridTemplateColumns:"2.2fr .6fr 1fr 1fr 1fr .9fr .9fr .5fr auto",
      padding:"9px 14px",
      fontSize:9,
      color:"#4a5578",
      textTransform:"uppercase",
      letterSpacing:"1px",
      borderBottom:"1px solid #1e2540",
      background:"#0a0d1a",
      alignItems:"center"
    }}>
      <span>Material</span>
      <span>Cat</span>
      <span style={{color:"#a3aed0"}}>Stock in Hand</span>
      <span style={{color:"#c7d2fe"}}>Required</span>
      <span style={{color:"#fcd34d"}}>Difference</span>
      <span className="hide-m">Unit Price</span>
      <span>Subtotal</span>
      <span style={{textAlign:"center"}}>Status</span>
      <span></span>
    </div>

    {oLines.map((l, i) => {
      const s = stockMap[l.stockId];
      const ok = lineOk(l);
      const avail = s?.qty ?? 0;
      
      // Calculate dynamic variance metric
      const varianceValue = l.qty - avail;
      const formattedVariance = varianceValue.toFixed(3).replace(/\.?0+$/, "");

      return (
        <div key={l.stockId} style={{
          display:"grid",
          gridTemplateColumns:"2.2fr .6fr 1fr 1fr 1fr .9fr .9fr .5fr auto",
          alignItems:"center",
          padding:"12px 14px",
          borderTop:"1px solid #0d1020",
          background: ok ? (i % 2 === 0 ? "transparent" : "#08090f") : "#1a0808",
          fontSize:12
        }}>
          {/* Material Info */}
          <div>
            <div style={{fontWeight:600, color: ok ? "#c5d0e8" : "#f87171", fontSize:12}}>{l.name}</div>
            <div style={{fontSize:9, color:"#4a5578", fontFamily:"'IBM Plex Mono',monospace"}}>{l.stockId}</div>
          </div>

          {/* Category Tag */}
          <div>
            <span style={{background:"#0f1220", borderRadius:4, padding:"2px 5px", fontSize:10, color:"#6b7898"}}>
              {CAT_ICON[l.cat]}
            </span>
          </div>

          {/* Column 1: Stock In Hand */}
          <div style={{fontFamily:"'IBM Plex Mono',monospace", color: avail === 0 ? "#64748b" : "#cbd5e1"}}>
            {avail} <span style={{fontSize:10, color:"#4a5578"}}>{l.unit}</span>
          </div>

          {/* Column 2: Required Quantity */}
          <div style={{fontFamily:"'Unbounded',sans-serif", fontWeight:600, color: ok ? "#e2e8f0" : "#ef4444"}}>
            {l.qty} <span style={{fontSize:9, color:"#4a5578", fontFamily:"'IBM Plex Mono',monospace", fontWeight:400}}>{l.unit}</span>
          </div>

          {/* Column 3: Variance / Difference */}
          <div style={{fontFamily:"'IBM Plex Mono',monospace", fontWeight:600}}>
            {ok ? (
              <span style={{color:"#10b981"}}>+{ (avail - l.qty).toFixed(2).replace(/\.?0+$/, "") } {l.unit}</span>
            ) : (
              <span style={{color:"#f59e0b", background:"#451a03", padding:"2px 6px", borderRadius:4, fontSize:11}}>
                -{formattedVariance} {l.unit}
              </span>
            )}
          </div>

          {/* Pricing & Calculations */}
          <div className="hide-m" style={{fontSize:11, color:"#fbbf24"}}>₹{fmt(l.unitPrice)}</div>
          <div style={{fontFamily:"'Unbounded',sans-serif", fontWeight:700, fontSize:12, color:"#4ade80"}}>₹{fmt(l.qty * l.unitPrice)}</div>

          {/* Status Check Icon */}
          <div style={{textAlign:"center"}}>
            {ok ? (
              <span style={{color:"#4ade80", fontSize:16, fontWeight:"bold"}}>✓</span>
            ) : (
              <span style={{color:"#f87171", fontSize:16, fontWeight:"bold"}} title={`Shortage of ${formattedVariance} ${l.unit}`}>✗</span>
            )}
          </div>

          {/* Action Button */}
          <button className="btn-d btn-sm" onClick={() => removeOLine(l.stockId)}>✕</button>
        </div>
      );
    })}

    {/* Table Footer Summary Row */}
    <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", padding:"11px 16px", background:"#080a14", borderTop:"1px solid #1e2540", flexWrap:"wrap", gap:8}}>
      <span style={{fontSize:11, color:"#4a5578"}}>{oLines.length} line(s) · Stock deducted on submit</span>
      <span style={{fontFamily:"'Unbounded',sans-serif", fontWeight:900, fontSize:16, color:"#fbbf24"}}>₹{fmt(orderTotal)}</span>
    </div>
  </div>
) : (
  <div className="card" style={{padding:"28px", textAlign:"center", color:"#4a5578", fontSize:12, border:"1px dashed #1e2540", background:"transparent", marginBottom:12}}>
    Add materials above to begin
  </div>
)}
        {/* Stock check banner */}
        {oLines.length>0&&(
          <div style={{padding:"11px 16px",background:allOk?"#0a2818":"#1a0808",border:`1px solid ${allOk?"#14532d":"#4b1c1c"}`,borderRadius:10,display:"flex",alignItems:"center",gap:10,marginBottom:14}}>
            <span style={{fontSize:20}}>{allOk?"✅":"❌"}</span>
            <div>
              <div style={{fontSize:12,fontWeight:600,color:allOk?"#4ade80":"#f87171"}}>
                {allOk?"All materials available — ready to submit!":"Insufficient stock — fix items marked ✗ before submitting."}
              </div>
            </div>
          </div>
        )}
 
        {oErr&&<div style={{background:"#2a0a0a",border:"1px solid #4b1c1c",color:"#f87171",borderRadius:8,padding:"10px 14px",fontSize:12,marginBottom:12}}>⚠ {oErr}</div>}
 
        <div style={{display:"flex",gap:10,justifyContent:"space-between"}}>
          <button className="btn-g" onClick={()=>setOStep(1)}>← Back</button>
          <button className="btn-p" style={{padding:"11px 28px",opacity:allOk&&oLines.length>0?1:.45}} onClick={submitOrder}>
            🚀 Submit Order & Reserve Stock
          </button>
        </div>
      </div>
    )}
  </div>
)}
 
      </div>{/* /main pad */}
 
{/* ══ ORDER DETAIL MODAL ══════════════════════════════════════════════════════ */}
{selOrd&&(()=>{
  const order=orders.find(o=>o.id===selOrd.id)||selOrd;
  const si=STAGES.find(s=>s.key===order.stage);
  const idx=STAGES.findIndex(s=>s.key===order.stage);
  const done=order.stage==="completed";
  return(
    <div className="overlay" onClick={()=>setSelOrd(null)}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
          <div>
            <h2 style={{fontFamily:"'Unbounded',sans-serif",fontSize:18,color:"#f0f4ff"}}>{order.productName}</h2>
            <div style={{fontSize:10,color:"#4a5578",marginTop:3}}>{order.id} · {order.company} · Batch: {order.batchNo}</div>
            {order.productType&&<div style={{fontSize:10,color:"#4a5578"}}>Type: {order.productType} · {order.totalQty}</div>}
            <div style={{fontSize:12,color:"#fbbf24",marginTop:4,fontWeight:600}}>₹{fmt(order.total)}</div>
          </div>
          <button className="btn-g btn-sm" onClick={()=>setSelOrd(null)}>✕</button>
        </div>
 
        {/* Stepper */}
        <div style={{display:"flex",alignItems:"center",background:"#06070d",borderRadius:10,padding:"14px",marginBottom:18}}>
          {STAGES.map((st,i)=>{
            const d=idx>i,cur=idx===i;
            return(
              <div key={st.key} style={{display:"flex",alignItems:"center",flex:i<STAGES.length-1?1:"auto"}}>
                <div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
                  <div style={{width:36,height:36,borderRadius:"50%",background:d?"#166534":cur?si.color+"33":"#1e2540",border:`2px solid ${d?"#4ade80":cur?si.color:"#2d3550"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,boxShadow:cur?`0 0 12px ${si.color}55`:"none"}}>
                    {d?"✓":st.icon}
                  </div>
                  <div style={{fontSize:9,color:d?"#4ade80":cur?si.color:"#4a5578",marginTop:4,textAlign:"center",fontWeight:600}}>{st.label}</div>
                </div>
                {i<STAGES.length-1&&<div style={{flex:1,height:2,background:d?"#166534":"#1e2540",margin:"0 4px",marginBottom:14}}/>}
              </div>
            );
          })}
        </div>
 
        {/* Items */}
        <div style={{marginBottom:14}}>
          <div style={{fontSize:10,color:"#4a5578",textTransform:"uppercase",letterSpacing:"1px",fontWeight:600,marginBottom:8}}>Materials Used</div>
          <div style={{maxHeight:220,overflowY:"auto"}}>
            {order.items.map(it=>(
              <div key={it.stockId} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 12px",background:"#0a0c15",borderRadius:8,marginBottom:6,border:"1px solid #1e2540"}}>
                <div>
                  <div style={{fontSize:12,color:"#c5d0e8",fontWeight:600}}>{it.name}</div>
                  <div style={{fontSize:9,color:"#4a5578"}}>{it.stockId} · ₹{fmt(it.unitPrice)}/{it.unit}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <div style={{fontFamily:"'Unbounded',sans-serif",fontWeight:700,fontSize:14,color:"#7b90f5"}}>{it.qty} {it.unit}</div>
                  <div style={{fontSize:10,color:"#4ade80"}}>₹{fmt(it.qty*it.unitPrice)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
 
        {/* Log */}
        <div style={{marginBottom:16}}>
          <div style={{fontSize:10,color:"#4a5578",textTransform:"uppercase",letterSpacing:"1px",fontWeight:600,marginBottom:8}}>Stage History</div>
          {order.log.map((l,i)=>{
            const ss=STAGES.find(s=>s.key===l.stage);
            return(
              <div key={i} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
                <div style={{width:24,height:24,borderRadius:"50%",background:ss?.color+"22",border:`1px solid ${ss?.color||"#2d3550"}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,flexShrink:0}}>{ss?.icon}</div>
                <div>
                  <div style={{fontSize:11,color:ss?.color||"#c5d0e8",fontWeight:600}}>{ss?.label}</div>
                  <div style={{fontSize:11,color:"#6b7898"}}>{l.note}</div>
                  <div style={{fontSize:9,color:"#4a5578"}}>🕐 {l.time}</div>
                </div>
              </div>
            );
          })}
        </div>
 
        {!done?(
          <button className="btn-s" style={{width:"100%",padding:"11px",fontSize:13}} onClick={()=>advanceStage(order.id)}>
            Advance to {STAGES[idx+1]?.label} →
          </button>
        ):(
          <div style={{background:"#0a2818",border:"1px solid #14532d",borderRadius:10,padding:"12px",textAlign:"center",color:"#4ade80",fontWeight:600,fontSize:13}}>✅ Order Completed & Dispatched</div>
        )}
      </div>
    </div>
  );
})()}
 
{/* ══ RECIPE MODAL ════════════════════════════════════════════════════════════ */}
{showRecipe&&(
  <div className="overlay" onClick={()=>{setShowRecipe(false);setEditingRecipeId(null);}}>
    <div className="modal modal-sm" onClick={e=>e.stopPropagation()}>
      <h2 style={{fontFamily:"'Unbounded',sans-serif",fontSize:17,color:"#f0f4ff",marginBottom:4}}>{editingRecipeId ? "Edit Product Recipe" : "Save Product Recipe"}</h2>
      <div style={{fontSize:11,color:"#4a5578",marginBottom:16}}>Define required materials for 1 output unit. Ingredient units are converted to match stock before checking or deducting.</div>
 
      <div style={{marginBottom:14}}>
        <label className="input-label">Recipe / Product Name *</label>
        <input placeholder="e.g. Hand Wash 500ml formula" value={recipeName} onChange={e=>setRecipeName(e.target.value)}/>
      </div>
      <div style={{marginBottom:14}}>
        <label className="input-label">Recipe yield unit (basis for 1 recipe)</label>
        <select value={recipeYieldUnit} onChange={e=>setRecipeYieldUnit(e.target.value)}>
          {["L","ml","kg","g","pcs"].map(u=><option key={u}>{u}</option>)}
        </select>
      </div>
 
      <div style={{display:"grid",gridTemplateColumns:"1fr 1.2fr 1fr 1fr auto",gap:8,alignItems:"end",marginBottom:12}}>
        <div>
          <label className="input-label">Category</label>
          <select value={pickRCat} onChange={e=>{setPickRCat(e.target.value);setPickRSku("");setPickRUnit(UNIT_OPTS[e.target.value][0]);}}>
            {Object.keys(CAT_LABEL).map(k=><option key={k} value={k}>{CAT_LABEL[k]}</option>)}
          </select>
        </div>
        <div>
          <label className="input-label">Material</label>
          <select value={pickRSku} onChange={e=>{const id=e.target.value;setPickRSku(id);if(id&&stockMap[id])setPickRUnit(stockMap[id].unit);}}>
            <option value="">— Select —</option>
            {stock.filter(s=>s.cat===pickRCat).sort((a,b)=>a.name.localeCompare(b.name)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label className="input-label">Qty per unit</label>
          <input type="number" placeholder="0" value={pickRQty} onChange={e=>setPickRQty(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addRecipeLine()}/>
        </div>
        <div>
          <label className="input-label">Unit</label>
          <select value={pickRUnit} onChange={e=>setPickRUnit(e.target.value)}>
            {(UNIT_OPTS[pickRCat]||["pcs"]).map(u=><option key={u}>{u}</option>)}
          </select>
        </div>
        <button className="btn-p btn-sm" style={{marginTop:16}} onClick={addRecipeLine}>+</button>
      </div>
 
      {recipeLines.length>0&&(
        <div style={{background:"#0a0c15",border:"1px solid #1e2540",borderRadius:8,overflow:"hidden",marginBottom:14}}>
          {recipeLines.map((l)=>(
            <div key={l.stockId} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 12px",borderBottom:"1px solid #0d1020",fontSize:12}}>
              <div>
                <div style={{color:"#c5d0e8"}}>{l.name}</div>
                <div style={{fontSize:9,color:"#4a5578"}}>{l.stockId}</div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontFamily:"'Unbounded',sans-serif",fontWeight:700,fontSize:13,color:"#7b90f5"}}>{l.qty} {l.unit}</span>
                <button className="btn-d btn-sm" onClick={()=>setRecipeLines(p=>p.filter(x=>x.stockId!==l.stockId))}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
 
      <div style={{display:"flex",gap:10}}>
        <button className="btn-g" style={{flex:1}} onClick={()=>{setShowRecipe(false);setEditingRecipeId(null);}} >Cancel</button>
        <button className="btn-p" style={{flex:1}} onClick={saveRecipe}>{editingRecipeId ? "Update Recipe" : "Save Recipe"}</button>
      </div>
    </div>
  </div>
)}
 
{/* ══ ADD / EDIT ITEM MODAL ═══════════════════════════════════════════════════ */}
{(showAdd||editIt)&&(()=>{
  const it=editIt||newItm;
  const setIt=editIt?setEditIt:setNewItm;
  const title=editIt?"Edit Item":"Add New Item";
  const onSave=editIt?saveEdit:saveNew;
  const onClose=editIt?()=>setEditIt(null):()=>setShowAdd(false);
  return(
    <div className="overlay" onClick={onClose}>
      <div className="modal modal-sm" onClick={e=>e.stopPropagation()}>
        <h2 style={{fontFamily:"'Unbounded',sans-serif",fontSize:17,color:"#f0f4ff",marginBottom:18}}>{title}</h2>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11,marginBottom:18}}>
          <div style={{gridColumn:"1/-1"}}>
            <label className="input-label">Product Name *</label>
            <input placeholder="e.g. Ethanol 95%" value={it.name} onChange={e=>setIt(p=>({...p,name:e.target.value}))}/>
          </div>
          <div>
            <label className="input-label">Category</label>
            <select value={it.cat} onChange={e=>setIt(p=>({...p,cat:e.target.value,unit:UNIT_OPTS[e.target.value][0]}))}>
              {Object.keys(CAT_LABEL).map(k=><option key={k} value={k}>{CAT_LABEL[k]}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Unit</label>
            <select value={it.unit} onChange={e=>setIt(p=>({...p,unit:e.target.value}))}>
              {(UNIT_OPTS[it.cat]||["pcs"]).map(u=><option key={u}>{u}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">Current Quantity *</label>
            <input type="number" placeholder="0" value={it.qty} onChange={e=>setIt(p=>({...p,qty:e.target.value}))}/>
          </div>
          <div>
            <label className="input-label">Min Stock Alert</label>
            <input type="number" placeholder="0" value={it.minStock} onChange={e=>setIt(p=>({...p,minStock:e.target.value}))}/>
          </div>
          <div>
            <label className="input-label">Price per Unit (₹) *</label>
            <input type="number" placeholder="0.00" value={it.unitPrice} onChange={e=>setIt(p=>({...p,unitPrice:e.target.value}))}/>
          </div>
          <div>
            <label className="input-label">GST Rate (%)</label>
            <input type="number" placeholder="18" value={it.gstRate} onChange={e=>setIt(p=>({...p,gstRate:e.target.value}))}/>
          </div>
          <div>
            <label className="input-label">Supplier</label>
            <input placeholder="e.g. Acme Suppliers" value={it.supplier} onChange={e=>setIt(p=>({...p,supplier:e.target.value}))}/>
          </div>
          <div>
            <label className="input-label">Hazard Type</label>
            <select value={it.hazard} onChange={e=>setIt(p=>({...p,hazard:e.target.value}))}>
              {["none","corrosive","flammable","oxidizing","toxic"].map(h=><option key={h}>{h}</option>)}
            </select>
          </div>
          <div style={{gridColumn:"1/-1"}}>
            <label className="input-label">Storage Location</label>
            <input placeholder="e.g. Zone A-1" value={it.location} onChange={e=>setIt(p=>({...p,location:e.target.value}))}/>
          </div>
        </div>
        <div style={{display:"flex",gap:10}}>
          <button className="btn-g" style={{flex:1}} onClick={onClose}>Cancel</button>
          <button className="btn-p" style={{flex:1}} onClick={onSave}>Save</button>
        </div>
      </div>
    </div>
  );
})()}
 
      {toast&&<div className={`toast t-${toast.type}`}>{toast.msg}</div>}
    </div>
  );
}
 