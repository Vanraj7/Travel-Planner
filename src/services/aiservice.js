const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

export const generateItinerary = async (location, days, startDate, interests = []) => {
  const prompt = `
    You are a travel expert. Create a detailed ${days}-day itinerary for ${location} starting ${startDate}.
    
    Interests: ${interests.join(', ') || 'general sightseeing'}
    
    For each day, provide:
    - Morning activity (9 AM - 12 PM)
    - Afternoon activity (12 PM - 5 PM) 
    - Evening activity (5 PM - 9 PM)
    - Include specific place names, estimated costs, and brief descriptions
    
    Format as JSON:
    {
      "days": [
        {
          "day": 1,
          "activities": [
            {
              "time": "09:00",
              "title": "Place Name",
              "description": "What to do",
              "duration": "2-3 hours",
              "estimatedCost": 50,
              "category": "sightseeing|food|adventure|culture|nature|shopping"
            }
          ]
        }
      ],
      "topAttractions": ["Place 1", "Place 2", "Place 3"],
      "totalEstimatedBudget": 500,
      "tips": ["Tip 1", "Tip 2"]
    }
  `;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': window.location.origin,
      },
      body: JSON.stringify({
        model: 'mistralai/mistral-7b-instruct:free',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Extract JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    throw new Error('Invalid response format');
  } catch (error) {
    console.error('AI Error:', error);
    return getFallbackItinerary(location, days, startDate);
  }
};

// Fallback if AI fails
const getFallbackItinerary = (location, days, startDate) => {
  const activities = [
    { title: 'City Tour', description: `Explore ${location}`, duration: '3 hours', estimatedCost: 30, category: 'sightseeing' },
    { title: 'Local Market', description: 'Shopping and local cuisine', duration: '2 hours', estimatedCost: 50, category: 'shopping' },
    { title: 'Museum Visit', description: 'Cultural experience', duration: '2 hours', estimatedCost: 15, category: 'culture' },
    { title: 'Nature Walk', description: 'Scenic spots', duration: '2 hours', estimatedCost: 0, category: 'nature' },
  ];

  return {
    days: Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      activities: activities.map((act, j) => ({
        ...act,
        time: ['09:00', '12:00', '15:00'][j] || '09:00',
      })),
    })),
    topAttractions: [`Main ${location} Attraction`, 'Historic Center', 'Local Market'],
    totalEstimatedBudget: days * 100,
    tips: ['Book in advance', 'Try local food', 'Wear comfortable shoes'],
  };
};

export const getPlaceSuggestions = async (location) => {
  // You can integrate with a places API or use AI
  return [
    { name: `${location} City Center`, type: 'landmark' },
    { name: `Local Museum`, type: 'culture' },
    { name: 'Beach/ Park', type: 'nature' },
  ];
};