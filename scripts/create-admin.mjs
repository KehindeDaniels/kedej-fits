// Creates an admin account for the admin panel — or, if the email already
// has an account, makes sure it is an admin and (when a password is given)
// resets its password.
//
//   node --env-file=.env.local scripts/create-admin.mjs you@example.com "a-strong-password"

import { createClient } from "@supabase/supabase-js";

const [email, password] = process.argv.slice(2);
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;

if (!url || !secret) {
  console.error(
    "Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (see .env.example).",
  );
  process.exit(1);
}
if (!email) {
  console.error(
    "Usage: node --env-file=.env.local scripts/create-admin.mjs <email> <password>",
  );
  process.exit(1);
}

const supabase = createClient(url, secret, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function findUser(address) {
  for (let page = 1; ; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage: 200,
    });
    if (error) throw error;
    const match = data.users.find(
      (u) => u.email?.toLowerCase() === address.toLowerCase(),
    );
    if (match || data.users.length < 200) return match;
  }
}

if (password && password.length < 12) {
  console.error("Use a password of at least 12 characters.");
  process.exit(1);
}

let user = await findUser(email);
if (user && password) {
  const { error } = await supabase.auth.admin.updateUserById(user.id, { password });
  if (error) throw error;
  console.log(`Password updated for ${email}`);
}
if (!user) {
  if (!password) {
    console.error("Give a password for the new account.");
    process.exit(1);
  }
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });
  if (error) throw error;
  user = data.user;
  console.log(`Created account ${email}`);
}

const { error } = await supabase.from("admins").upsert({ user_id: user.id });
if (error) throw error;
console.log(`${email} is now an admin.`);
