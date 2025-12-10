import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// Credenciais do projeto Supabase
const supabaseUrl = 'https://frngeofcktumnutvkrus.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZybmdlb2Zja3R1bW51dHZrcnVzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMTk4NzksImV4cCI6MjA3OTc5NTg3OX0.x0g3Vra88D1pKBRwBl6Nn8pfE0SjYCr639KoB-X1EM4';

// Cliente oficial exportado para uso em toda a aplicação
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
