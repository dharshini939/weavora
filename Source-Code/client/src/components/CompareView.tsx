import { Award, GitCompare, Plus, Sparkles, Trash2 } from 'lucide-react';
import type { Textile } from '../types';

export function CompareView({
  textiles,
  comparedIds,
  onSetComparedIds,
  onSelectTextile,
}: {
  textiles: Textile[];
  comparedIds: number[];
  onSetComparedIds: (ids: number[]) => void;
  onSelectTextile: (t: Textile) => void;
}) {
  const selectedTextiles = comparedIds
    .map((id) => textiles.find((t) => t.id === id))
    .filter((t): t is Textile => Boolean(t));

  function applyPreset(slugs: string[]) {
    const ids = slugs
      .map((s) => textiles.find((t) => t.slug === s)?.id)
      .filter((id): id is number => Boolean(id));
    onSetComparedIds(ids);
  }

  function addTextile(id: number) {
    if (!id || comparedIds.includes(id)) return;
    onSetComparedIds([...comparedIds, id].slice(0, 3));
  }

  function removeTextile(id: number) {
    onSetComparedIds(comparedIds.filter((x) => x !== id));
  }

  const rows: Array<{ label: string; getValue: (t: Textile) => string }> = [
    { label: 'Origin Cluster', getValue: (t) => `${t.originCity}, ${t.originState}` },
    { label: 'Category', getValue: (t) => t.category },
    { label: 'GI Certification', getValue: (t) => (t.giTagged ? `GI Tagged (${t.giYear || 'Verified'})` : 'Not GI Tagged') },
    { label: 'Primary Fiber', getValue: (t) => t.fiber },
    { label: 'Loom Architecture', getValue: (t) => t.loomType },
    { label: 'Weaving / Dye Technique', getValue: (t) => t.techniqueName },
    { label: 'Dye Chemistry', getValue: (t) => t.dyeType },
    { label: 'Texture & Drape', getValue: (t) => t.textureDrape },
    { label: 'Typical Weight', getValue: (t) => t.weightGsm },
    { label: 'Signature Motifs', getValue: (t) => t.motifStyle },
    { label: 'Festivals & Occasions', getValue: (t) => t.festivals.join(', ') },
    { label: 'Price Tier', getValue: (t) => t.priceRange },
    { label: 'Care Instructions', getValue: (t) => t.careInstructions },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 font-mono-meta text-xs uppercase tracking-widest text-[var(--accent-indigo)]">
          <GitCompare className="h-3.5 w-3.5" />
          Side-by-Side Craft Analysis
        </span>
        <h1 className="font-display mt-1 text-3xl font-bold sm:text-4xl">Textile Comparison Studio</h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Compare up to 3 Indian or Tamil Nadu textiles side-by-side across fiber, loom mechanics, GI status, drape, and care.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--text-secondary)]">Quick Presets:</span>
          <button
            type="button"
            onClick={() => applyPreset(['kanchipuram-silk', 'banarasi-brocade', 'patan-patola'])}
            className="rounded-full bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold transition hover:bg-[var(--accent-crimson)] hover:text-white"
          >
            Kanchipuram vs Banarasi vs Patola
          </button>
          <button
            type="button"
            onClick={() => applyPreset(['chettinad-kandangi', 'madurai-sungudi', 'kovai-kora-cotton'])}
            className="rounded-full bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-semibold transition hover:bg-[var(--accent-crimson)] hover:text-white"
          >
            Tamil Nadu Cottons (Kandangi vs Sungudi vs Kovai Kora)
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {selectedTextiles.length < 3 && (
            <div className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-[var(--accent-crimson)]" />
              <select
                value=""
                onChange={(e) => addTextile(Number(e.target.value))}
                aria-label="Add textile to comparison"
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium outline-none"
              >
                <option value="">+ Add a textile to compare ({selectedTextiles.length}/3)...</option>
                {textiles
                  .filter((t) => !comparedIds.includes(t.id))
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.originState})
                    </option>
                  ))}
              </select>
            </div>
          )}

          {selectedTextiles.length > 0 && (
            <button
              type="button"
              onClick={() => onSetComparedIds([])}
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-crimson)]"
            >
              Clear Selection
            </button>
          )}
        </div>
      </div>

      {selectedTextiles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center">
          <GitCompare className="mx-auto h-10 w-10 text-[var(--accent-indigo)] opacity-70" />
          <h2 className="font-display mt-3 text-2xl font-bold">Select up to 3 textiles to compare</h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Use the dropdown or quick presets above, or click "Compare" on any textile card.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-sm">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)]">
                <th className="w-44 p-4 font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                  Attribute
                </th>
                {selectedTextiles.map((t) => (
                  <th key={t.id} className="p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap gap-1">
                          {t.isTamilNadu && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#9E1B24]/15 px-2 py-0.5 text-[10px] font-semibold text-[#9E1B24]">
                              <Sparkles className="h-2.5 w-2.5" />
                              Tamil Nadu
                            </span>
                          )}
                          {t.giTagged && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300">
                              <Award className="h-2.5 w-2.5" />
                              GI
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectTextile(t)}
                          className="font-display mt-1.5 text-left text-lg font-bold hover:text-[var(--accent-crimson)]"
                        >
                          {t.name}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTextile(t.id)}
                        className="rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-red-600"
                        aria-label={`Remove ${t.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {rows.map((row) => (
                <tr key={row.label} className="hover:bg-[var(--bg-canvas)]/60">
                  <td className="p-4 font-semibold text-[var(--text-secondary)]">{row.label}</td>
                  {selectedTextiles.map((t) => (
                    <td key={`${row.label}-${t.id}`} className="p-4 leading-relaxed">
                      {row.getValue(t)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="p-4 font-semibold text-[var(--text-secondary)]">Palette</td>
                {selectedTextiles.map((t) => (
                  <td key={`palette-${t.id}`} className="p-4">
                    <div className="flex flex-wrap gap-1.5">
                      {t.colors.map((c) => (
                        <span
                          key={c.name}
                          title={c.name}
                          className="h-5 w-5 rounded-full border border-black/15"
                          style={{ backgroundColor: c.hex }}
                        />
                      ))}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
