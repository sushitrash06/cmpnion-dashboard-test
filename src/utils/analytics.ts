export const trackEvent = (eventName: string, payload?: Record<string, any>) => {
  // In a real application, this would send data to Mixpanel, Amplitude, PostHog, etc.
  const timestamp = new Date().toISOString();
  
  console.group(`📊 [Analytics Event] ${eventName}`);
  console.log(`Time: ${timestamp}`);
  if (payload) {
    console.log('Payload:', payload);
  }
  console.groupEnd();
};
