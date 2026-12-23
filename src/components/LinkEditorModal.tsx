import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { PROFILE_ICON_OPTIONS } from '../data/defaults';
import { ProfileIconId, ProfileLink } from '../types';
import { sanitizeExternalUrl } from '../utils/search';
import { ProfileIcon } from './ProfileIcon';

interface LinkEditorModalProps {
  open: boolean;
  links: ProfileLink[];
  onClose: () => void;
  onSave: (links: ProfileLink[]) => void;
}

export function LinkEditorModal({
  open,
  links,
  onClose,
  onSave,
}: LinkEditorModalProps) {
  const [draft, setDraft] = useState<ProfileLink[]>(links);
  const [newLabel, setNewLabel] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newIcon, setNewIcon] = useState<ProfileIconId>('globe');

  useEffect(() => {
    if (open) {
      setDraft(links);
      setNewLabel('');
      setNewHandle('');
      setNewUrl('');
      setNewIcon('globe');
    }
  }, [open, links]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const updateField = <K extends keyof ProfileLink>(
    id: string,
    key: K,
    value: ProfileLink[K]
  ) => {
    setDraft((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: value } : item))
    );
  };

  const removeLink = (id: string) => {
    setDraft((prev) => prev.filter((item) => item.id !== id));
  };

  const moveLink = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= draft.length) return;
    const next = [...draft];
    const [item] = next.splice(index, 1);
    next.splice(nextIdx, 0, item);
    setDraft(next);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim();
    const url = newUrl.trim();
    if (!label || !url) return;
    setDraft((prev) => [
      ...prev,
      {
        id: `lnk_${Date.now()}`,
        label,
        handle: newHandle.trim(),
        url: sanitizeExternalUrl(url),
        icon: newIcon,
      },
    ]);
    setNewLabel('');
    setNewHandle('');
    setNewUrl('');
    setNewIcon('globe');
  };

  const handleSave = () => {
    const cleaned = draft
      .filter((item) => item.label.trim() && item.url.trim())
      .map((item) => ({
        ...item,
        label: item.label.trim(),
        handle: item.handle.trim(),
        url: sanitizeExternalUrl(item.url),
      }));
    onSave(cleaned);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Edit profile links"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88vh] flex flex-col bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[4px] shadow-2xl shadow-black/50">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-[var(--gb-border)]">
          <div>
            <h2 className="text-sm sm:text-base font-semibold text-[var(--gb-fg-bright)]">
              Profile links
            </h2>
            <p className="text-xs text-[var(--gb-fg-subtle)] mt-0.5">
              Customize the links pinned at the bottom of your homepage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="gb-focus-ring p-1.5 text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg-bright)] transition-colors cursor-pointer rounded-[3px]"
            aria-label="Close link editor"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6">
          {/* Existing Links */}
          <div className="space-y-3">
            {draft.length === 0 ? (
              <p className="text-xs text-[var(--gb-fg-subtle)] py-4 text-center">
                No links configured. Add one below.
              </p>
            ) : (
              draft.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 bg-[var(--gb-surface)] border border-[var(--gb-border)] rounded-[4px] space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex items-center justify-center w-8 h-8 bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-accent)] shrink-0">
                      <ProfileIcon icon={item.icon} className="w-4 h-4" />
                    </div>
                    <select
                      value={item.icon}
                      onChange={(e) =>
                        updateField(
                          item.id,
                          'icon',
                          e.target.value as ProfileIconId
                        )
                      }
                      aria-label={`Icon for ${item.label}`}
                      className="h-8 px-2 text-xs bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] focus:outline-none focus:border-[var(--gb-accent)]"
                    >
                      {PROFILE_ICON_OPTIONS.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) =>
                        updateField(item.id, 'label', e.target.value)
                      }
                      placeholder="Label"
                      aria-label="Link label"
                      className="flex-1 min-w-0 h-8 px-2.5 text-xs bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg-bright)] focus:outline-none focus:border-[var(--gb-accent)]"
                    />
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveLink(idx, -1)}
                        disabled={idx === 0}
                        className="gb-focus-ring p-1.5 text-[var(--gb-fg-subtle)] hover:text-[var(--gb-fg)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        aria-label={`Move ${item.label} up`}
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLink(idx, 1)}
                        disabled={idx === draft.length - 1}
                        className="gb-focus-ring p-1.5 text-[var(--gb-fg-subtle)] hover:text-[var(--gb-fg)] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        aria-label={`Move ${item.label} down`}
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeLink(item.id)}
                        className="gb-focus-ring p-1.5 text-[var(--gb-fg-subtle)] hover:text-[var(--gb-red)] cursor-pointer"
                        aria-label={`Delete ${item.label}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={item.url}
                      onChange={(e) =>
                        updateField(item.id, 'url', e.target.value)
                      }
                      placeholder="https://github.com/username"
                      aria-label="Link URL"
                      className="h-8 px-2.5 text-xs bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] focus:outline-none focus:border-[var(--gb-accent)]"
                    />
                    <input
                      type="text"
                      value={item.handle}
                      onChange={(e) =>
                        updateField(item.id, 'handle', e.target.value)
                      }
                      placeholder="Subtitle or handle (optional)"
                      aria-label="Link handle"
                      className="h-8 px-2.5 text-xs bg-[var(--gb-bg-hard)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg-muted)] focus:outline-none focus:border-[var(--gb-accent)]"
                    />
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add New Link */}
          <form
            onSubmit={handleAdd}
            className="pt-4 border-t border-[var(--gb-border)] space-y-3"
          >
            <h3 className="text-xs font-semibold text-[var(--gb-accent)]">
              Add link
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value as ProfileIconId)}
                aria-label="New link icon"
                className="h-9 px-2.5 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] focus:outline-none focus:border-[var(--gb-accent)]"
              >
                {PROFILE_ICON_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
                placeholder="Label (e.g. LeetCode)"
                className="h-9 px-2.5 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg-bright)] focus:outline-none focus:border-[var(--gb-accent)]"
              />
              <input
                type="text"
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
                placeholder="Handle (optional)"
                className="h-9 px-2.5 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg-muted)] focus:outline-none focus:border-[var(--gb-accent)]"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 h-9 px-2.5 text-xs bg-[var(--gb-surface)] border border-[var(--gb-border-strong)] rounded-[3px] text-[var(--gb-fg)] focus:outline-none focus:border-[var(--gb-accent)]"
              />
              <button
                type="submit"
                className="gb-focus-ring inline-flex items-center justify-center gap-1.5 h-9 px-4 text-xs font-medium bg-[var(--gb-surface-hover)] border border-[var(--gb-border-strong)] text-[var(--gb-fg-bright)] hover:border-[var(--gb-accent)] hover:text-[var(--gb-accent)] rounded-[3px] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 px-5 sm:px-6 py-3.5 border-t border-[var(--gb-border)] bg-[var(--gb-bg-hard)]">
          <button
            type="button"
            onClick={onClose}
            className="gb-focus-ring h-9 px-4 text-xs text-[var(--gb-fg-muted)] hover:text-[var(--gb-fg)] cursor-pointer transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="gb-focus-ring h-9 px-5 text-xs font-semibold bg-[var(--gb-accent)] text-[var(--gb-bg-hard)] rounded-[3px] hover:opacity-90 cursor-pointer transition-opacity"
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
