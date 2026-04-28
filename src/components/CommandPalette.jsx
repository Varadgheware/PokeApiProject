import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Fuse from "fuse.js";
import { Search, X } from "lucide-react";

export default function CommandPalette({ open, options, onClose, onSearch }) {
  const [value, setValue] = useState("");
  const fuse = useMemo(
    () =>
      new Fuse(options, {
        keys: ["name", "displayName"],
        threshold: 0.32,
        ignoreLocation: true
      }),
    [options]
  );

  const results = useMemo(() => {
    if (!value.trim()) return options.slice(0, 8);
    return fuse.search(value).slice(0, 8).map((result) => result.item);
  }, [fuse, options, value]);

  useEffect(() => {
    if (open) setValue("");
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={onClose}
        >
          <motion.div
            className="command-palette"
            initial={{ opacity: 0, y: -28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.98 }}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="palette-input">
              <Search size={20} />
              <input
                autoFocus
                value={value}
                onChange={(event) => setValue(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") onSearch(value || results[0]?.name || "");
                }}
                placeholder="Type a Pokemon name..."
              />
              <button aria-label="Close search" onClick={onClose}>
                <X size={18} />
              </button>
            </div>
            <div className="palette-results">
              {results.map((pokemon, index) => (
                <button
                  key={pokemon.name}
                  className="palette-result"
                  onClick={() => onSearch(pokemon.name)}
                >
                  <span>#{String(pokemon.id).padStart(4, "0")}</span>
                  <strong>{pokemon.displayName}</strong>
                  <small>{index === 0 ? "Best match" : "Jump to result"}</small>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
