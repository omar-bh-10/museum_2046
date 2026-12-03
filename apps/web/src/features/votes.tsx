import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

const VOTER_KEY = 'museum-voter-id';
const VOTED_KEY = 'museum-voted';

/**
 * Identifiant anonyme et persistant du visiteur (localStorage, comme prévu dans schema.sql).
 * Avec sessionStorage, chaque onglet créait un nouveau votant → votes multiples non détectables.
 */
export function getVoterId(): string {
  try {
    let id = localStorage.getItem(VOTER_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VOTER_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID(); // navigation privée stricte : vote sans mémoire
  }
}

function readVoted(): string[] {
  try {
    return JSON.parse(localStorage.getItem(VOTED_KEY) ?? '[]') as string[];
  } catch {
    return [];
  }
}

/** Vote pour une fiche ; mémorise localement les fiches déjà votées. */
export function useVote(exhibitId: string | undefined) {
  const qc = useQueryClient();
  const [votedIds, setVotedIds] = useState(readVoted);

  const mutation = useMutation({
    mutationFn: () => api.vote(exhibitId!, getVoterId()),
    onSuccess: () => {
      const next = [...new Set([...readVoted(), exhibitId!])];
      try {
        localStorage.setItem(VOTED_KEY, JSON.stringify(next));
      } catch { /* stockage indisponible : on ignore */ }
      setVotedIds(next);
      qc.invalidateQueries({ queryKey: ['popular'] });
    },
  });

  const voted = !!exhibitId && votedIds.includes(exhibitId);
  return { voted, vote: () => mutation.mutate(), pending: mutation.isPending, error: mutation.error };
}
