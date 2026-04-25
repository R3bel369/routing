require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase URL or Anon Key missing in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function migrate() {
  try {
    const data = fs.readFileSync('tickets_db.json', 'utf8');
    const tickets = JSON.parse(data);

    if (tickets.length === 0) {
      console.log('No tickets to migrate.');
      return;
    }

    console.log(`Migrating ${tickets.length} tickets...`);

    const { data: insertedData, error } = await supabase
      .from('tickets')
      .insert(tickets.map(t => ({
        id: t.id,
        name: t.name,
        email: t.email,
        issue: t.issue,
        department: t.department,
        status: t.status,
        createdAt: t.createdAt
      })));

    if (error) {
      console.error('Error migrating data:', error);
      if (error.code === '42P01') {
        console.error('\nIMPORTANT: The table "tickets" does not exist in Supabase.');
        console.error('Please create it first using the SQL Editor in the Supabase dashboard.');
      }
    } else {
      console.log('Migration successful!');
    }
  } catch (err) {
    console.error('Migration failed:', err);
  }
}

migrate();
