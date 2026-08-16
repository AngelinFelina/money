// Supabase Edge Function: ml-score
// Calculates ML score based on business transactions and updates score_history + routing_decisions

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    );

    const { businessId, category } = await req.json();

    if (!businessId || !category) {
      return new Response(
        JSON.stringify({ error: 'Missing businessId or category' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // Fetch transactions for business
    const { data: transactions, error: txError } = await supabaseClient
      .from('transactions')
      .select('*')
      .eq('business_id', businessId)
      .order('date', { ascending: true });

    if (txError) throw txError;

    // Calculate features
    // 1. Revenue Consistency (30%)
    // 2. Revenue Trend (25%)
    // 3. Balance Stability (25%)
    // 4. Category Signal (20%)
    
    let totalRevenue = 0;
    let monthlyInflows: { [month: string]: number } = {};
    let pendingInvoices: any[] = [];

    (transactions || []).forEach(tx => {
      if (tx.amount > 0) {
        totalRevenue += tx.amount;
        const monthKey = tx.date.substring(0, 7);
        monthlyInflows[monthKey] = (monthlyInflows[monthKey] || 0) + tx.amount;
      }
      if (tx.pending && tx.amount > 0) {
        pendingInvoices.push(tx);
      }
    });

    const months = Object.values(monthlyInflows);
    const avgMonthly = months.length > 0 ? months.reduce((a, b) => a + b, 0) / months.length : 0;
    
    // Feature 1: Revenue Consistency (30%)
    let consistencyScore = 80;
    if (months.length > 1) {
      const variance = months.reduce((acc, m) => acc + Math.pow(m - avgMonthly, 2), 0) / months.length;
      const stdDev = Math.sqrt(variance);
      const cv = stdDev / (avgMonthly || 1);
      consistencyScore = Math.max(20, Math.min(100, Math.round(100 - (cv * 40))));
    }

    // Feature 2: Revenue Trend (25%)
    let trendScore = 75;
    if (months.length >= 2) {
      const recent = months[months.length - 1];
      const previous = months[0];
      const growthRate = (recent - previous) / (previous || 1);
      trendScore = Math.max(30, Math.min(100, Math.round(70 + (growthRate * 50))));
    }

    // Feature 3: Balance Stability (25%)
    const stabilityScore = totalRevenue > 15000 ? 85 : 60;

    // Feature 4: Category Signal (20%)
    let categorySignalScore = 70;
    if (category === 'subscription') categorySignalScore = 90;
    else if (category === 'retail') categorySignalScore = 80;
    else if (category === 'b2b_supplier') categorySignalScore = pendingInvoices.length > 0 ? 85 : 65;
    else if (category === 'gig_worker') categorySignalScore = 72;

    // Composite ML Score (0-100)
    const finalScore = Math.round(
      (consistencyScore * 0.30) +
      (trendScore * 0.25) +
      (stabilityScore * 0.25) +
      (categorySignalScore * 0.20)
    );

    // Save score to database
    const factorBreakdown = {
      revenueConsistency: { weight: 30, score: consistencyScore, contribution: Math.round(consistencyScore * 0.30), text: "Measures low monthly volatility in cash inflow." },
      revenueTrend: { weight: 25, score: trendScore, contribution: Math.round(trendScore * 0.25), text: "Evaluates month-over-month growth trajectory." },
      balanceStability: { weight: 25, score: stabilityScore, contribution: Math.round(stabilityScore * 0.25), text: "Analyzes cash cushion and liquidity buffer." },
      categorySignal: { weight: 20, score: categorySignalScore, contribution: Math.round(categorySignalScore * 0.20), text: "Industry business model risk signal." }
    };

    await supabaseClient.from('score_history').insert([{
      business_id: businessId,
      score: finalScore,
      factors: factorBreakdown,
      computed_at: new Date().toISOString()
    }]);

    return new Response(
      JSON.stringify({ score: finalScore, factors: factorBreakdown }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
