
'use server';

import fs from 'fs/promises';
import path from 'path';
import { revalidatePath } from 'next/cache';
import type { User } from '@/lib/users';

const usersFilePath = path.join(process.cwd(), 'public/data/users.json');

async function readUsersFromFile(): Promise<User[]> {
    try {
        const fileContent = await fs.readFile(usersFilePath, 'utf-8');
        return JSON.parse(fileContent);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            await writeUsersToFile([]);
            return [];
        }
        console.error("Error reading users file:", error);
        return [];
    }
}

async function writeUsersToFile(users: User[]): Promise<void> {
    try {
        await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), 'utf-8');
    } catch (error) {
        console.error("Error writing users file:", error);
        throw new Error("Could not save users.");
    }
}

export async function getUsers(): Promise<Omit<User, 'password'>[]> {
  const users = await readUsersFromFile();
  // Never return passwords to the client
  return users.map(({ password, ...user }) => user);
}

export async function getUserByUsername(username: string): Promise<User | undefined> {
    const users = await readUsersFromFile();
    return users.find(u => u.username === username);
}

export async function addUser(user: Omit<User, 'id'>): Promise<User> {
    const users = await readUsersFromFile();
    const existingUser = users.find(u => u.username === user.username);
    if (existingUser) {
        throw new Error("Username already exists");
    }
    const newId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const newUser: User = { id: newId, ...user };
    const updatedUsers = [...users, newUser];
    await writeUsersToFile(updatedUsers);
    revalidatePath('/admin/users');
    return newUser;
}

export async function deleteUser(userId: number): Promise<void> {
    const users = await readUsersFromFile();
    const updatedUsers = users.filter(u => u.id !== userId);
    if (users.length === updatedUsers.length) {
        throw new Error("User not found");
    }
    await writeUsersToFile(updatedUsers);
    revalidatePath('/admin/users');
}
