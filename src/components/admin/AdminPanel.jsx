import { useMemo, useState } from "react";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "../../config/firebase.js";
import { CHAIN_COLORS, CHAINS, GAMES } from "../../config/constants.js";
import { arcadeHasStatus, getGameEntry, summarizeGame } from "../../utils/status.js";
import ArcadeForm from "./ArcadeForm.jsx";
import MachineStatusEditor from "./MachineStatusEditor.jsx";
import ConfirmDialog from "../ui/ConfirmDialog.jsx";
import StatusIcon from "../ui/StatusIcon.jsx";
import {
  IconArrowLeft,
  IconEdit,
  IconPlus,
  IconPulse,
  IconSearch,
  IconTrash,
} from "../ui/Icons.jsx";

export default function AdminPanel({ arcades, onExit }) {
  const [editing, setEditing] = useState(null); // null | "new" | arcade
  const [statusEditing, setStatusEditing] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [chainFilter, setChainFilter] = useState("");
  const [error, setError] = useState(null);

  const stats = useMemo(() => {
    let maimai = 0;
    let chunithm = 0;
    let tracked = 0;
    for (const a of arcades) {
      maimai += a.games?.maimai ?? 0;
      chunithm += a.games?.chunithm ?? 0;
      if (arcadeHasStatus(a)) tracked += 1;
    }
    return { total: arcades.length, maimai, chunithm, tracked };
  }, [arcades]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return arcades.filter((a) => {
      if (chainFilter && a.chain !== chainFilter) return false;
      if (q) {
        const hay = `${a.name} ${a.branch} ${a.chain} ${a.planningArea}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [arcades, search, chainFilter]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteDoc(doc(db, "arcades", pendingDelete.id));
      setPendingDelete(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  if (statusEditing !== null) {
    return (
      <section className="admin-page">
        <MachineStatusEditor
          key={statusEditing.id}
          arcade={statusEditing}
          onDone={() => setStatusEditing(null)}
          onCancel={() => setStatusEditing(null)}
        />
      </section>
    );
  }

  if (editing !== null) {
    return (
      <section className="admin-page">
        <ArcadeForm
          key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? null : editing}
          onDone={() => setEditing(null)}
          onCancel={() => setEditing(null)}
        />
      </section>
    );
  }

  return (
    <section className="admin-page">
      <div className="page-top-bar">
        <div className="page-title-block">
          <h2>Admin dashboard</h2>
          <p>Manage live Firestore arcade listings, pricing, and cabinet health reports</p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn btn-primary" onClick={() => setEditing("new")}>
            <IconPlus size={15} />
            New arcade
          </button>
          <button type="button" className="btn" onClick={onExit}>
            <IconArrowLeft size={15} />
            Back to Explore
          </button>
        </div>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-label">Locations</div>
          <div className="stat-value">{stats.total}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">maimai cabs</div>
          <div className="stat-value">{stats.maimai}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">CHUNITHM cabs</div>
          <div className="stat-value">{stats.chunithm}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Status tracked</div>
          <div className="stat-value">
            {stats.tracked}/{stats.total}
          </div>
        </div>
      </div>

      <div className="admin-toolbar">
        <div className="search-box">
          <span className="search-box-icon">
            <IconSearch size={15} />
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by branch, area…"
            aria-label="Filter admin table"
          />
        </div>

        <select
          value={chainFilter}
          onChange={(e) => setChainFilter(e.target.value)}
          aria-label="Filter by chain"
        >
          <option value="">All chains</option>
          {CHAINS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="admin-table-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Branch</th>
                <th>Chain</th>
                <th>Area</th>
                <th>maimai</th>
                <th>CHUNITHM</th>
                <th>Other games</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const maiSum = summarizeGame(getGameEntry(a, "maimai"));
                const chuSum = summarizeGame(getGameEntry(a, "chunithm"));
                const others = GAMES.slice(2)
                  .filter((g) => a.games?.[g.key] > 0)
                  .map((g) => g.label)
                  .join(", ");

                return (
                  <tr key={a.id}>
                    <td className="admin-cell-branch">{a.branch}</td>
                    <td>
                      <span
                        className="chain-badge"
                        style={{ background: CHAIN_COLORS[a.chain] || "#64748b" }}
                      >
                        {a.chain}
                      </span>
                    </td>
                    <td>{a.planningArea}</td>
                    <td className="admin-cell-num">
                      <span className="admin-status-inline">
                        <span>{a.games?.maimai ?? 0}</span>
                        {maiSum && <StatusIcon status={maiSum.worst} size={14} />}
                      </span>
                    </td>
                    <td className="admin-cell-num">
                      <span className="admin-status-inline">
                        <span>{a.games?.chunithm ?? 0}</span>
                        {chuSum && <StatusIcon status={chuSum.worst} size={14} />}
                      </span>
                    </td>
                    <td className="admin-cell-dim">{others || "—"}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setEditing(a)}
                        >
                          <IconEdit size={13} />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setStatusEditing(a)}
                        >
                          <IconPulse size={13} />
                          Status
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => setPendingDelete(a)}
                          aria-label={`Delete ${a.name}`}
                          title="Delete arcade"
                        >
                          <IconTrash size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {pendingDelete && (
        <ConfirmDialog
          title="Delete arcade?"
          message={`Permanently remove "${pendingDelete.name}" from Firestore? This cannot be undone.`}
          confirmLabel="Delete"
          danger
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </section>
  );
}
