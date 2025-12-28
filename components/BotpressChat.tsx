// components/BotpressChat.tsx
'use client';

import Script from 'next/script';
declare global {
  interface Window {
    botpressWebChat?: {
      init: (config: any) => void;
      sendEvent: (event: { type: string }) => void;
    };
  }
}

export default function BotpressChat() {
  return (
    <>
      <Script
        src="https://cdn.botpress.cloud/webchat/v3.0/inject.js"
        strategy="afterInteractive"
        onLoad={() => {
          window.botpressWebChat?.init({
            botId: "443e6a6b-57cb-4aa1-ba0e-a2bbf3c8e1f8",
            hostUrl: "https://cdn.botpress.cloud/webchat/v1",
            clientId: "110fe86f-a08c-40bf-9f6d-059a3e394ee5",
            hideWidget: false,
            botName: "Your Bot Name",
            containerWidth: "400px",
            desktopHeight: "600px",
      
            // Optional: Style the avatar further
            styles: {
              avatar: {
                size: '60px', // Make it larger
                borderRadius: '50%', // Circular avatar
                backgroundColor: 'transparent', // Remove default background
              },
              botMessage: {
                avatar: {
                  size: '60px', // Match widget avatar size
                }
              }
            }
          });
        }}
      />
      <Script
        src="https://files.bpcontent.cloud/2025/07/03/09/20250703092341-FFDNPZLS.js"
        strategy="afterInteractive"
      />
    </>
  );
}