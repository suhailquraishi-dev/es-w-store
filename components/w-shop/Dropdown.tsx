/* Themed dropdown (a button and a listbox popover) used instead of the browser's native
   <select>, whose menu can't be styled. Follows the ARIA "select-only combobox" pattern:
   the button opens the list; Up/Down move, Enter/Space choose, Escape and Tab close, Home/End
   jump; a click outside closes it. The chosen value is also posted as a hidden input so a
   surrounding GET form still works. */

import React, { useEffect, useId, useRef, useState } from "react";
import styles from "./shop.module.css";
import CheckIcon from "../icons/w-shop/icon-check";
import SelectIcon from "../icons/w-shop/icon-select";

export type DropdownOption = { value: string; label: string };

export default function Dropdown({
  name,
  label,
  value,
  options,
  onChange,
  className,
}: {
  name: string;
  /** Read by screen readers before the current value, e.g. "Sort by". */
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const selected = Math.max(0, options.findIndex((o) => o.value === value));

  useEffect(() => {
    if (!open) return;
    setActive(selected);
    const onDown = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, selected]);

  const choose = (i: number) => {
    setOpen(false);
    button.current?.focus();
    if (options[i] && options[i].value !== value) onChange(options[i].value);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") setActive((a) => Math.min(last, a + 1));
    else if (e.key === "ArrowUp") setActive((a) => Math.max(0, a - 1));
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(last);
    else if (e.key === "Enter" || e.key === " ") choose(active);
    else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Tab") {
      setOpen(false);
      return;
    } else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className={`${styles.dropdown} ${className ?? ""}`}>
      <input type="hidden" name={name} value={value} />
      <button
        ref={button}
        type="button"
        role="combobox"
        className={styles.dropdownButton}
        aria-label={`${label}: ${options[selected]?.label ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
      >
        <span>{options[selected]?.label}</span>
        <SelectIcon width={16} height={16} className={styles.dropdownChevron} />
      </button>
      {open && (
        <ul id={`${id}-list`} role="listbox" aria-label={label} className={styles.dropdownList} tabIndex={-1}>
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === selected}
              className={`${styles.dropdownOption} ${i === active ? styles.dropdownOptionActive : ""}`}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              {o.label}
              {i === selected && (
                <CheckIcon width={16} height={16} />
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
