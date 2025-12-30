import React from 'react';

export const BackgroundWaves: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden flex flex-col justify-end">
      <svg
        className="w-full h-[40vh] min-h-[300px]"
        viewBox="0 24 150 28"
        preserveAspectRatio="none"
        shapeRendering="auto"
      >
        <defs>
          <path
            id="gentle-wave"
            d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"
          />
        </defs>
        {/* Parallax Group */}
        <g>
          <use
            xlinkHref="#gentle-wave"
            x="48"
            y="0"
            className="fill-white/30 animate-wave-flow"
            style={{ animationDuration: '7s', animationDelay: '-2s' }}
          />
          <use
            xlinkHref="#gentle-wave"
            x="48"
            y="3"
            className="fill-white/50 animate-wave-flow"
            style={{ animationDuration: '10s', animationDelay: '-3s' }}
          />
          <use
            xlinkHref="#gentle-wave"
            x="48"
            y="5"
            className="fill-white/20 animate-wave-flow"
            style={{ animationDuration: '13s', animationDelay: '-4s' }}
          />
          <use
            xlinkHref="#gentle-wave"
            x="48"
            y="7"
            className="fill-white/10 animate-wave-flow"
            style={{ animationDuration: '20s', animationDelay: '-5s' }}
          />
        </g>
      </svg>
    </div>
  );
};
