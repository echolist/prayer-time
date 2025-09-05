import React from 'react';
import type { Hadith } from '../types/Hadith';


interface HadithCardProps {
    hadith: Hadith;
    hadithTransition: boolean;
}

const HadithCard: React.FC<HadithCardProps> = ({ hadith, hadithTransition }) => {
    return (
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 sm:p-4 xl:p-6 shadow-2xl border border-white/20 mb-6 sm:mb-8 xl:mb-6 flex-shrink-0 hover:bg-white/15 transition-all duration-300">
            <div className="flex items-center justify-between h-full">
                <div className="flex-1 mx-4 xl:mx-8 text-center">
                    <div className="mb-3 sm:mb-4 xl:mb-6">
                        <div
                            className={`transition-all duration-400 transform ${hadithTransition
                                    ? 'opacity-0 translate-y-4 scale-95'
                                    : 'opacity-100 translate-y-0 scale-100'
                                }`}
                        >
                            <div className="text-sm sm:text-base xl:text-lg 2xl:text-xl text-right font-arabic leading-relaxed text-white mb-3 sm:mb-4 xl:mb-6 px-2 xl:px-4 hover:text-yellow-100 transition-colors duration-300">
                                {hadith.arabic}
                            </div>
                            <div className="text-sm sm:text-base xl:text-2xl 2xl:text-4xl text-green-100 leading-relaxed mb-2 xl:mb-4 px-2 xl:px-4 hover:text-white transition-colors duration-300">
                                "{hadith.translation}"
                            </div>
                            <div className="text-xs sm:text-sm xl:text-base 2xl:text-lg text-yellow-300 font-semibold hover:text-yellow-200 transition-colors duration-300">
                                {hadith.source}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HadithCard;
