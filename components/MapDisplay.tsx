import React, { useMemo } from 'react';
import { Source } from '../types';
import { useTranslation } from '../contexts/LanguageContext';

interface MapDisplayProps {
  source: Source;
}

const MapDisplay: React.FC<MapDisplayProps> = ({ source }) => {
  const { t } = useTranslation();
  const embedUrl = useMemo(() => {
    if (!process.env.API_KEY) {
      console.error("Google Maps API key is not available.");
      return null;
    }
    try {
      const url = new URL(source.uri);
      const query = url.searchParams.get('query');

      if (query) {
        // Handle search URLs like /search?query=...
        return `https://www.google.com/maps/embed/v1/search?key=${process.env.API_KEY}&q=${encodeURIComponent(query)}`;
      }
      
      // Handle place URLs like /place/Eiffel+Tower/
      if (url.pathname.includes('/place/')) {
          const parts = url.pathname.split('/');
          const placeIndex = parts.indexOf('place');
          if (placeIndex !== -1 && parts.length > placeIndex + 1) {
              const placeQuery = parts[placeIndex + 1].replace(/\+/g, ' ');
              return `https://www.google.com/maps/embed/v1/place?key=${process.env.API_KEY}&q=${encodeURIComponent(placeQuery)}`;
          }
      }

    } catch (error) {
      console.error("Error creating map embed URL:", error);
      return null;
    }
    return null; // Return null if we can't create an embed URL
  }, [source.uri]);

  if (!embedUrl) {
    return null;
  }

  return (
    <div className="mt-3">
      <h4 className="font-semibold text-gray-700 mb-2 text-sm">
        {source.title}
      </h4>
      <div className="aspect-video rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <iframe
          className="w-full h-full border-0"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={embedUrl}
        >
        </iframe>
      </div>
      <div className="mt-2 text-right">
        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">
          {t('viewOnGoogleMaps')}
        </a>
      </div>
    </div>
  );
};

export default MapDisplay;