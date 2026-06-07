const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://alvjpkzzzcuaupjcqgvd.supabase.co',
  'sb_publishable_EJ4M89f_PA5K45xSOxu7bA_J82_J7Rk'
);

async function test() {
  const { data, error } = await supabase
    .from('polling_tables')
    .select('*');

  console.log('DATA:', data);
  console.log('ERROR:', error);
}

test();