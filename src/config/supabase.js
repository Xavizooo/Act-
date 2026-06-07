import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pmuikpnrisvdhgrvfeyi.co';
const supabaseKey = 'sb_publishable_aDfn_dh1rm47SSHEHvKvOA_SbnSamqH';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);