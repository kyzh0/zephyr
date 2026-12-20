import type { Client } from '@/models/client.model';
import { authFetch, throwIfNotOk } from './api-error';

export async function getClientById(id: string): Promise<Client> {
  const res = await authFetch(`${import.meta.env.VITE_API_PREFIX}/clients/${id}`);
  await throwIfNotOk(res);
  return (await res.json()) as Client;
}

export async function listClients(): Promise<Client[]> {
  const res = await authFetch(`${import.meta.env.VITE_API_PREFIX}/clients`);
  await throwIfNotOk(res);
  return (await res.json()) as Client[];
}

export async function addClient(client: {
  name: string;
  email?: string;
  note?: string;
  apiKey: string;
  monthlyLimit: number;
}): Promise<void> {
  const res = await authFetch(`${import.meta.env.VITE_API_PREFIX}/clients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(client)
  });
  await throwIfNotOk(res);
}

export async function deleteClient(id: string): Promise<void> {
  const res = await authFetch(`${import.meta.env.VITE_API_PREFIX}/clients/${id}`, {
    method: 'DELETE'
  });
  await throwIfNotOk(res);
}

export async function patchClient(id: string, updates: Partial<Client>): Promise<void> {
  const res = await authFetch(`${import.meta.env.VITE_API_PREFIX}/clients/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates)
  });
  await throwIfNotOk(res);
}
