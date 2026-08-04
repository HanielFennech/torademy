import React, { useState, useEffect } from 'react';
import { CalendarIcon, SunIcon, MoonIcon, MapPinIcon, BookOpenIcon } from '@heroicons/react/24/outline';

export function HebrewDateWidget() {
  const [hebrewDate, setHebrewDate] = useState('');
  const [parasha, setParasha] = useState('');
  const [sunTimes, setSunTimes] = useState({ sunrise: '', sunset: '', hatsoth: '' });
  const [location, setLocation] = useState({ lat: 31.7683, lng: 35.2137, elevation: 754 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Géolocalisation + élévation (idem avant)
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation(prev => ({
            ...prev,
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }));

          fetch(`https://api.open-elevation.com/api/v1/lookup?locations=${position.coords.latitude},${position.coords.longitude}`)
            .then(res => res.json())
            .then(data => {
              if (data.results && data.results.length > 0) {
                setLocation(prev => ({ ...prev, elevation: data.results[0].elevation }));
              }
            })
            .catch(() => {
              setLocation(prev => ({ ...prev, elevation: 100 }));
            });
        },
        () => {
          // Erreur géoloc, on reste avec valeur par défaut
        }
      );
    }
  }, []);

  useEffect(() => {
    async function fetchData() {
      try {
        setIsLoading(true);
        setError(null);

        const todayISO = new Date().toISOString().split('T')[0];

        // Date hébraïque
        const hebcalResponse = await fetch(`https://www.hebcal.com/converter?cfg=json&date=${todayISO}&g2h=1`);
        const hebcalData = await hebcalResponse.json();
        if (hebcalData?.hebrew) setHebrewDate(hebcalData.hebrew);
        else throw new Error('Date hébraïque introuvable');

        // Parasha hebdomadaire
        const parashaResponse = await fetch('https://www.hebcal.com/shabbat/?cfg=json&geo=none&m=50');
        const parashaData = await parashaResponse.json();
        const parashaEvent = parashaData.items.find(item => item.category === 'parashat');
        if (parashaEvent) {
          setParasha(parashaEvent.title);
        } else {
          setParasha('Parasha non disponible');
        }

        // Horaires du soleil
        const sunResponse = await fetch(`https://api.sunrise-sunset.org/json?lat=${location.lat}&lng=${location.lng}&date=today&formatted=0`);
        if (!sunResponse.ok) throw new Error(`Erreur API soleil : ${sunResponse.status}`);
        const sunData = await sunResponse.json();
        if (sunData.status === 'OK') {
          const sunriseUTC = new Date(sunData.results.sunrise);
          const sunsetUTC = new Date(sunData.results.sunset);

          const elevationFactorSunrise = (location.elevation / 1000) * 7; // minutes
          const elevationFactorSunset = (location.elevation / 1000) * 5;  // minutes

          sunriseUTC.setTime(sunriseUTC.getTime() + elevationFactorSunrise * 60 * 1000);
          sunsetUTC.setTime(sunsetUTC.getTime() + elevationFactorSunset * 60 * 1000);

          const hatsothUTC = new Date((sunriseUTC.getTime() + sunsetUTC.getTime()) / 2);

          setSunTimes({
            sunrise: sunriseUTC.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
            sunset: sunsetUTC.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
            hatsoth: hatsothUTC.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }),
          });
        } else {
          throw new Error('Horaires du soleil non disponibles');
        }

      } catch (err) {
        setError(err.message);
        setSunTimes({ sunrise: 'N/A', sunset: 'N/A', hatsoth: 'N/A' });
        setHebrewDate('Date hébraïque non disponible');
        setParasha('Parasha non disponible');
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [location]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 flex items-center justify-center h-24">
        <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
        <span className="ml-2 text-gray-500">Chargement...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 text-center text-red-500 text-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center text-blue-600 space-x-3">
          <CalendarIcon className="h-5 w-5" />
          <h3 className="font-medium">Calendrier hébraïque</h3>

          <BookOpenIcon className="h-5 w-5" />
          <span className="font-semibold">{parasha}</span>
        </div>
        <div className="flex items-center text-gray-500 text-xs">
          <MapPinIcon className="h-4 w-4 mr-1" />
          <span>Élévation : ~{Math.round(location.elevation)} m</span>
        </div>
      </div>

      <div className="text-center mb-3" dir="rtl" lang="he">
        <p className="text-lg font-semibold text-gray-800 mb-1">{hebrewDate}</p>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
        <div className="flex items-center">
          <SunIcon className="h-4 w-4 mr-1 text-yellow-500" />
          <span>Lever : {sunTimes.sunrise}</span>
        </div>
        <div className="flex items-center">
          <MoonIcon className="h-4 w-4 mr-1 text-orange-500" />
          <span>Coucher : {sunTimes.sunset}</span>
        </div>
        <div className="flex items-center">
          <SunIcon className="h-4 w-4 mr-1 text-yellow-500" />
          <span>Hatsoth : {sunTimes.hatsoth}</span>
        </div>
      </div>
    </div>
  );
}
