import arcjet, { shield, detectBot, slidingWindow } from '@arcjet/node';

const aj = arcjet({
  // Get your site key from https://console.arcjet.com and set it as an environment
  // variable rather than hard coding.
  key: process.env.ARCJET_KEY,
  rules: [
    // Shield protects your app from common attacks such as SQL injection
    shield({ mode: 'LIVE' }),
    // Create a bot detection rule
    detectBot({
      mode: 'LIVE', // Blocks requests. Use "DRY_RUN" to log only
      // Block all bots except the following
      allow: [
        'CATEGORY:SEARCH_ENGINE', // Google, Bing, etc
        'CATEGORY:PREVIEW', // Link previews such as Slack, Discord
        'CATEGORY:TOOL', // Allow tools
      ],
    }),
    // Sliding Window
    slidingWindow({
      mode: 'LIVE',
      max: 100, // Maximum 100 requests per interval
      interval: 60, // Per 60 second window
    }),
  ],
});

export default aj;
