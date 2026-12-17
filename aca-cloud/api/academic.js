import {createHandler} from '../cloud.mjs';
export default createHandler({url: process.env.SUPABASE_URL, key: process.env.SUPABASE_ANON_KEY, allowedEmail: process.env.ACA_PILOT_EMAIL});
