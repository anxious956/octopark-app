import type { Profile } from "@/types";

const MOCK_USERS_KEY = "octopark-mock-users";

interface StoredUser {
  email: string;
  password: string;
  profile: Profile;
}

// Seed demo users — available out of the box so login works without registering first
const DEMO_USERS: StoredUser[] = [
  {
    email: "driver@octopark.com",
    password: "demo123456",
    profile: {
      id: "d0000000-0000-0000-0000-000000000001",
      email: "driver@octopark.com",
      role: "driver",
      full_name: "Ahmet Yilmaz",
      phone: "+905551234567",
      avatar_url: null,
      preferred_language: "tr",
      notification_preferences: { push: true, email: true, sms: false },
      created_at: "2025-01-15T10:00:00Z",
      updated_at: "2025-01-15T10:00:00Z",
    },
  },
  {
    email: "operator@octopark.com",
    password: "demo123456",
    profile: {
      id: "o0000000-0000-0000-0000-000000000001",
      email: "operator@octopark.com",
      role: "operator",
      full_name: "Mehmet Demir",
      phone: "+905559876543",
      avatar_url: null,
      preferred_language: "tr",
      notification_preferences: { push: true, email: true, sms: false },
      created_at: "2025-01-10T09:00:00Z",
      updated_at: "2025-01-10T09:00:00Z",
    },
  },
];

function getStoredUsers(): StoredUser[] {
  if (typeof window === "undefined") return DEMO_USERS;
  try {
    const stored: StoredUser[] = JSON.parse(localStorage.getItem(MOCK_USERS_KEY) || "[]");
    // Merge: demo users + any user-registered accounts (demo users always present)
    const storedEmails = new Set(stored.map((u) => u.email));
    const merged = [...stored];
    for (const demo of DEMO_USERS) {
      if (!storedEmails.has(demo.email)) merged.push(demo);
    }
    return merged;
  } catch {
    return DEMO_USERS;
  }
}

function saveStoredUsers(users: StoredUser[]) {
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
}

export function isMockMode(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  return !url || url.includes("placeholder");
}

export async function mockSignUp(params: {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  role: "driver" | "operator";
}): Promise<{ profile: Profile | null; error: string | null }> {
  // Simulate network delay
  await new Promise((r) => setTimeout(r, 600));

  const users = getStoredUsers();
  if (users.some((u) => u.email === params.email)) {
    return { profile: null, error: "Bu e-posta adresi zaten kayitli" };
  }

  const profile: Profile = {
    id: crypto.randomUUID(),
    email: params.email,
    role: params.role,
    full_name: params.full_name,
    phone: params.phone || null,
    avatar_url: null,
    preferred_language: "tr",
    notification_preferences: { push: true, email: true, sms: false },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  users.push({ email: params.email, password: params.password, profile });
  saveStoredUsers(users);

  return { profile, error: null };
}

export async function mockSignIn(params: {
  email: string;
  password: string;
}): Promise<{ profile: Profile | null; error: string | null }> {
  await new Promise((r) => setTimeout(r, 600));

  const users = getStoredUsers();
  const user = users.find(
    (u) => u.email === params.email && u.password === params.password
  );

  if (!user) {
    return { profile: null, error: "E-posta veya sifre hatali" };
  }

  return { profile: user.profile, error: null };
}
