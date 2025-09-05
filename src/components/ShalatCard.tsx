
import type { PrayerTimes } from '../types/PrayerTime'

const ShalatCard = (prayer : PrayerTimes) => {
    return (
        <div className="text-center">
            <div className="text-lg sm:text-2xl xl:text-3xl 2xl:text-4xl mb-1 sm:mb-2 xl:mb-3 opacity-80 text-yellow-200">
                {prayer.arabic}
            </div>
            <h3 className="text-sm sm:text-xl xl:text-2xl 2xl:text-3xl font-bold text-white mb-2 sm:mb-3 xl:mb-4">
                {prayer.name}
            </h3>
            <div className="bg-white/25 rounded-lg p-2 sm:p-3 xl:p-4">
                <div className="text-lg sm:text-2xl xl:text-3xl 2xl:text-4xl font-mono font-bold text-white">
                    {prayer.time}
                </div>
            </div>
        </div>
    )
}

export default ShalatCard