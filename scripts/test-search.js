const SUPABASE_URL = 'https://zcxpcozoblyjwquqnwoc.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpjeHBjb3pvYmx5andxdXFud29jIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU4NDU3MzQsImV4cCI6MjA5MTQyMTczNH0.WC77QdODgBNYXtRjl3EEjnzMJgsPP38dwwZtjyPHPsE';

async function testSearch(q) {
  const sanitized = String(q).replace(/[%_\\]/g, c => '\\' + c);
  
  const res = await fetch(`${SUPABASE_URL}/rest/v1/users?select=id,username&limit=10`, {
    headers: {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
    }
  });
  
  if (!res.ok) {
    console.error('ERROR:', await res.text());
  } else {
    console.log(`Results for "${q}":`, await res.json());
  }
}

testSearch('chai');
testSearch('Arjun');
