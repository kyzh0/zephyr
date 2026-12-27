import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Search, X, Camera } from 'lucide-react';
import Fuse from 'fuse.js';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SiteMarker } from './SiteMarker';
import { LandingMarker } from './LandingMarker';
import { StationMarker } from './StationMarker';

import { cn } from '@/lib/utils';
import type { SearchResult } from './map.types';
import { useStations, useWebcams, useSites, useLandings, useSoundings } from '@/hooks';
import { useAppStore, useMapStore } from '@/store';
import { moveSearchSelection } from './search.keyboard';

interface SearchBarProps {
  className?: string;
  disabled: boolean;
  onSelect: (result: SearchResult) => void;
}

export function SearchBar({ className, disabled, onSelect }: SearchBarProps) {
  const unit = useMapStore((s) => s.unit);
  const sport = useAppStore((s) => s.sport);
  const [isExpanded, setIsExpanded] = useState(false);
  const [query, setQuery] = useState('');
  const { stations, isLoading: loadingStations } = useStations();
  const { webcams, isLoading: loadingWebcams } = useWebcams({ enabled: isExpanded });
  const { sites, isLoading: loadingSites } = useSites({ enabled: isExpanded });
  const { landings, isLoading: loadingLandings } = useLandings({ enabled: isExpanded });
  const { soundings, isLoading: loadingSoundings } = useSoundings({ enabled: isExpanded });
  const catalogueLoading =
    loadingStations || loadingWebcams || loadingSites || loadingLandings || loadingSoundings;
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);

  const fuse = useMemo(() => {
    const all: SearchResult[] = [
      ...stations.filter((s) => !s.isDisabled).map((s) => ({ type: 'station' as const, item: s })),
      ...sites.filter((s) => !s.isDisabled).map((s) => ({ type: 'site' as const, item: s })),
      ...landings.filter((l) => !l.isDisabled).map((l) => ({ type: 'landing' as const, item: l })),
      ...webcams.filter((w) => !w.isDisabled).map((w) => ({ type: 'webcam' as const, item: w })),
      ...soundings.map((s) => ({ type: 'sounding' as const, item: s }))
    ];
    return new Fuse(all, { keys: ['item.name'], threshold: 0.3, includeScore: true });
  }, [stations, sites, landings, webcams, soundings]);

  // Fuzzy search across all item types
  const results = useMemo(() => {
    if (!query.trim()) return [];

    const normalise = (s: string) => s.replace(/[^a-z0-9]/gi, '').toLowerCase();
    // Prefix matches first, then by type priority within each tier
    const typeOrder: Record<SearchResult['type'], number> = {
      station: 0,
      webcam: 1,
      sounding: 2,
      site: 3,
      landing: 4
    };
    const normalisedQuery = normalise(query);

    const fuseResults = fuse.search(query, { limit: 20 });
    const rank = (r: (typeof fuseResults)[number]) => ({
      prefix: normalise(r.item.item.name).startsWith(normalisedQuery) ? 0 : 1,
      type: typeOrder[r.item.type]
    });

    return fuseResults
      .sort((a, b) => {
        const ra = rank(a),
          rb = rank(b);
        return ra.prefix - rb.prefix || ra.type - rb.type;
      })
      .map((r) => r.item)
      .slice(0, 5);
  }, [query, fuse]);

  const resultKey = (r: SearchResult) => `${r.type}-${r.item._id}`;
  // the highlight follows the selected item if results reorder, and clears if it drops out
  const selectedIndex = results.findIndex((r) => resultKey(r) === selectedKey);

  // Focus input when expanded
  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isExpanded]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
        setQuery('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggle = useCallback(() => {
    if (isExpanded) {
      setIsExpanded(false);
      setQuery('');
      setSelectedKey(null);
    } else {
      setIsExpanded(true);
    }
  }, [isExpanded]);

  const handleClear = useCallback(() => {
    setQuery('');
    setSelectedKey(null);
    inputRef.current?.focus();
  }, []);

  const handleResultClick = useCallback(
    (result: SearchResult) => {
      setIsExpanded(false);
      setQuery('');
      setSelectedKey(null);
      onSelect(result);
    },
    [onSelect]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsExpanded(false);
        searchButtonRef.current?.focus();
        setQuery('');
        setSelectedKey(null);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = moveSearchSelection(selectedIndex, e.key, results.length);
        setSelectedKey(results[next] ? resultKey(results[next]) : null);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const next = moveSearchSelection(selectedIndex, e.key, results.length);
        setSelectedKey(results[next] ? resultKey(results[next]) : null);
      } else if (e.key === 'Enter' && results.length > 0) {
        e.preventDefault();
        handleResultClick(results[selectedIndex] ?? results[0]);
      }
    },
    [results, selectedIndex, handleResultClick]
  );

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <div
        className={cn(
          'flex items-center bg-background border rounded-md shadow-sm transition-all duration-200 h-9',
          isExpanded ? 'w-50 sm:w-62.5' : 'w-9',
          disabled ? 'opacity-50 pointer-events-none' : ''
        )}
      >
        <Button
          ref={searchButtonRef}
          variant="ghost"
          size="sm"
          aria-label="Search map"
          data-map-focus-target
          aria-expanded={isExpanded}
          aria-controls={results.length > 0 ? 'map-search-results' : undefined}
          onClick={handleToggle}
          className="h-9 w-9 hover:bg-transparent"
          disabled={disabled}
        >
          <Search className="h-4 w-4 opacity-70" />
        </Button>

        {isExpanded && (
          <>
            <Input
              ref={inputRef}
              type="text"
              placeholder={'Search...'}
              aria-label="Search stations, sites, landings, webcams and soundings"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={results.length > 0}
              aria-controls={results.length > 0 ? 'map-search-results' : undefined}
              aria-activedescendant={
                results[selectedIndex] ? `map-search-option-${selectedIndex}` : undefined
              }
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedKey(null);
              }}
              onKeyDown={handleKeyDown}
              className="h-9 border-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 px-0"
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                aria-label="Clear map search"
                onClick={handleClear}
                className="h-9 w-9 p-0 shrink-0 hover:bg-transparent cursor-pointer"
              >
                <X className="h-4 w-4 opacity-70" />
              </Button>
            )}
          </>
        )}
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {query.trim()
          ? results.length
            ? `${results.length} search results available.`
            : catalogueLoading
              ? 'Loading places.'
              : 'No results found.'
          : ''}
      </div>

      {/* Search Results Dropdown */}
      {isExpanded && results.length > 0 && (
        <div
          id="map-search-results"
          role="listbox"
          aria-label="Map search results"
          className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-lg overflow-hidden z-50"
        >
          {results.map((result, index) => (
            <button
              id={`map-search-option-${index}`}
              role="option"
              tabIndex={-1}
              aria-selected={index === selectedIndex}
              key={resultKey(result)}
              onClick={() => handleResultClick(result)}
              className={cn(
                'w-full px-3 py-2 text-left text-sm transition-colors truncate',
                index === selectedIndex ? 'bg-accent' : 'hover:bg-accent/50'
              )}
            >
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center w-6 h-6 shrink-0 marker gust-label-hidden">
                  {result.type === 'station' ? (
                    <StationMarker
                      speed={result.item.currentAverage ?? undefined}
                      gust={result.item.currentGust ?? undefined}
                      bearing={result.item.currentBearing ?? undefined}
                      unit={unit}
                      validBearings={result.item.validBearings ?? undefined}
                      size={30}
                      isOffline={result.item.isOffline}
                      sport={sport}
                    />
                  ) : result.type === 'site' ? (
                    <SiteMarker
                      validBearings={result.item.validBearings ?? undefined}
                      isOfficial={result.item.siteGuideUrl ? true : false}
                      size={24}
                      borderWidth={4}
                    />
                  ) : result.type === 'landing' ? (
                    <LandingMarker
                      size={24}
                      borderWidth={4}
                      isOfficial={result.item.siteGuideUrl ? true : false}
                    />
                  ) : result.type === 'webcam' ? (
                    <Camera className="w-5 h-5 scale-90" />
                  ) : (
                    <svg viewBox="0 0 18 18" className="w-5 h-5 opacity-70 scale-60">
                      <g transform="rotate(-90, 9, 9)">
                        <path d="m18,2.47l-9,6.53l-4.38,-4.38l-4.62,3.38l0,-2.48l4.83,-3.52l4.38,4.38l8.79,-6.38m0,12l-4.7,0l-4.17,3.34l-6.13,-5.93l-3,2.13l0,2.46l2.8,-2l6.2,6l5,-4l4,0l0,-2z" />
                      </g>
                    </svg>
                  )}
                </div>
                <span className="truncate">{result.item.name}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results message */}
      {isExpanded && query.trim() && results.length === 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-background border rounded-md shadow-lg overflow-hidden z-50">
          <div className="px-3 py-2 text-sm text-muted-foreground">
            {catalogueLoading ? 'Loading places…' : 'No results found'}
          </div>
        </div>
      )}
    </div>
  );
}
