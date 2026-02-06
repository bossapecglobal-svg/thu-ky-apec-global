import { supabase } from './supabase';

/**
 * Create admin user in Supabase
 * Run this once to set up the admin account
 * 
 * Usage: npx ts-node lib/createAdminUser.ts
 */
export async function createAdminUser() {
  const email = 'admin@example.com';
  const password = 'thuky@2026';

  console.log('[v0] Creating admin user...');
  console.log('[v0] Email:', email);
  console.log('[v0] Password:', password);

  try {
    // Create user via Supabase
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        role: 'admin',
        name: 'Administrator',
      },
    });

    if (error) {
      console.error('[v0] Error creating user:', error);
      return false;
    }

    console.log('[v0] Admin user created successfully!');
    console.log('[v0] User ID:', data.user?.id);
    console.log('[v0] Email:', data.user?.email);
    console.log('\n✅ You can now log in with:');
    console.log('   Email:', email);
    console.log('   Password:', password);

    return true;
  } catch (error) {
    console.error('[v0] Failed to create admin user:', error);
    return false;
  }
}

// Run if called directly
if (require.main === module) {
  createAdminUser()
    .then((success) => {
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      console.error('[v0] Fatal error:', error);
      process.exit(1);
    });
}
