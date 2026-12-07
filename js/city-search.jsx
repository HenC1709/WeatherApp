import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './icons.jsx';
import { searchCities } from './weather-api.js';
import { placeRegion } from './weather-format.js';

const noMatches = [];
const optionId = (index) => `city-option-${index}`;

export function CitySearch({ onSelect }) {
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState(noMatches);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [status, setStatus] = useState(null);
  const form = useRef(null);
  const input = useRef(null);
  const activeOption = useRef(null);
  const debounce = useRef(null);
  const pending = useRef(null);
  const composing = useRef(false);

  const cancelSearch = useCallback(() => {
    clearTimeout(debounce.current);
    debounce.current = null;
    pending.current?.abort();
    pending.current = null;
  }, []);

  const close = useCallback(() => {
    cancelSearch();
    setMatches(noMatches);
    setActiveIndex(-1);
    setStatus(null);
  }, [cancelSearch]);

  useEffect(() => {
    function dismiss(event) {
      if (!form.current?.contains(event.target)) close();
    }

    document.addEventListener('click', dismiss);
    return () => {
      document.removeEventListener('click', dismiss);
      cancelSearch();
    };
  }, [cancelSearch, close]);

  useEffect(() => {
    activeOption.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [activeIndex, matches]);

  function select(place) {
    close();
    setQuery('');
    input.current?.focus();
    onSelect(place);
  }

  async function search(name, submitted = false) {
    close();
    const request = new AbortController();
    pending.current = request;
    setStatus({ message: 'Buscando ciudades…' });

    try {
      const places = await searchCities(name, { signal: request.signal });
      if (pending.current !== request) return;
      if (submitted && places.length === 1) {
        select(places[0]);
        return;
      }

      setMatches(places);
      if (submitted && places.length) {
        setActiveIndex(0);
        input.current?.focus();
      }
      setStatus(places.length ? null : { message: 'No encontramos ciudades con ese nombre.' });
    } catch (error) {
      if (pending.current !== request || error.name === 'AbortError') return;
      setStatus({ message: 'No pudimos buscar ciudades. Inténtalo de nuevo.', kind: 'error' });
    } finally {
      if (pending.current === request) pending.current = null;
    }
  }

  function scheduleSearch(value) {
    close();
    const name = value.trim();
    if (name.length >= 2) debounce.current = setTimeout(() => search(name), 320);
  }

  function handleChange(event) {
    const value = event.currentTarget.value;
    setQuery(value);
    if (!composing.current && !event.nativeEvent.isComposing) scheduleSearch(value);
  }

  function handleCompositionEnd(event) {
    composing.current = false;
    const value = event.currentTarget.value;
    setQuery(value);
    scheduleSearch(value);
  }

  function handleKeyDown(event) {
    if (composing.current || event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && (matches.length || pending.current || debounce.current || status)) {
      event.preventDefault();
      close();
    }

    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!step || !matches.length) return;
    event.preventDefault();
    setActiveIndex((index) => index === -1 && step === -1
      ? matches.length - 1
      : (index + step + matches.length) % matches.length);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (composing.current) return;
    if (activeIndex >= 0) {
      select(matches[activeIndex]);
      return;
    }
    if (matches.length) {
      setActiveIndex(0);
      input.current?.focus();
      return;
    }

    const name = query.trim();
    if (name.length < 2) {
      input.current?.focus();
      setStatus({ message: 'Escribe al menos dos caracteres.' });
      return;
    }
    search(name, true);
  }

  const resultAnnouncement = matches.length === 1
    ? 'Una ciudad encontrada.'
    : `${matches.length} ciudades encontradas.`;

  return (
    <form id="city-form" className="search-form" role="search" aria-label="Buscar ciudad"
      ref={form} onSubmit={handleSubmit}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
      <label className="sr-only" htmlFor="city-search">Ciudad</label>
      <div className="search-field">
        <button className="search-button" type="submit" aria-label="Buscar" title="Buscar">
          <Icon name="search" />
        </button>
        <input id="city-search" name="city" type="search" placeholder="Buscar una ciudad"
          ref={input} role="combobox" aria-autocomplete="list" aria-controls="city-suggestions"
          aria-expanded={matches.length > 0}
          aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
          autoComplete="off" maxLength={100} value={query} onChange={handleChange}
          onCompositionStart={() => { composing.current = true; close(); }}
          onCompositionEnd={handleCompositionEnd} onKeyDown={handleKeyDown} />
      </div>
      <ul id="city-suggestions" className="city-suggestions" role="listbox"
        aria-label="Ciudades encontradas" hidden={!matches.length}
        onMouseDown={(event) => event.preventDefault()}>
        {matches.map((place, index) => {
          const region = placeRegion(place);
          const active = index === activeIndex;
          return (
            <li key={optionId(index)} role="presentation">
              <button className="suggestion-button" id={optionId(index)} type="button" role="option"
                aria-selected={active} tabIndex={-1} ref={active ? activeOption : null}
                onClick={() => select(place)}>
                <Icon name="pin" />
                <span>
                  <strong className="suggestion-name">{place.name}</strong>
                  {region && <span className="suggestion-region">{region}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p id="search-status" className="search-status" data-kind={status?.kind} hidden={!status}
        aria-hidden="true">{status?.message}</p>
      <p className="sr-only" role="status">{status?.message ?? (matches.length ? resultAnnouncement : '')}</p>
    </form>
  );
}
