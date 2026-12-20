import type { Donation, LeaderboardResponse } from '@/models/donation.model';
import { authFetch, throwIfNotOk } from './api-error';

export async function fetchRecognitionLeaderboard(): Promise<LeaderboardResponse> {
  const res = await fetch(`${import.meta.env.VITE_API_PREFIX}/donations/leaderboard`);
  await throwIfNotOk(res);
  return res.json() as Promise<LeaderboardResponse>;
}

export async function listDonations(): Promise<Donation[]> {
  const res = await authFetch(`${import.meta.env.VITE_API_PREFIX}/donations`);
  await throwIfNotOk(res);
  return res.json() as Promise<Donation[]>;
}

export async function createDonation(body: {
  donorName: string;
  amount: number;
  donatedAt: string;
  region: string;
}): Promise<void> {
  const res = await authFetch(`${import.meta.env.VITE_API_PREFIX}/donations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  await throwIfNotOk(res);
}

export async function deleteDonation(id: string): Promise<void> {
  const res = await authFetch(`${import.meta.env.VITE_API_PREFIX}/donations/${id}`, {
    method: 'DELETE'
  });
  await throwIfNotOk(res);
}
