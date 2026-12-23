import { ArrowUpRight, Plus, Search, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { BookmarkGroup } from '../types';
import { normalizeUrl, sanitizeExternalUrl } from '../utils/search';

interface BookmarksPanelProps {
  open: boolean;
  groups: BookmarkGroup[];
  openInNewTab: boolean;
  onClose: () => void;
  onChangeGroups: (groups: BookmarkGroup[]) => void;
}

export function BookmarksPanel({
  open,
  groups,
  openInNewTab,
  onClose,
  onChangeGroups,
}: BookmarksPanelProps) {
  const [filter, setFilter] = useState('');
  const [addingGroupId, setAddingGroupId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newGroupName, setNewGroupName] = useState('');
  const [showNewGroup, setShowNewGroup] = useState(false);
  const filterRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => filterRef.current?.focus(), 80);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const filteredGroups = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.url.toLowerCase().includes(q) ||
            group.name.toLowerCase().includes(q)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [groups, filter]);

  if (!open) return null;

  const handleAddBookmark = (e: FormEvent, groupId: string) => {
    e.preventDefault();
    const title = newTitle.trim();
    const url = newUrl.trim();
    if (!title || !url) return;
    const next = groups.map((group) =>
      group.id === groupId
        ? {
            ...group,
            items: [
              ...group.items,
              {
                id: `bm_${Date.now()}`,
                title,
                url: normalizeUrl(url),
              },
            ],
          }
        : group
    );
    onChangeGroups(next);
    setNewTitle('');
    setNewUrl('');
    setAddingGroupId(null);
  };

  const handleDeleteBookmark = (groupId: string, itemId: string) => {
    const next = groups.map((group) =>
      group.id === groupId
        ? { ...group, items: group.items.filter((item) => item.id !== itemId) }
        : group
    );
    onChangeGroups(next);
  };

  const handleAddGroup = (e: FormEvent) => {
    e.preventDefault();
    const name = newGroupName.trim();
    if (!name) return;
    onChangeGroups([
      ...groups,
      { id: `grp_${Date.now()}`, name, items: [] },
    ]);
    setNewGroupName('');
    setShowNewGroup(false);
  };

  const handleDeleteGroup = (groupId: string) => {
    onChangeGroups(groups.filter((g) => g.id !== groupId));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Bookmarks directory"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[85vh] flex flex-col bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[4px] shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-[var(--gb-border)]">
          <div className="flex items-center gap-3">
            <h2 className="text-sm sm:text-base font-semibold text-[var(--gb-fg-bright)]">
              Bookmarks
            </h2>
            <span className="text-xs text-[var(--gb-fg-subtle)] tabular-nums">
              {groups.reduce((acc, g) => acc + g.items.length, 0)} saved
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-[var(--gb-fg-subtle)] absolute left-2.5 pointer-events-none" />
              <input
                ref={filterRef}
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter bookmarks…"
                className="w-40 sm:w-52 h-8 pl-8 pr-2.5 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] placeholder:text-[var(--gb-fg-subtle)] focus:outline-none focus:border-[var(--gb-accent)]"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowNewGroup((v) => !v)}
              className="gb-focus-ring inline-flex items-center gap-1 h-8 px-2.5 text-xs text-[var(--gb-fg-muted)] hover:text-[var(--gb-accent)] border border-[var(--gb-border-strong)] rounded-[3px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Group</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="gb-focus-ring p-1.5 text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg-bright)] transition-colors cursor-pointer rounded-[3px]"
              aria-label="Close bookmarks"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* New Group Form */}
        {showNewGroup && (
          <form
            onSubmit={handleAddGroup}
            className="flex flex-wrap items-center gap-2 px-5 sm:px-6 py-3 bg-[var(--gb-surface)] border-b border-[var(--gb-border)]"
          >
            <input
              type="text"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="Group name (e.g. Learning, Design)"
              autoFocus
              className="flex-1 min-w-[180px] h-8 px-2.5 text-xs bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] focus:outline-none focus:border-[var(--gb-accent)]"
            />
            <button
              type="submit"
              className="gb-focus-ring h-8 px-3 text-xs font-medium bg-[var(--gb-accent)] text-[var(--gb-bg-hard)] rounded-[3px] cursor-pointer hover:opacity-90"
            >
              Create
            </button>
            <button
              type="button"
              onClick={() => {
                setShowNewGroup(false);
                setNewGroupName('');
              }}
              className="gb-focus-ring h-8 px-2.5 text-xs text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg)] cursor-pointer"
            >
              Cancel
            </button>
          </form>
        )}

        {/* Directory Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-6">
          {filteredGroups.length === 0 ? (
            <div className="py-12 text-center text-xs sm:text-sm text-[var(--gb-fg-subtle)]">
              {filter ? 'No bookmarks match that filter.' : 'No bookmark groups yet. Create one to start organizing links.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-8">
              {filteredGroups.map((group) => (
                <section key={group.id} className="min-w-0">
                  <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-[var(--gb-border)]">
                    <h3 className="text-xs font-semibold text-[var(--gb-accent)] tracking-wide truncate">
                      {group.name}
                    </h3>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setAddingGroupId(
                            addingGroupId === group.id ? null : group.id
                          );
                          setNewTitle('');
                          setNewUrl('');
                        }}
                        className="gb-focus-ring p-1 text-[var(--gb-fg-subtle)] hover:text-[var(--gb-accent)] transition-colors cursor-pointer rounded-[2px]"
                        aria-label={`Add bookmark to ${group.name}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(group.id)}
                        className="gb-focus-ring p-1 text-[var(--gb-fg-subtle)] hover:text-[var(--gb-red)] transition-colors cursor-pointer rounded-[2px]"
                        aria-label={`Delete group ${group.name}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <ul className="space-y-1">
                    {group.items.map((item) => {
                      const href = sanitizeExternalUrl(item.url);
                      return (
                        <li
                          key={item.id}
                          className="group flex items-center justify-between gap-2 py-1.5 rounded-[2px] hover:bg-[var(--gb-surface)] px-1.5 -mx-1.5 transition-colors"
                        >
                          <a
                            href={href}
                            target={openInNewTab ? '_blank' : undefined}
                            rel={openInNewTab ? 'noopener noreferrer' : undefined}
                            className="gb-focus-ring flex items-center gap-1.5 min-w-0 flex-1 text-xs sm:text-[13px] text-[var(--gb-fg)] hover:text-[var(--gb-fg-bright)]"
                          >
                            <span className="truncate">{item.title}</span>
                            <ArrowUpRight className="w-3 h-3 text-[var(--gb-fg-subtle)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteBookmark(group.id, item.id)
                            }
                            className="gb-focus-ring p-1 text-[var(--gb-fg-subtle)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-[var(--gb-red)] transition-all cursor-pointer shrink-0"
                            aria-label={`Remove ${item.title}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </li>
                      );
                    })}
                    {group.items.length === 0 && addingGroupId !== group.id && (
                      <li className="py-1.5 text-xs text-[var(--gb-fg-subtle)]">
                        Empty group
                      </li>
                    )}
                  </ul>

                  {addingGroupId === group.id && (
                    <form
                      onSubmit={(e) => handleAddBookmark(e, group.id)}
                      className="mt-3 space-y-2 pt-2 border-t border-[var(--gb-border)]"
                    >
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Title"
                        autoFocus
                        className="w-full h-8 px-2.5 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] focus:outline-none focus:border-[var(--gb-accent)]"
                      />
                      <input
                        type="text"
                        value={newUrl}
                        onChange={(e) => setNewUrl(e.target.value)}
                        placeholder="https://..."
                        className="w-full h-8 px-2.5 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] focus:outline-none focus:border-[var(--gb-accent)]"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="gb-focus-ring h-7 px-3 text-xs font-medium bg-[var(--gb-accent)] text-[var(--gb-bg-hard)] rounded-[3px] cursor-pointer hover:opacity-90"
                        >
                          Add
                        </button>
                        <button
                          type="button"
                          onClick={() => setAddingGroupId(null)}
                          className="gb-focus-ring h-7 px-2 text-xs text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg)] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
