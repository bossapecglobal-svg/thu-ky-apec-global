#!/bin/bash

# Admin User Auto Setup Script for Supabase
# This script creates the admin user automatically in your Supabase instance

echo "=========================================="
echo "Supabase Admin User Auto Setup"
echo "=========================================="
echo ""

# Check if environment variables are set
if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
  echo "Error: NEXT_PUBLIC_SUPABASE_URL is not set"
  echo "Please create a .env.local file with:"
  echo "  NEXT_PUBLIC_SUPABASE_URL=your_supabase_url"
  echo "  NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key"
  exit 1
fi

if [ -z "$NEXT_PUBLIC_SUPABASE_ANON_KEY" ]; then
  echo "Error: NEXT_PUBLIC_SUPABASE_ANON_KEY is not set"
  exit 1
fi

echo "Using Supabase URL: $NEXT_PUBLIC_SUPABASE_URL"
echo ""
echo "Creating admin user..."
echo "Email: admin@example.com"
echo "Password: thuky@2026"
echo ""

# Create a Node.js script to create the user
cat > /tmp/create-admin-user.mjs << 'EOF'
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function createAdminUser() {
  try {
    // Attempt to sign up the user
    const { data, error } = await supabase.auth.signUp({
      email: 'admin@example.com',
      password: 'thuky@2026',
      options: {
        emailRedirectTo: undefined,
      },
    });

    if (error) {
      if (error.message.includes('already registered')) {
        console.log('✓ Admin user already exists (admin@example.com)');
        console.log('✓ You can now log in with:');
        console.log('  Email: admin@example.com');
        console.log('  Password: thuky@2026');
      } else {
        console.error('Error creating user:', error.message);
        process.exit(1);
      }
    } else if (data.user) {
      console.log('✓ Admin user created successfully!');
      console.log('✓ Email: ' + data.user.email);
      console.log('✓ Password: thuky@2026');
      console.log('');
      console.log('You can now log in with:');
      console.log('  Username: admin');
      console.log('  Password: thuky@2026');
    }
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exit(1);
  }
}

createAdminUser();
EOF

# Run the script
node /tmp/create-admin-user.mjs

if [ $? -eq 0 ]; then
  echo ""
  echo "=========================================="
  echo "Setup Complete! ✓"
  echo "=========================================="
  echo ""
  echo "Next steps:"
  echo "1. Go back to your app (npm run dev)"
  echo "2. Log in with:"
  echo "   Username: admin"
  echo "   Password: thuky@2026"
  echo ""
else
  echo ""
  echo "=========================================="
  echo "Setup Failed!"
  echo "=========================================="
  exit 1
fi
