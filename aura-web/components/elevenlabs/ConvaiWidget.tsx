'use client';

import { useEffect, useRef } from 'react';
import { Mic } from 'lucide-react';
import { motion } from 'framer-motion';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'elevenlabs-convai': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          'agent-id': string;
          'visible'?: 'true' | 'false';
          style?: React.CSSProperties;
        },
        HTMLElement
      >;
    }
  }
}

export default function ConvaiWidget() {
  const isInitialized = useRef(false);
  const containerId = 'elevenlabs-widget-container';
  const scriptId = 'elevenlabs-script';

  useEffect(() => {
    // Only initialize once
    if (isInitialized.current) return;
    
    // Check if script already exists
    if (document.getElementById(scriptId)) {
      isInitialized.current = true;
      return;
    }

    // Create container if it doesn't exist
    let container = document.getElementById(containerId);
    if (!container) {
      container = document.createElement('div');
      container.id = containerId;
      container.style.position = 'fixed';
      container.style.bottom = '120px';
      container.style.right = '120px';
      container.style.zIndex = '1000';
      container.style.display = 'none';
      container.style.borderRadius = '16px';
      container.style.overflow = 'hidden';
      container.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
      document.body.appendChild(container);
    }

    // Create widget element if it doesn't exist
    let widget = document.querySelector('elevenlabs-convai');
    if (!widget) {
      widget = document.createElement('elevenlabs-convai');
      widget.setAttribute('agent-id', 'agent_8301k9mjjxfkfdp84m74dhaxrc4s');
      widget.setAttribute('visible', 'false');
      container.appendChild(widget);
    }

    // Load the script
    const script = document.createElement('script');
    script.id = scriptId;
    script.src = 'https://unpkg.com/@elevenlabs/convai-widget-embed';
    script.async = true;
    script.onload = () => {
      console.log('ElevenLabs widget script loaded');
      container.style.display = 'block';
      isInitialized.current = true;
    };

    document.body.appendChild(script);

    // Cleanup function
    return () => {
      // We'll keep the widget in the DOM but hidden when navigating
      if (container) {
        container.style.display = 'none';
      }
    };
  }, []);

  const toggleWidget = () => {
    const container = document.getElementById(containerId);
    const widget = document.querySelector('elevenlabs-convai');
    
    if (widget && container) {
      const isVisible = widget.getAttribute('visible') === 'true';
      widget.setAttribute('visible', (!isVisible).toString());
      container.style.display = isVisible ? 'none' : 'block';
    }
  };

  return (
    <motion.div 
      className="fixed bottom-8 right-32 z-50"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.5, duration: 0.5 }}
    >
      <div className="relative group">
        <button 
          onClick={toggleWidget}
          className="p-3 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110"
          aria-label="Voice Assistant"
        >
          <Mic className="w-6 h-6 text-white" />
        </button>
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
        <div className="absolute -bottom-2 -right-2 bg-white text-black text-xs font-bold px-2 py-0.5 rounded-full">
          AI
        </div>
      </div>
    </motion.div>
  );
}
