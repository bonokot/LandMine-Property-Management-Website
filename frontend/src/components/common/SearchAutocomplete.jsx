import { useEffect, useRef, useState } from "react";

import "../../styles/search-autocomplete.css";

export default function SearchAutocomplete({
  id,
  name,
  value,
  onChange,
  onSelect,
  fetchSuggestions,
  placeholder = "Search...",
}) {
  const wrapperRef = useRef(null);

  const [suggestions, setSuggestions] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const getSuggestionLabel = (suggestion) => {
    if (typeof suggestion === "string") return suggestion;

    return (
      suggestion.Suggestion ||
      suggestion.suggestion ||
      suggestion.Address ||
      suggestion.address ||
      suggestion.City ||
      suggestion.city ||
      ""
    );
  };

  useEffect(() => {
    const searchValue = value?.trim();

    if (!searchValue || searchValue.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      setHighlightedIndex(0);
      return;
    }

    const timeoutId = setTimeout(async () => {
      try {
        setIsLoading(true);

        const results = await fetchSuggestions(searchValue);

        setSuggestions(results || []);
        setIsOpen((results || []).length > 0);
        setHighlightedIndex(0);
      } catch {
        setSuggestions([]);
        setIsOpen(false);
        setHighlightedIndex(0);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [value, fetchSuggestions]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
        setHighlightedIndex(0);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleSelect = (suggestion) => {
    const selectedValue = getSuggestionLabel(suggestion);

    onSelect(selectedValue, suggestion);
    setSuggestions([]);
    setIsOpen(false);
    setHighlightedIndex(0);
  };

  const handleKeyDown = (event) => {
    if (!isOpen || suggestions.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();

      setHighlightedIndex((currentIndex) =>
        currentIndex === suggestions.length - 1 ? 0 : currentIndex + 1
      );
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();

      setHighlightedIndex((currentIndex) =>
        currentIndex === 0 ? suggestions.length - 1 : currentIndex - 1
      );
    }

    if (event.key === "Enter") {
      event.preventDefault();

      const selectedSuggestion =
        suggestions[highlightedIndex] || suggestions[0];

      if (selectedSuggestion) {
        handleSelect(selectedSuggestion);
      }
    }

    if (event.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(0);
    }
  };

  return (
    <div className="search-autocomplete" ref={wrapperRef}>
      <input
        id={id}
        name={name}
        type="text"
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => {
          if (suggestions.length > 0) {
            setIsOpen(true);
          }
        }}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        autoComplete="off"
      />

      {isOpen && (
        <div className="autocomplete-dropdown">
          {isLoading && (
            <div className="autocomplete-item autocomplete-muted">
              Loading suggestions...
            </div>
          )}

          {!isLoading &&
            suggestions.map((suggestion, index) => {
              const label = getSuggestionLabel(suggestion);

              return (
                <button
                  key={`${label}-${index}`}
                  type="button"
                  className={
                    index === highlightedIndex
                      ? "autocomplete-item active"
                      : "autocomplete-item"
                  }
                  onMouseEnter={() => setHighlightedIndex(index)}
                  onMouseDown={(event) => {
                    event.preventDefault();
                    handleSelect(suggestion);
                  }}
                >
                  {label}
                </button>
              );
            })}
        </div>
      )}
    </div>
  );
}