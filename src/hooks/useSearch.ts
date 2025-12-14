'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { PNode, PNodeDisplay, NodeFilters } from '@/types';
import { searchNodes, filterNodes } from '@/utils';

/**
 * Hook for search state management with debounce
 */
export function useSearch<T extends PNode>(
  nodes: T[],
  debounceMs: number = 300
) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // Debounce the search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs]);

  // Filter nodes based on debounced query
  const results = useMemo(() => {
    return searchNodes(nodes, debouncedQuery);
  }, [nodes, debouncedQuery]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setDebouncedQuery('');
  }, []);

  return {
    query,
    setQuery,
    results,
    isSearching: query !== debouncedQuery,
    clearSearch,
    hasResults: results.length > 0,
    resultCount: results.length,
  };
}

/**
 * Hook for combined filtering and searching
 */
export function useFilteredNodes<T extends PNode>(
  nodes: T[],
  initialFilters: NodeFilters = {}
) {
  const [filters, setFilters] = useState<NodeFilters>(initialFilters);
  const { query, setQuery, results: searchResults, isSearching, clearSearch } = useSearch(nodes);

  // Apply filters to search results
  const filteredNodes = useMemo(() => {
    return filterNodes(searchResults, filters) as T[];
  }, [searchResults, filters]);

  const updateFilter = useCallback(<K extends keyof NodeFilters>(
    key: K,
    value: NodeFilters[K]
  ) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const clearAll = useCallback(() => {
    clearSearch();
    clearFilters();
  }, [clearSearch, clearFilters]);

  return {
    query,
    setQuery,
    filters,
    setFilters,
    updateFilter,
    filteredNodes,
    isSearching,
    clearSearch,
    clearFilters,
    clearAll,
    totalCount: nodes.length,
    filteredCount: filteredNodes.length,
  };
}
