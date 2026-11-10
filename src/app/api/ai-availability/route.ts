import { NextRequest, NextResponse } from 'next/server';
import { aiRateLimiter, extractUserIdFromAuth } from '@/lib/ai/rate-limiter';
import { aiAvailabilityRequestSchema, validateRequest } from '@/lib/ai/validation';

export async function POST(req: NextRequest) {
  try {
    // Rate limiting check
    const authHeader = req.headers.get('authorization');
    const userId = extractUserIdFromAuth(authHeader);

    if (!userId) {
      return NextResponse.json({ error: 'Authentication required for AI features' }, { status: 401 });
    }

    const rateLimit = aiRateLimiter.check(userId);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please try again later.' },
        {
          status: 429,
          headers: {
            'Retry-After': rateLimit.retryAfter!.toString(),
            'X-RateLimit-Limit': '20',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
          },
        }
      );
    }

    // Input validation
    const body = await req.json();
    const validation = validateRequest(aiAvailabilityRequestSchema, body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error, issues: validation.issues },
        { status: 400 }
      );
    }

    const { title, location, pricePerNight, category, bookedDates } = validation.data;

    // Compute occupancy analytics from the booked dates array
    const today = new Date();
    const next30Days = new Date(today);
    next30Days.setDate(today.getDate() + 30);
    const next60Days = new Date(today);
    next60Days.setDate(today.getDate() + 60);

    const bookedSet = new Set(bookedDates);

    // Count booked days by day-of-week in next 60 days
    const weekdayBookings: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    const weekdayTotal: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

    let openInNext30 = 0;
    let openInNext60 = 0;

    const cur = new Date(today);
    while (cur <= next60Days) {
      const iso = cur.toISOString().split('T')[0];
      const dow = cur.getDay();
      weekdayTotal[dow]++;
      if (bookedSet.has(iso)) {
        weekdayBookings[dow]++;
      } else {
        if (cur <= next30Days) openInNext30++;
        openInNext60++;
      }
      cur.setDate(cur.getDate() + 1);
    }

    // Find the busiest + most open day-of-week
    const dowNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const occupancyByDow = Object.entries(weekdayTotal).map(([dow, total]) => ({
      dow: parseInt(dow),
      name: dowNames[parseInt(dow)],
      occupancyRate: total > 0 ? Math.round((weekdayBookings[parseInt(dow)] / total) * 100) : 0,
    }));

    const busiestDay = occupancyByDow.sort((a, b) => b.occupancyRate - a.occupancyRate)[0];
    const cheapestDay = occupancyByDow.sort((a, b) => a.occupancyRate - b.occupancyRate)[0];

    const overallOccupancy30 = Math.round(((30 - openInNext30) / 30) * 100);

    const analyticsContext = JSON.stringify({
      property: { title, location, pricePerNight, category },
      analytics: {
        openNightsNext30: openInNext30,
        openNightsNext60: openInNext60,
        occupancyRateLast30Days: `${overallOccupancy30}%`,
        busiestDayOfWeek: busiestDay?.name,
        busiestDayOccupancy: `${busiestDay?.occupancyRate}%`,
        cheapestAvailableDayOfWeek: cheapestDay?.name,
        cheapestDayOccupancy: `${cheapestDay?.occupancyRate}%`,
      },
    });

    const openAiKey = process.env.OPENAI_API_KEY;
    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const aiProvider = process.env.AI_PROVIDER || 'openai';

    if (!openAiKey && !anthropicKey) {
      // Return data-driven fallback (no AI key needed)
      return NextResponse.json({
        demandLevel: overallOccupancy30 >= 70 ? 'HIGH' : overallOccupancy30 >= 40 ? 'MEDIUM' : 'LOW',
        bestWindow: cheapestDay ? `${cheapestDay.name}s have the most availability` : 'Good availability this month',
        insights: [
          { label: 'Open nights (30d)', value: `${openInNext30} nights`, icon: 'calendar' },
          { label: 'Best day to book', value: cheapestDay?.name ?? 'Weekdays', icon: 'trending-down' },
          { label: 'Busiest day', value: busiestDay?.name ?? 'Weekends', icon: 'zap' },
          { label: 'Occupancy rate', value: `${overallOccupancy30}%`, icon: 'bar-chart' },
        ],
        tip: `Book on ${cheapestDay?.name}s for the best chance of availability.`,
      });
    }

    const systemPrompt = `You are a travel analytics expert for Hearth, a Kenyan property rental platform.
Given property data and occupancy analytics, return a concise JSON object with:
- demandLevel: "LOW" | "MEDIUM" | "HIGH" | "PEAK"
- bestWindow: string (1 sentence max, e.g. "Book 2 weeks ahead on weekdays for best rates")
- tip: string (1 actionable sentence for the guest, Kenya-market context)
- insights: array of exactly 4 objects, each with { label: string, value: string, icon: "calendar"|"trending-down"|"zap"|"bar-chart"|"clock"|"star" }

Be specific and data-driven. Respond ONLY with raw valid JSON.`;

    let responseText = '';

    if (aiProvider === 'anthropic' && anthropicKey) {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'claude-3-5-sonnet-latest',
          max_tokens: 400,
          system: systemPrompt,
          messages: [{ role: 'user', content: analyticsContext }],
        }),
      });
      const data = await response.json();
      responseText = data.content?.[0]?.text?.trim() ?? '';
    } else if (openAiKey) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${openAiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: process.env.AI_MODEL || 'gpt-4o-mini',
          max_tokens: 400,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: analyticsContext },
          ],
        }),
      });
      const data = await response.json();
      responseText = (data.choices?.[0]?.message?.content ?? '').trim();
    }

    const clean = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(clean);
    return NextResponse.json(parsed, {
      headers: {
        'X-RateLimit-Limit': '20',
        'X-RateLimit-Remaining': rateLimit.remaining.toString(),
        'X-RateLimit-Reset': new Date(rateLimit.resetAt).toISOString(),
      },
    });
  } catch (error) {
    console.error('AI Availability error:', error);
    return NextResponse.json({ error: 'Failed to generate availability insights' }, { status: 500 });
  }
}
