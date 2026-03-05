import { useState, useRef } from "react";

const initialPlants = [
  {
    id: 1, name: "モンステラ", emoji: "🌿", location: "リビング",
    waterInterval: 7, lastWatered: new Date(Date.now() - 5 * 86400000).toISOString(),
    lastFertilized: new Date(Date.now() - 20 * 86400000).toISOString(),
    fertilizeInterval: 30, notes: "明るい日陰が好き", health: "good", color: "#2d5a27",
    photos: [], potSize: 21, potUnit: "cm", potHistory: [],
    purchasedDate: new Date(Date.now() - 120 * 86400000).toISOString().split("T")[0],
  },
  {
    id: 2, name: "サボテン", emoji: "🌵", location: "窓際",
    waterInterval: 14, lastWatered: new Date(Date.now() - 2 * 86400000).toISOString(),
    lastFertilized: new Date(Date.now() - 45 * 86400000).toISOString(),
    fertilizeInterval: 60, notes: "直射日光OK、水やり少なめ", health: "good", color: "#7a8c3a",
    photos: [], potSize: 9, potUnit: "cm", potHistory: [],
    purchasedDate: new Date(Date.now() - 365 * 86400000).toISOString().split("T")[0],
  },
  {
    id: 3, name: "ポトス", emoji: "🌱", location: "寝室",
    waterInterval: 5, lastWatered: new Date(Date.now() - 6 * 86400000).toISOString(),
    lastFertilized: new Date(Date.now() - 10 * 86400000).toISOString(),
    fertilizeInterval: 14, notes: "水を好む、蔓が伸びる", health: "needsWater", color: "#1a6b4a",
    photos: [], potSize: 15, potUnit: "cm", potHistory: [],
    purchasedDate: new Date(Date.now() - 60 * 86400000).toISOString().split("T")[0],
  },
];

const healthEmoji = { good: "💚", needsWater: "💧", warning: "⚠️", sick: "🍂" };
const healthLabel = { good: "元気", needsWater: "水やり必要", warning: "注意", sick: "要確認" };

function getDaysAgo(dateStr) {
  return Math.floor((Date.now() - new Date(dateStr).getTime()) / 86400000);
}

function getWaterUrgency(plant) {
  const ratio = getDaysAgo(plant.lastWatered) / plant.waterInterval;
  if (ratio >= 1) return "overdue";
  if (ratio >= 0.8) return "soon";
  return "ok";
}

function WaterBar({ plant }) {
  const daysAgo = getDaysAgo(plant.lastWatered);
  const pct = Math.min((daysAgo / plant.waterInterval) * 100, 100);
  const urgency = getWaterUrgency(plant);
  const color = urgency === "overdue" ? "#e05c5c" : urgency === "soon" ? "#f0a500" : "#4caf79";
  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#888", marginBottom: 3 }}>
        <span>💧 {daysAgo}日前</span>
        <span>次回: {Math.max(0, plant.waterInterval - daysAgo)}日後</span>
      </div>
      <div style={{ background: "#e8f0e9", borderRadius: 8, height: 7, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 8, transition: "width 0.6s ease" }} />
      </div>
    </div>
  );
}

