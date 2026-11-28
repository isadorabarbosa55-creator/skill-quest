import { createClient } from "@supabase/supabase-js";

// URL e chave "publishable" são públicas por natureza (vão para o navegador) e protegidas pelo RLS do banco.
// Ficam como padrão aqui para o build funcionar também no Lovable e na hospedagem sem arquivo .env.
// Para apontar para outro projeto, defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://bfxlbxnfkyiixhtmwady.supabase.co";
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_ovZpL1kVOo2hdo_7-Y8eRQ_YnfSRjGH";

export const supabase = createClient(supabaseUrl, supabaseKey);
