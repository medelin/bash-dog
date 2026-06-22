#!/bin/bash
# bash.dog - Supabase Setup Script

set -e

echo "========================================"
echo "BASH.DOG - Supabase Setup"
echo "========================================"
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
  echo "Error: Run this script from /var/www/bash.dog/public_html"
  exit 1
fi

# Check if Supabase env file exists
if [ ! -f "../.supabase.env" ]; then
  echo "Error: ../.supabase.env not found"
  echo "Please create it with your Supabase credentials"
  exit 1
fi

echo "1. Copying Supabase environment..."
cp ../.supabase.env .env.local
cp ../.supabase.env .env

echo "2. Generating Prisma client..."
npx prisma generate

echo "3. Pushing database schema to Supabase..."
echo "This will create all tables in your Supabase database."
read -p "Continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "Aborted."
  exit 1
fi

npx prisma db push --skip-generate

echo "4. Seeding database with sample data..."
npx tsx prisma/seed.ts

echo "5. Building Next.js app..."
npm run build

echo ""
echo "========================================"
echo "✅ SETUP COMPLETE!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Configure OAuth in Supabase Dashboard:"
echo "   https://bejpralnmegqpwxtvwzw.supabase.co/project/bejpralnmegqpwxtvwzw/auth/providers"
echo ""
echo "2. Add Service Role Key to .env.production:"
echo "   Get it from: https://bejpralnmegqpwxtvwzw.supabase.co/project/bejpralnmegqpwxtvwzw/settings/api"
echo ""
echo "3. Start the server:"
echo "   sudo systemctl restart bashdog"
echo ""
echo "4. Test the site:"
echo "   https://bash.dog"
echo ""
