import { useRef } from "react";
import gsap from "gsap";
import { CORE_TYPES, TYPE_COLORS } from "../lib/constants";
import { titleCase } from "../lib/pokeApi";

export default function TypeOrbs({ types, selectedTypes, onToggle }) {
  const refs = useRef(new Map());
  const visibleTypes = CORE_TYPES.filter((type) => types.includes(type));

  const pulse = (type) => {
    const node = refs.current.get(type);
    if (!node) return;
    gsap.fromTo(
      node,
      { scale: 0.82, boxShadow: `0 0 0 0 ${TYPE_COLORS[type]}66` },
      {
        scale: 1,
        boxShadow: `0 0 36px 10px ${TYPE_COLORS[type]}55`,
        duration: 0.6,
        ease: "elastic.out(1, 0.45)"
      }
    );
  };

  return (
    <div className="type-tray" aria-label="Filter by type">
      {visibleTypes.map((type) => {
        const active = selectedTypes.includes(type);
        return (
          <button
            key={type}
            ref={(node) => {
              if (node) refs.current.set(type, node);
            }}
            className={`type-orb ${active ? "is-active" : ""}`}
            style={{ "--type": TYPE_COLORS[type] }}
            onClick={() => {
              pulse(type);
              onToggle(type);
            }}
            aria-pressed={active}
          >
            <span className="type-orb__core" />
            <span>{titleCase(type)}</span>
          </button>
        );
      })}
    </div>
  );
}
