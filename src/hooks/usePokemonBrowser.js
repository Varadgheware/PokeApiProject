import { useMemo } from "react";
import Fuse from "fuse.js";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  fetchPokemonDetail,
  fetchPokemonIndex,
  fetchPokemonPage,
  fetchTypeMembers,
  fetchTypes
} from "../lib/pokeApi";
import { PAGE_SIZE } from "../lib/constants";

export function usePokemonBrowser({ searchTerm, selectedTypes, filteredPage }) {
  const indexQuery = useQuery({
    queryKey: ["pokemon-index"],
    queryFn: fetchPokemonIndex
  });

  const typesQuery = useQuery({
    queryKey: ["types"],
    queryFn: fetchTypes
  });

  const selectedTypeQuery = useQuery({
    queryKey: ["type-members", selectedTypes],
    queryFn: () => fetchTypeMembers(selectedTypes),
    enabled: selectedTypes.length > 0
  });

  const infiniteQuery = useInfiniteQuery({
    queryKey: ["pokemon-pages"],
    queryFn: fetchPokemonPage,
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset
  });

  const fuse = useMemo(() => {
    if (!indexQuery.data) return null;
    return new Fuse(indexQuery.data, {
      keys: ["name", "displayName"],
      threshold: 0.32,
      ignoreLocation: true
    });
  }, [indexQuery.data]);

  const filteredNames = useMemo(() => {
    const all = indexQuery.data || [];
    const term = searchTerm.trim().toLowerCase();
    const searched = term && fuse ? fuse.search(term).map((item) => item.item) : all;
    const typeMap = selectedTypeQuery.data;

    if (!selectedTypes.length || !typeMap) return searched;

    return searched.filter((pokemon) =>
      selectedTypes.every((type) => typeMap.get(type)?.has(pokemon.name))
    );
  }, [fuse, indexQuery.data, searchTerm, selectedTypeQuery.data, selectedTypes]);

  const hasFilters = Boolean(searchTerm.trim()) || selectedTypes.length > 0;
  const filteredSlice = useMemo(() => {
    const start = filteredPage * PAGE_SIZE;
    return filteredNames.slice(start, start + PAGE_SIZE);
  }, [filteredNames, filteredPage]);

  const filteredDetailQuery = useQuery({
    queryKey: ["filtered-details", filteredSlice.map((item) => item.name)],
    queryFn: () => Promise.all(filteredSlice.map((item) => fetchPokemonDetail(item.name))),
    enabled: hasFilters && filteredSlice.length > 0
  });

  const normalPokemon = useMemo(
    () => infiniteQuery.data?.pages.flatMap((page) => page.pokemon) || [],
    [infiniteQuery.data]
  );

  return {
    pokemon: hasFilters ? filteredDetailQuery.data || [] : normalPokemon,
    commandOptions: indexQuery.data || [],
    types: typesQuery.data || [],
    count: hasFilters ? filteredNames.length : infiniteQuery.data?.pages[0]?.count || 0,
    hasFilters,
    isLoading:
      indexQuery.isLoading ||
      typesQuery.isLoading ||
      (hasFilters ? filteredDetailQuery.isLoading : infiniteQuery.isLoading),
    isFetching:
      selectedTypeQuery.isFetching ||
      filteredDetailQuery.isFetching ||
      infiniteQuery.isFetchingNextPage,
    isError:
      indexQuery.isError ||
      typesQuery.isError ||
      selectedTypeQuery.isError ||
      filteredDetailQuery.isError ||
      infiniteQuery.isError,
    error:
      indexQuery.error ||
      typesQuery.error ||
      selectedTypeQuery.error ||
      filteredDetailQuery.error ||
      infiniteQuery.error,
    fetchNextPage: infiniteQuery.fetchNextPage,
    hasNextPage: hasFilters
      ? (filteredPage + 1) * PAGE_SIZE < filteredNames.length
      : infiniteQuery.hasNextPage,
    totalFilteredPages: Math.max(1, Math.ceil(filteredNames.length / PAGE_SIZE))
  };
}