function PlantCard({ plant, onSelect, onWater }) {
  const urgency = getWaterUrgency(plant);
  const latestPhoto = plant.photos?.[plant.photos.length - 1];
  return (
    <div onClick={() => onSelect(plant)} style={{
      background: "#fff", borderRadius: 20, marginBottom: 12,
      boxShadow: urgency === "overdue" ? "0 2px 16px rgba(224,92,92,0.18)" : "0 2px 12px rgba(0,0,0,0.07)",
      border: urgency === "overdue" ? "1.5px solid #e05c5c33" : "1.5px solid #f0f4f0",
      cursor: "pointer", overflow: "hidden",
    }}>
      {latestPhoto && (
        <div style={{ height: 90, overflow: "hidden", position: "relative" }}>
          <img src={latestPhoto.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <div style={{ position: "absolute", bottom: 6, right: 8, background: "rgba(0,0,0,0.45)", color: "#fff", fontSize: 10, borderRadius: 6, padding: "2px 7px" }}>
            📷 {plant.photos.length}枚
          </div>
        </div>
      )}
      <div style={{ padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: `${plant.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>
            {plant.emoji}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 16, color: "#1a2e1a", fontFamily: "'Noto Serif JP', serif" }}>{plant.name}</span>
              <span style={{ fontSize: 14 }}>{healthEmoji[plant.health]}</span>
            </div>
            <div style={{ fontSize: 12, color: "#7a8f7a", marginTop: 1 }}>📍 {plant.location}</div>
            <WaterBar plant={plant} />
          </div>
          <button onClick={(e) => { e.stopPropagation(); onWater(plant.id); }} style={{
            background: urgency === "overdue" ? "#e05c5c" : urgency === "soon" ? "#f0a500" : "#e8f5e9",
            color: urgency !== "ok" ? "#fff" : "#4caf79",
            border: "none", borderRadius: 12, padding: "8px 12px", fontSize: 11, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", flexShrink: 0,
          }}>💧水やり</button>
        </div>
      </div>
    </div>
  );
}

function PhotoViewer({ photos, startIndex, onClose }) {
  const [idx, setIdx] = useState(startIndex);
  const photo = photos[idx];
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 300, display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "52px 20px 16px", color: "#fff" }}>
        <span style={{ fontSize: 13, opacity: 0.7 }}>{idx + 1} / {photos.length}</span>
        <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", borderRadius: 10, padding: "6px 14px", cursor: "pointer" }}>✕ 閉じる</button>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 10px" }}>
        <img src={photo.url} alt="" style={{ maxWidth: "100%", maxHeight: "65vh", borderRadius: 16, objectFit: "contain" }} />
      </div>
      {photo.caption && <div style={{ color: "#fff", textAlign: "center", padding: "10px 20px", fontSize: 14, opacity: 0.9 }}>{photo.caption}</div>}
      <div style={{ color: "rgba(255,255,255,0.45)", textAlign: "center", fontSize: 11, paddingBottom: 4 }}>
        {new Date(photo.date).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })}
      </div>
      <div style={{ display: "flex", gap: 12, padding: "10px 20px 42px", justifyContent: "center" }}>
        <button onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0}
          style={{ flex: 1, background: "rgba(255,255,255,0.12)", color: "#fff", border: "none", borderRadius: 14, padding: "12px", fontSize: 14, cursor: idx === 0 ? "default" : "pointer", opacity: idx === 0 ? 0.3 : 1 }}>
          ← 前
        </button>
        <button onClick={() => setIdx(i => Math.min(photos.length - 1, i + 1))} disabled={idx === photos.length - 1}
          style={{ flex: 1, background: "rgba(255,255,255,0.12)", color: "#fff", border: "none", borderRadius: 14, padding: "12px", fontSize: 14, cursor: idx === photos.length - 1 ? "default" : "pointer", opacity: idx === photos.length - 1 ? 0.3 : 1 }}>
          次 →
        </button>
      </div>
    </div>
  );
}

function PhotoSection({ plant, onAddPhoto, onDeletePhoto }) {
  const fileRef = useRef();
  const [viewing, setViewing] = useState(null);
  const [captionInput, setCaptionInput] = useState("");
  const [pendingPhoto, setPendingPhoto] = useState(null);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setPendingPhoto({ url: ev.target.result }); setCaptionInput(""); };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const confirmAdd = () => {
    if (!pendingPhoto) return;
    onAddPhoto(plant.id, { url: pendingPhoto.url, caption: captionInput, date: new Date().toISOString() });
    setPendingPhoto(null);
    setCaptionInput("");
  };

  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <span style={{ fontWeight: 700, fontSize: 14, color: "#1a2e1a" }}>📷 フォトジャーナル</span>
        <button onClick={() => fileRef.current.click()} style={{ background: "#2d5a27", color: "#fff", border: "none", borderRadius: 10, padding: "7px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
          ＋ 写真を追加
        </button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFile} />
      </div>

      {pendingPhoto && (
        <div style={{ background: "#f8fcf8", borderRadius: 16, padding: 14, marginBottom: 14, border: "1.5px solid #c8e6c9" }}>
          <img src={pendingPhoto.url} alt="" style={{ width: "100%", borderRadius: 12, maxHeight: 200, objectFit: "cover" }} />
          <input placeholder="コメントを追加（任意）" value={captionInput} onChange={(e) => setCaptionInput(e.target.value)}
            style={{ width: "100%", marginTop: 10, border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "9px 12px", fontSize: 13, boxSizing: "border-box", outline: "none" }} />
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button onClick={confirmAdd} style={{ flex: 1, background: "#2d5a27", color: "#fff", border: "none", borderRadius: 12, padding: "11px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>保存する</button>
            <button onClick={() => setPendingPhoto(null)} style={{ flex: 1, background: "#f0f0f0", color: "#555", border: "none", borderRadius: 12, padding: "11px", fontSize: 13, cursor: "pointer" }}>キャンセル</button>
          </div>
        </div>
      )}

      {plant.photos?.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
          {[...plant.photos].reverse().map((photo, ri) => {
            const realIdx = plant.photos.length - 1 - ri;
            return (
              <div key={realIdx} style={{ position: "relative", borderRadius: 12, overflow: "hidden", aspectRatio: "1", cursor: "pointer" }} onClick={() => setViewing(realIdx)}>
                <img src={photo.url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(transparent,rgba(0,0,0,0.45))", padding: "8px 6px 5px" }}>
                  <div style={{ color: "#fff", fontSize: 9 }}>{new Date(photo.date).toLocaleDateString("ja-JP", { month: "numeric", day: "numeric" })}</div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); onDeletePhoto(plant.id, realIdx); }}
                  style={{ position: "absolute", top: 4, right: 4, background: "rgba(0,0,0,0.5)", color: "#fff", border: "none", borderRadius: 6, width: 22, height: 22, fontSize: 10, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ textAlign: "center", padding: "32px 0", color: "#ccc", fontSize: 13 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
          まだ写真がありません<br />
          <span style={{ fontSize: 12 }}>成長記録を残しましょう</span>
        </div>
      )}

      {viewing !== null && <PhotoViewer photos={plant.photos} startIndex={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}

function DetailModal({ plant, onClose, onWater, onFertilize, onUpdate, onDelete, onAddPhoto, onDeletePhoto }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...plant });
  const [activeTab, setActiveTab] = useState("info");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: "24px 24px 0 0", width: "100%", maxHeight: "88vh", overflowY: "auto", boxSizing: "border-box" }}
        onClick={(e) => e.stopPropagation()}>

        {plant.photos?.length > 0 && (
          <div style={{ position: "relative", height: 160, overflow: "hidden" }}>
            <img src={plant.photos[plant.photos.length - 1].url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 40%, rgba(0,0,0,0.5))" }} />
          </div>
        )}

        <div style={{ padding: "20px 20px 36px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 34 }}>{plant.emoji}</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: 20, fontFamily: "'Noto Serif JP', serif", color: "#1a2e1a" }}>{plant.name}</div>
                <div style={{ fontSize: 12, color: "#7a8f7a" }}>{plant.location} · {healthLabel[plant.health]}</div>
              </div>
            </div>
            <button onClick={onClose} style={{ background: "#f0f4f0", border: "none", borderRadius: 10, padding: "6px 12px", fontSize: 13, cursor: "pointer" }}>✕</button>
          </div>

          <div style={{ display: "flex", background: "#f0f4f0", borderRadius: 14, padding: 4, marginBottom: 18, gap: 4 }}>
            {[["info", "📋 情報"], ["photos", `📷 写真${plant.photos?.length > 0 ? ` (${plant.photos.length})` : ""}`]].map(([v, l]) => (
              <button key={v} onClick={() => setActiveTab(v)} style={{
                flex: 1, background: activeTab === v ? "#fff" : "transparent", border: "none",
                borderRadius: 10, padding: "8px", fontSize: 13, fontWeight: activeTab === v ? 700 : 400,
                color: activeTab === v ? "#1a2e1a" : "#888", cursor: "pointer",
                boxShadow: activeTab === v ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}>{l}</button>
            ))}
          </div>

          {activeTab === "info" && (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 18 }}>
                {[
                  { label: "最後の水やり", value: `${getDaysAgo(plant.lastWatered)}日前`, icon: "💧" },
                  { label: "水やり間隔", value: `${plant.waterInterval}日ごと`, icon: "🔄" },
                  { label: "最後の肥料", value: `${getDaysAgo(plant.lastFertilized)}日前`, icon: "🌾" },
                  { label: "肥料間隔", value: `${plant.fertilizeInterval}日ごと`, icon: "⏱" },
                  { label: "鉢のサイズ", value: plant.potSize ? `${plant.potSize} ${plant.potUnit || "cm"}` : "未設定", icon: "🪴" },
                  { label: "購入日", value: plant.purchasedDate ? (() => { const d = new Date(plant.purchasedDate); const days = Math.floor((Date.now() - d.getTime()) / 86400000); return `${d.toLocaleDateString("ja-JP", { month: "short", day: "numeric" })}（${days}日目）`; })() : "未設定", icon: "🛒" },
                ].map((s) => (
                  <div key={s.label} style={{ background: "#f8fcf8", borderRadius: 14, padding: "12px 14px" }}>
                    <div style={{ fontSize: 20 }}>{s.icon}</div>
                    <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{s.label}</div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: "#1a2e1a" }}>{s.value}</div>
                  </div>
                ))}
              </div>
              {plant.notes && <div style={{ background: "#f8fcf8", borderRadius: 14, padding: "12px 14px", marginBottom: 18, fontSize: 13, color: "#555" }}>📝 {plant.notes}</div>}
              {plant.potHistory?.length > 0 && (
                <div style={{ background: "#f8fcf8", borderRadius: 14, padding: "14px", marginBottom: 18 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "#1a2e1a", marginBottom: 10 }}>🪴 植え替え履歴</div>
                  {[...plant.potHistory].reverse().map((h, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 8, marginBottom: 8, borderBottom: i < plant.potHistory.length - 1 ? "1px solid #e8f0e9" : "none" }}>
                      <div>
                        <span style={{ fontSize: 13, color: "#2d5a27", fontWeight: 600 }}>{h.note}</span>
                      </div>
                      <span style={{ fontSize: 11, color: "#aaa" }}>{new Date(h.date).toLocaleDateString("ja-JP", { year: "numeric", month: "short", day: "numeric" })}</span>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button onClick={() => onWater(plant.id)} style={{ background: "#4caf79", color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>💧 水やり</button>
                <button onClick={() => onFertilize(plant.id)} style={{ background: "#8b6914", color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>🌾 肥料</button>
                <button onClick={() => setEditing(!editing)} style={{ background: "#f0f4f0", color: "#1a2e1a", border: "none", borderRadius: 14, padding: "14px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>✏️ 編集</button>
                <button onClick={() => { onDelete(plant.id); onClose(); }} style={{ background: "#fff0f0", color: "#e05c5c", border: "none", borderRadius: 14, padding: "14px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>🗑 削除</button>
              </div>
              {editing && (
                <div style={{ marginTop: 20, borderTop: "1px solid #f0f4f0", paddingTop: 18 }}>
                  <div style={{ fontWeight: 700, marginBottom: 12, color: "#1a2e1a" }}>植物を編集</div>
                  {[
                    { key: "name", label: "名前", type: "text" },
                    { key: "location", label: "場所", type: "text" },
                    { key: "waterInterval", label: "水やり間隔（日）", type: "number" },
                    { key: "fertilizeInterval", label: "肥料間隔（日）", type: "number" },
                    { key: "notes", label: "メモ", type: "text" },
                  ].map((f) => (
                    <div key={f.key} style={{ marginBottom: 10 }}>
                      <label style={{ fontSize: 12, color: "#888", display: "block", marginBottom: 3 }}>{f.label}</label>
                      <input type={f.type} value={form[f.key]}
                        onChange={(e) => setForm({ ...form, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })}
                        style={{ width: "100%", border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "9px 12px", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
                    </div>
                  ))}
                  <div style={{ marginBottom: 10 }}>
                    <label style={{ fontSize: 12, color: "#888", display: "block", marginBottom: 3 }}>🛒 購入日</label>
                    <input type="date" value={form.purchasedDate || ""}
                      onChange={(e) => setForm({ ...form, purchasedDate: e.target.value })}
                      style={{ width: "100%", border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "9px 12px", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
                  </div>
                  <div style={{ marginBottom: 10 }}>
                    <label style={{ fontSize: 12, color: "#888", display: "block", marginBottom: 3 }}>🪴 鉢のサイズ</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      <input type="number" value={form.potSize || ""} placeholder="例: 15"
                        onChange={(e) => setForm({ ...form, potSize: Number(e.target.value) })}
                        style={{ flex: 1, border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "9px 12px", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
                      <select value={form.potUnit || "cm"} onChange={(e) => setForm({ ...form, potUnit: e.target.value })}
                        style={{ border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "9px 12px", fontSize: 14, background: "#fff", outline: "none" }}>
                        <option value="cm">cm</option>
                        <option value="号">号</option>
                        <option value="inch">inch</option>
                      </select>
                    </div>
                  </div>
                  <button onClick={() => {
                    const prevSize = plant.potSize;
                    const newSize = form.potSize;
                    const history = form.potHistory || [];
                    const updatedHistory = (newSize && newSize !== prevSize)
                      ? [...history, { size: prevSize, unit: plant.potUnit || "cm", date: new Date().toISOString(), note: `${prevSize}${plant.potUnit || "cm"} → ${newSize}${form.potUnit || "cm"}` }]
                      : history;
                    onUpdate({ ...form, potHistory: updatedHistory });
                    setEditing(false); onClose();
                  }}
                    style={{ width: "100%", background: "#2d5a27", color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 8 }}>
                    保存する
                  </button>
                </div>
              )}
            </>
          )}

          {activeTab === "photos" && (
            <PhotoSection plant={plant} onAddPhoto={onAddPhoto} onDeletePhoto={onDeletePhoto} />
          )}
        </div>
      </div>
    </div>
  );
}

function AddModal({ onClose, onAdd }) {
  const emojis = ["🌿", "🌵", "🌱", "🌸", "🌺", "🍀", "🌻", "🎋", "🍃", "🌾"];
  const [form, setForm] = useState({ name: "", emoji: "🌿", location: "", waterInterval: 7, fertilizeInterval: 30, notes: "", health: "good", color: "#2d5a27", potSize: "", potUnit: "cm", purchasedDate: new Date().toISOString().split("T")[0] });
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 100, display: "flex", alignItems: "flex-end" }} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: "24px 24px 0 0", padding: "24px 20px 40px", width: "100%", maxHeight: "85vh", overflowY: "auto", boxSizing: "border-box" }}
        onClick={(e) => e.stopPropagation()}>
        <div style={{ fontWeight: 800, fontSize: 18, fontFamily: "'Noto Serif JP', serif", color: "#1a2e1a", marginBottom: 18 }}>🌱 新しい植物を追加</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {emojis.map((e) => (
            <button key={e} onClick={() => setForm({ ...form, emoji: e })}
              style={{ fontSize: 24, background: form.emoji === e ? "#e8f5e9" : "transparent", border: form.emoji === e ? "2px solid #4caf79" : "2px solid transparent", borderRadius: 10, padding: "4px 8px", cursor: "pointer" }}>{e}</button>
          ))}
        </div>
        {[
          { key: "name", label: "植物の名前 *", type: "text" },
          { key: "location", label: "置き場所", type: "text" },
          { key: "waterInterval", label: "水やり間隔（日）", type: "number" },
          { key: "fertilizeInterval", label: "肥料間隔（日）", type: "number" },
          { key: "notes", label: "メモ", type: "text" },
        ].map((f) => (
          <div key={f.key} style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 12, color: "#888", display: "block", marginBottom: 3 }}>{f.label}</label>
            <input type={f.type} value={form[f.key]}
              onChange={(e) => setForm({ ...form, [f.key]: f.type === "number" ? Number(e.target.value) : e.target.value })}
              style={{ width: "100%", border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "10px 12px", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
          </div>
        ))}
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: "#888", display: "block", marginBottom: 3 }}>🛒 購入日</label>
          <input type="date" value={form.purchasedDate}
            onChange={(e) => setForm({ ...form, purchasedDate: e.target.value })}
            style={{ width: "100%", border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "10px 12px", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={{ fontSize: 12, color: "#888", display: "block", marginBottom: 3 }}>🪴 鉢のサイズ（任意）</label>
          <div style={{ display: "flex", gap: 8 }}>
            <input type="number" value={form.potSize} placeholder="例: 15"
              onChange={(e) => setForm({ ...form, potSize: e.target.value === "" ? "" : Number(e.target.value) })}
              style={{ flex: 1, border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "10px 12px", fontSize: 14, boxSizing: "border-box", outline: "none" }} />
            <select value={form.potUnit} onChange={(e) => setForm({ ...form, potUnit: e.target.value })}
              style={{ border: "1.5px solid #e0e8e0", borderRadius: 10, padding: "10px 12px", fontSize: 14, background: "#fff", outline: "none" }}>
              <option value="cm">cm</option>
              <option value="号">号</option>
              <option value="inch">inch</option>
            </select>
          </div>
        </div>
        <button onClick={() => {
          if (!form.name) return;
          onAdd({ ...form, id: Date.now(), lastWatered: new Date().toISOString(), lastFertilized: new Date().toISOString(), photos: [], potHistory: [] });
          onClose();
        }} style={{ width: "100%", background: "#2d5a27", color: "#fff", border: "none", borderRadius: 14, padding: "14px", fontSize: 15, fontWeight: 700, cursor: "pointer", marginTop: 6 }}>
          追加する
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [plants, setPlants] = useState(initialPlants);
  const [selected, setSelected] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState("all");

  const waterPlant = (id) => {
    setPlants(ps => ps.map(p => p.id === id ? { ...p, lastWatered: new Date().toISOString(), health: p.health === "needsWater" ? "good" : p.health } : p));
    setSelected(s => s?.id === id ? { ...s, lastWatered: new Date().toISOString() } : s);
  };
  const fertilizePlant = (id) => {
    setPlants(ps => ps.map(p => p.id === id ? { ...p, lastFertilized: new Date().toISOString() } : p));
    setSelected(s => s?.id === id ? { ...s, lastFertilized: new Date().toISOString() } : s);
  };
  const updatePlant = (updated) => { setPlants(ps => ps.map(p => p.id === updated.id ? updated : p)); setSelected(updated); };
  const deletePlant = (id) => setPlants(ps => ps.filter(p => p.id !== id));
  const addPlant = (plant) => setPlants(ps => [...ps, plant]);

  const addPhoto = (plantId, photo) => {
    setPlants(ps => ps.map(p => p.id === plantId ? { ...p, photos: [...(p.photos || []), photo] } : p));
    setSelected(s => s?.id === plantId ? { ...s, photos: [...(s.photos || []), photo] } : s);
  };
  const deletePhoto = (plantId, photoIndex) => {
    const updater = (p) => p.id !== plantId ? p : { ...p, photos: p.photos.filter((_, i) => i !== photoIndex) };
    setPlants(ps => ps.map(updater));
    setSelected(s => s?.id === plantId ? { ...s, photos: s.photos.filter((_, i) => i !== photoIndex) } : s);
  };

  const overdueCount = plants.filter(p => getWaterUrgency(p) === "overdue").length;
  const urgencyOrder = { overdue: 0, soon: 1, ok: 2 };
  const filtered = plants
    .filter(p => filter === "overdue" ? getWaterUrgency(p) === "overdue" : filter === "soon" ? getWaterUrgency(p) === "soon" : true)
    .sort((a, b) => urgencyOrder[getWaterUrgency(a)] - urgencyOrder[getWaterUrgency(b)]);

  const today = new Date().toLocaleDateString("ja-JP", { month: "long", day: "numeric", weekday: "short" });

  return (
    <div style={{ maxWidth: 390, margin: "0 auto", minHeight: "100vh", background: "#f4f8f4", fontFamily: "'Noto Sans JP', sans-serif", position: "relative", overflowX: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;600;700&family=Noto+Serif+JP:wght@600;700;800&display=swap" rel="stylesheet" />

      <div style={{ background: "#fff", padding: "52px 20px 18px", borderBottom: "1px solid #edf2ed" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <div>
            <div style={{ fontSize: 12, color: "#7a8f7a", marginBottom: 2 }}>{today}</div>
            <div style={{ fontFamily: "'Noto Serif JP', serif", fontWeight: 800, fontSize: 22, color: "#1a2e1a", lineHeight: 1.2 }}>My Plants</div>
            <div style={{ fontSize: 13, color: "#7a8f7a", marginTop: 4 }}>
              {plants.length}株 · {overdueCount > 0 ? `💧${overdueCount}株が水やり必要` : "✅ みんな元気"}
            </div>
          </div>
          <button onClick={() => setShowAdd(true)} style={{ background: "#2d5a27", color: "#fff", border: "none", borderRadius: 16, padding: "10px 16px", fontSize: 22, cursor: "pointer", lineHeight: 1, boxShadow: "0 4px 12px rgba(45,90,39,0.35)" }}>+</button>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
          {[["all", "すべて"], ["overdue", "💧要水やり"], ["soon", "⚡もうすぐ"]].map(([v, l]) => (
            <button key={v} onClick={() => setFilter(v)} style={{
              background: filter === v ? "#2d5a27" : "#f0f4f0", color: filter === v ? "#fff" : "#555",
              border: "none", borderRadius: 20, padding: "6px 14px", fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: "16px 16px 100px" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 20px", color: "#aaa" }}>
            <div style={{ fontSize: 48 }}>🌱</div>
            <div style={{ marginTop: 12, fontSize: 14 }}>植物がありません</div>
            <button onClick={() => setShowAdd(true)} style={{ marginTop: 16, background: "#2d5a27", color: "#fff", border: "none", borderRadius: 14, padding: "12px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>最初の植物を追加</button>
          </div>
        ) : filtered.map(p => <PlantCard key={p.id} plant={p} onSelect={setSelected} onWater={waterPlant} />)}
      </div>

      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 390, background: "#fff", borderTop: "1px solid #edf2ed", display: "flex", padding: "10px 0 24px" }}>
        {[["🏠", "ホーム"], ["📷", "写真"], ["📊", "記録"]].map(([icon, label]) => (
          <button key={label} style={{ flex: 1, background: "none", border: "none", cursor: "pointer", padding: "6px 0" }}>
            <div style={{ fontSize: 22 }}>{icon}</div>
            <div style={{ fontSize: 10, color: label === "ホーム" ? "#2d5a27" : "#aaa", fontWeight: label === "ホーム" ? 700 : 400 }}>{label}</div>
          </button>
        ))}
      </div>

      {selected && (
        <DetailModal
          plant={selected} onClose={() => setSelected(null)}
          onWater={waterPlant} onFertilize={fertilizePlant}
          onUpdate={updatePlant} onDelete={deletePlant}
          onAddPhoto={addPhoto} onDeletePhoto={deletePhoto}
        />
      )}
      {showAdd && <AddModal onClose={() => setShowAdd(false)} onAdd={addPlant} />}
    </div>
  );
}
