"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { authContent } from "@/config/auth";
import styles from "./AuthForm.module.css";

type NationalitySelectProps = {
  value: string;
  onChange: (value: string) => void;
};

function normalizeSearchValue(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export default function NationalitySelect({ value, onChange }: NationalitySelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pickerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const options = [...authContent.register.nationalityOptions].sort((first, second) => {
    if (first.value === "other") {
      return 1;
    }
    if (second.value === "other") {
      return -1;
    }
    return first.label.localeCompare(second.label, "vi");
  });
  const filteredOptions = options.filter((option) =>
    normalizeSearchValue(option.label).includes(normalizeSearchValue(query.trim())),
  );
  const selectedLabel = options.find((option) => option.value === value)?.label;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleOutsidePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !pickerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    searchRef.current?.focus();

    return () => document.removeEventListener("pointerdown", handleOutsidePointerDown);
  }, [isOpen]);

  function closePicker(restoreFocus: boolean) {
    setIsOpen(false);
    setQuery("");
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }

  function handleOptionKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closePicker(true);
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
      return;
    }

    event.preventDefault();
    const optionButtons = Array.from(
      optionsRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]') ?? [],
    );
    const currentIndex = optionButtons.indexOf(event.currentTarget);
    const direction = event.key === "ArrowDown" ? 1 : -1;
    optionButtons[(currentIndex + direction + optionButtons.length) % optionButtons.length]?.focus();
  }

  return (
    <div className={styles.nationalityPicker} ref={pickerRef}>
      <button
        ref={triggerRef}
        className={`${styles.input} ${styles.nationalityTrigger}`}
        id="register-nationality"
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-required="true"
        aria-controls="register-nationality-options"
        onClick={() => {
          setQuery("");
          setIsOpen((open) => !open);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setIsOpen(true);
            setQuery("");
          }
        }}
      >
        <span className={selectedLabel ? "" : styles.nationalityPlaceholder}>
          {selectedLabel ?? authContent.register.nationalityPlaceholder}
        </span>
        <svg
          className={`${styles.selectChevron} ${isOpen ? styles.selectChevronOpen : ""}`}
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path d="m3 6 5 5 5-5" />
        </svg>
      </button>

      {isOpen && (
        <div className={styles.nationalityPopover}>
          <div className={styles.nationalitySearchWrap}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="m13 13 4 4" />
            </svg>
            <input
              ref={searchRef}
              className={styles.nationalitySearch}
              type="search"
              value={query}
              placeholder={authContent.register.nationalitySearchPlaceholder}
              aria-label={authContent.register.nationalitySearchPlaceholder}
              aria-controls="register-nationality-options"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  closePicker(true);
                } else if (event.key === "ArrowDown") {
                  event.preventDefault();
                  optionsRef.current
                    ?.querySelector<HTMLButtonElement>('[role="option"]')
                    ?.focus();
                }
              }}
            />
          </div>

          <div
            ref={optionsRef}
            className={styles.nationalityOptions}
            id="register-nationality-options"
            role="listbox"
            aria-label={authContent.register.nationalityLabel}
          >
            {filteredOptions.map((option) => (
              <button
                key={option.value}
                className={styles.nationalityOption}
                type="button"
                role="option"
                aria-selected={value === option.value}
                onClick={() => {
                  onChange(option.value);
                  closePicker(true);
                }}
                onKeyDown={handleOptionKeyDown}
              >
                {option.label}
              </button>
            ))}
            {filteredOptions.length === 0 && (
              <p className={styles.nationalityEmpty}>
                {authContent.register.nationalityNoResults}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
