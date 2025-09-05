import { useState, useEffect } from 'react';
import type { PrayerTimes } from './types/PrayerTime';
import { hadithCollection } from './data/Hadith';
import { useGeolocation } from './hooks/useGeolocation';
import ShalatCard from './components/ShalatCard';
import HadithCard from './components/HadithCard';





const App: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentHadithIndex, setCurrentHadithIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [hadithTransition, setHadithTransition] = useState(false);
  const [isIqamahCountdown, setIsIqamahCountdown] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(600); // 10 minutes = 600 seconds
  const [showIqamahMessage, setShowIqamahMessage] = useState(false);
  const [iqamahMessageTimer, setIqamahMessageTimer] = useState(0);
  const [isFetchingPrayerTimes, setLoadingPrayerTimes] = useState(true);
  const [prayerNames, setPrayerNames] = useState<PrayerTimes[] | null>(null);
  const { coords, error, loading } = useGeolocation();
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (!coords) return;

    const fetchPrayerTimes = async () => {
      setLoadingPrayerTimes(true);
      try {
        const response = await fetch(
          `https://api.aladhan.com/v1/timings?latitude=${coords.lat}&longitude=${coords.lng}&method=20` // Method 20 = Kemenag Indonesia
        );
        const data = await response.json();

        if (data.code !== 200) {
          throw new Error(data.status || 'Failed to fetch prayer times');

        }
        const timings = data.data.timings;

        setPrayerNames([
          { name: 'Shubuh', time: timings?.Fajr || "", arabic: 'صُبْحٌ' },
          { name: 'Dhuhur', time: timings?.Dhuhr || "", arabic: 'ظُهْرٌ' },
          { name: 'Ashar', time: timings?.Asr || "", arabic: 'عَصْرٌ' },
          { name: 'Maghrib', time: timings?.Maghrib || "", arabic: 'مَغْرِبٌ' },
          { name: 'Isya', time: timings?.Isha || "", arabic: 'عِشَاءٌ' }
        ]);


        setApiError(null);
      } catch (err: any) {
        setApiError(err.message || 'Terjadi kesalahan saat set waktu shalat, pastikan sudah di allow geolocationnya');
      } finally {
        setLoadingPrayerTimes(false);
      }
    };

    fetchPrayerTimes();
  }, [coords]);


  // Sample mosque images - in real implementation, these would be your actual image URLs
  const mosqueImages = [
    'https://images.unsplash.com/photo-1564769625905-50e93615e769?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=400&fit=crop',
  ];

  const masjidName = "Masjid Istiqamah";

  // Sample hadith collection

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      // Check if current time matches any prayer time
      const currentTimeStr = now.toTimeString().slice(0, 5); // HH:MM format
      const prayerTimesArray = Object.values(prayerNames ?? {});

      // Check if it's prayer time and not already in countdown mode
      if (prayerTimesArray.some(prayer => prayer.time === currentTimeStr) && !isIqamahCountdown && !showIqamahMessage) {
        setIsIqamahCountdown(true);
        setCountdownSeconds(600); // Reset to 10 minutes
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [prayerNames, isIqamahCountdown, showIqamahMessage]);

  // Change image every 5 seconds
  useEffect(() => {
    const imageTimer = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentImageIndex((prev) => (prev + 1) % mosqueImages.length);
        setIsTransitioning(false);
      }, 300);
    }, 5000);

    return () => clearInterval(imageTimer);
  }, [mosqueImages.length]);

  // Change hadith every 8 seconds
  useEffect(() => {
    const hadithTimer = setInterval(() => {
      setHadithTransition(true);
      setTimeout(() => {
        setCurrentHadithIndex((prev) => (prev + 1) % hadithCollection.length);
        setTimeout(() => setHadithTransition(false), 50);
      }, 400);
    }, 8000);

    return () => clearInterval(hadithTimer);
  }, [hadithCollection.length]);

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatCountdown = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCurrentPrayerName = (): string => {
    const currentTimeStr = currentTime.toTimeString().slice(0, 5);
    for (const prayer of prayerNames ?? []) {
      if (prayer.time === currentTimeStr) {
        return prayer.name;
      }
    }
    return '';
  };

  useEffect(() => {
    let countdownTimer: number;

    if (isIqamahCountdown && countdownSeconds > 0) {
      countdownTimer = setInterval(() => {
        setCountdownSeconds(prev => {
          if (prev <= 1) {
            // Countdown finished, show Iqamah message
            setIsIqamahCountdown(false);
            setShowIqamahMessage(true);
            setIqamahMessageTimer(5); // Show message for 5 seconds
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownTimer) clearInterval(countdownTimer);
    };
  }, [isIqamahCountdown, countdownSeconds]);

  // Handle Iqamah message display
  useEffect(() => {
    let messageTimer: number;

    if (showIqamahMessage && iqamahMessageTimer > 0) {
      messageTimer = setInterval(() => {
        setIqamahMessageTimer(prev => {
          if (prev <= 1) {
            // Message time finished, return to normal time display
            setShowIqamahMessage(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (messageTimer) clearInterval(messageTimer);
    };
  }, [showIqamahMessage, iqamahMessageTimer]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 p-3 sm:p-6 xl:p-8 overflow-y-auto">
      {/* Animated background overlay */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-96 h-96 bg-gradient-to-r from-emerald-400 to-green-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-1000"></div>
        <div className="absolute -bottom-8 left-40 w-96 h-96 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full mix-blend-multiply filter blur-xl animate-pulse delay-2000"></div>
      </div>

      <div className="h-full flex flex-col max-w-none xl:max-w-screen-2xl mx-auto">
        <div className="text-center mb-4 sm:mb-6 xl:mb-8 flex-shrink-0">
          <h1 className="text-2xl sm:text-3xl xl:text-4xl 2xl:text-5xl font-bold text-white leading-tight transform hover:scale-105 transition-transform duration-300 drop-shadow-lg">
            {masjidName}
          </h1>
        </div>
        {/* First Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 xl:gap-8 mb-6 sm:mb-8 xl:mb-6 flex-grow">
          {/* Left Column - Images */}
          <div className="col-span-1 w-full order-2 lg:col-span-2 xl:col-span-3 lg:order-1">
            {/* Image container with smooth transition */}
            <div className="relative w-full rounded-xl h-64 sm:h-80 lg:h-full">
              <img
                src={mosqueImages[currentImageIndex]}
                alt="Masjid"
                className={`rounded-xl absolute inset-0 w-full h-full object-cover transition-all duration-700 transform ${isTransitioning ? 'opacity-0 scale-110' : 'opacity-100 scale-100'
                  }`}
              />
              {/* Overlay with animated gradient */}
              <div className="rounded-xl absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20"></div>
              {/* Shimmer effect during transition */}
              {isTransitioning && (
                <div className="rounded-xl absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
              )}
            </div>
          </div>

          {/* Right Column - Time and Masjid Name */}
          <div className="xl:col-span-1 bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-6 xl:p-8 shadow-2xl border border-white/20 order-1 lg:order-2">
            <div className="text-center h-full flex flex-col justify-center">
              {/* Mosque Logo */}
              <div className="mb-4 sm:mb-6 xl:mb-8 flex justify-center">
                <img src="/logo.jpg" alt="Logo Masjid" className="rounded-xl w-24 sm:w-32 md:w-36 lg:w-full h-auto" />
              </div>

              <div className="bg-white/20 rounded-lg p-3 sm:p-4 xl:p-6 mb-3 sm:mb-4 xl:mb-6">
                {showIqamahMessage ? (
                  // Iqamah message display
                  <div className="text-center">
                    <div className="text-lg sm:text-2xl xl:text-3xl 2xl:text-4xl font-bold text-yellow-300 mb-2 animate-pulse">
                      🕌 Iqamah 🕌
                    </div>
                    <div className="text-sm sm:text-base xl:text-lg text-green-100">
                      {getCurrentPrayerName()}
                    </div>
                  </div>
                ) : isIqamahCountdown ? (
                  // Countdown display
                  <div className="text-center">
                    <div className="text-sm sm:text-base xl:text-lg text-yellow-300 mb-1">
                      Menuju Iqamah {getCurrentPrayerName()}
                    </div>
                    <div className="text-2xl sm:text-4xl xl:text-5xl 2xl:text-6xl font-mono font-bold text-red-300 mb-1 sm:mb-2 xl:mb-3 animate-pulse">
                      {formatCountdown(countdownSeconds)}
                    </div>
                    <div className="text-xs sm:text-sm xl:text-base text-yellow-200">
                      Bersiaplah untuk shalat berjamaah
                    </div>
                  </div>
                ) : (
                  // Normal time display
                  <>
                    <div className="text-2xl sm:text-4xl xl:text-5xl 2xl:text-6xl font-mono font-bold text-white mb-1 sm:mb-2 xl:mb-3 animate-pulse">
                      {formatTime(currentTime)}
                    </div>
                    <div className="text-xs sm:text-sm xl:text-base 2xl:text-lg text-green-100">
                      {formatDate(currentTime)}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Hadith Carousel */}
        <HadithCard
          hadith={hadithCollection[currentHadithIndex]}
          hadithTransition={hadithTransition}
        />

        {/* Second Row - Prayer Times */}
        {isFetchingPrayerTimes ? (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-4 xl:p-6 shadow-2xl border border-white/20 mb-6 sm:mb-8 xl:mb-6 flex-shrink-0 hover:bg-white/15 transition-all duration-300">
            <div className="text-sm sm:text-base xl:text-2xl 2xl:text-4xl text-red-300 leading-relaxed mb-2 xl:mb-4 px-2 xl:px-4 hover:text-white transition-colors text-center">
              Sedang ambil data . . .
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 xl:gap-6">

            {prayerNames?.map((prayer, index) => (// Log the prayer object for debugging purposes
              <div
                key={index}
                className="bg-white/15 backdrop-blur-sm rounded-xl p-3 sm:p-4 xl:p-4 shadow-xl border border-white/20 hover:bg-opacity-20 transition-all duration-300 flex flex-col justify-center"
              >

                <ShalatCard {...prayer} />


              </div>
            ))}

          </div>
        )}
        {/* Footer */}
        <div className="text-center mt-4 xl:mt-6 text-green-200 text-xs sm:text-sm xl:text-base opacity-75 px-4 flex-shrink-0">
          جَعَلَ اللَّهُ صَلاَتَكُمْ مَقْبُولَةً - Semoga shalat Anda diterima Allah SWT
        </div>
      </div>
    </div>
  );
};

export default App;