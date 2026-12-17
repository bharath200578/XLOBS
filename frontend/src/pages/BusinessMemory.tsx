import { useMemo, useState, type FormEvent } from "react";
import {
  Brain,
  ClipboardList,
  Lightbulb,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import DemoBadge from "../components/DemoBadge";
import EmptyState from "../components/EmptyState";
import PageHeader from "../components/PageHeader";
import type { Memory } from "../types";

type MemoryDraft = Pick<Memory, "title" | "category" | "lesson">;

type BusinessMemoryProps = {
  memories: Memory[];
  memoryEnabled: boolean;
  onToggleMemory: () => void;
  onSaveMemory: (draft: MemoryDraft, id?: string) => void;
  onDeleteMemory: (id: string) => void;
};

const emptyDraft: MemoryDraft = {
  title: "",
  category: "General",
  lesson: "",
};

function BusinessMemory({
  memories,
  memoryEnabled,
  onToggleMemory,
  onSaveMemory,
  onDeleteMemory,
}: BusinessMemoryProps) {
  const [draft, setDraft] = useState<MemoryDraft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const filteredMemories = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return memories;

    return memories.filter((memory) =>
      [memory.title, memory.category, memory.lesson].some((value) =>
        value.toLowerCase().includes(query),
      ),
    );
  }, [memories, search]);

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setDraft(emptyDraft);
    setError("");
  };

  const submitMemory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.title.trim() || !draft.lesson.trim()) {
      setError("Enter an incident title and the lesson learned.");
      return;
    }

    onSaveMemory(
      {
        title: draft.title.trim(),
        category: draft.category.trim() || "General",
        lesson: draft.lesson.trim(),
      },
      editingId ?? undefined,
    );
    setNotice(editingId ? "Memory updated." : "Memory saved.");
    closeForm();
  };

  const startEditing = (memory: Memory) => {
    setDraft({
      title: memory.title,
      category: memory.category,
      lesson: memory.lesson,
    });
    setEditingId(memory.id);
    setFormOpen(true);
    setError("");
    setNotice("");
  };

  const removeMemory = (memory: Memory) => {
    if (!window.confirm(`Delete "${memory.title}"?`)) return;
    onDeleteMemory(memory.id);
    setNotice("Memory deleted.");
  };

  return (
    <section>
      <PageHeader
        eyebrow="REMEMBER"
        title="Business Memory"
        description="Turn previous business experiences into useful lessons for future decisions."
        icon={Brain}
      >
        <button
          className="primary-button"
          type="button"
          onClick={() => {
            setDraft(emptyDraft);
            setEditingId(null);
            setFormOpen((open) => !open);
            setError("");
            setNotice("");
          }}
        >
          <Plus size={17} /> Add memory
        </button>
      </PageHeader>

      {notice && (
        <p className="form-notice" role="status">
          {notice}
        </p>
      )}

      {formOpen && (
        <form className="panel form-panel" onSubmit={submitMemory} noValidate>
          <div className="form-heading-row">
            <div>
              <h3>{editingId ? "Edit business experience" : "Add a business experience"}</h3>
              <p>Record what happened and the lesson your business learned.</p>
            </div>
            <button
              className="icon-button"
              type="button"
              onClick={closeForm}
              aria-label="Close memory form"
            >
              <X size={18} />
            </button>
          </div>

          <label htmlFor="memory-title">Incident title <span aria-hidden="true">*</span></label>
          <input
            id="memory-title"
            value={draft.title}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
            placeholder="e.g. Unexpected customer rush"
            required
            aria-required="true"
            aria-invalid={Boolean(error && !draft.title.trim())}
          />

          <label htmlFor="memory-category">Category</label>
          <select
            id="memory-category"
            value={draft.category}
            onChange={(event) =>
              setDraft({ ...draft, category: event.target.value })
            }
          >
            <option>General</option>
            <option>Staffing</option>
            <option>Inventory</option>
            <option>Operations</option>
            <option>Marketing</option>
            <option>Finance</option>
          </select>

          <label htmlFor="memory-lesson">Lesson learned <span aria-hidden="true">*</span></label>
          <textarea
            id="memory-lesson"
            value={draft.lesson}
            onChange={(event) =>
              setDraft({ ...draft, lesson: event.target.value })
            }
            placeholder="What would you do differently next time?"
            rows={3}
            required
            aria-required="true"
            aria-invalid={Boolean(error && !draft.lesson.trim())}
          />

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="form-actions">
            <button className="secondary-button" type="button" onClick={closeForm}>
              Cancel
            </button>
            <button className="primary-button" type="submit">
              {editingId ? "Save changes" : "Save memory"}
            </button>
          </div>
        </form>
      )}

      <div className="memory-summary">
        <div>
          <Brain size={21} />
          <div>
            <strong>{memories.length} memories</strong>
            <small>Demo workspace data; saved for this app session</small>
          </div>
        </div>

        <button
          className="memory-summary-toggle"
          type="button"
          onClick={onToggleMemory}
          aria-pressed={memoryEnabled}
        >
          <ShieldCheck size={21} />
          <span>
            <strong>{memoryEnabled ? "Memory enabled" : "Memory paused"}</strong>
            <small>Toggle use of past lessons in decision analysis</small>
          </span>
          <span className={`status-dot ${memoryEnabled ? "online" : "offline"}`} />
        </button>
      </div>

      <div className="panel">
        <div className="panel-heading memory-list-heading">
          <div>
            <h3>Historical incidents</h3>
            <p>Past events and the lessons associated with them.</p>
          </div>
          <label className="search-box" htmlFor="memory-search">
            <Search size={15} aria-hidden="true" />
            <input
              id="memory-search"
              type="search"
              aria-label="Search business memories"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search memories"
            />
          </label>
        </div>

        {memories.length === 0 ? (
          <EmptyState
            icon={ClipboardList}
            title="No business memories yet"
            description="Add an incident and its lesson to build your business history."
          />
        ) : filteredMemories.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching memories"
            description="Try another search term or clear your search."
          />
        ) : (
          <div className="memory-list">
            {filteredMemories.map((memory) => (
              <article className="memory-card" key={memory.id}>
                <div className="memory-card-icon">
                  <ClipboardList size={20} />
                </div>

                <div className="memory-card-content">
                  <div className="memory-meta">
                    <span>{memory.category}</span>
                    <small>{memory.date}</small>
                  </div>

                  <h4>{memory.title}</h4>

                  <div className="lesson-box">
                    <Lightbulb size={16} aria-hidden="true" />
                    <p>
                      <strong>Lesson learned:</strong> {memory.lesson}
                    </p>
                  </div>
                </div>

                <div className="memory-actions">
                  <button
                    className="icon-button"
                    type="button"
                    onClick={() => startEditing(memory)}
                    aria-label={`Edit ${memory.title}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-button danger-button"
                    type="button"
                    onClick={() => removeMemory(memory)}
                    aria-label={`Delete ${memory.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        <div className="memory-demo-note">
          <DemoBadge />
          <span>These records are local demo data and are not sent to a backend.</span>
        </div>
      </div>
    </section>
  );
}

export default BusinessMemory;
