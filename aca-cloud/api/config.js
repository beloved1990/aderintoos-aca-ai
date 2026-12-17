// Public browser configuration: the Supabase project URL and its public anon key only.
export default function handler(req, res){
 res.setHeader('Cache-Control', 'no-store');
 if(req.method !== 'GET'){res.setHeader('Allow', 'GET');return res.status(405).json({error: 'GET required'})}
 const url = String(process.env.SUPABASE_URL || '').replace(/\/+$/, ''), key = process.env.SUPABASE_ANON_KEY;
 if(!/^https:\/\//.test(url) || !key) return res.status(503).json({error: 'Pilot not configured'});
 res.status(200).json({url, key});
}
