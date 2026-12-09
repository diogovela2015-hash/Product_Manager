import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://gwvgwqadbnhpqglcgrxq.supabase.co";
const supabaseAnonKey = "sb_publishable_C-kqnnCwsr2NzjqKV8t7wA_izr-OzT_";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default supabase;
