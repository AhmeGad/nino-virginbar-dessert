import React from 'react';

interface LogoProps {
  customLogoBase64?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function Logo({ customLogoBase64, className = '', size = 'md' }: LogoProps) {
  if (customLogoBase64) {
    return (
      <img
        src={customLogoBase64}
        alt="Nino Logo"
        referrerPolicy="no-referrer"
        className={`object-contain rounded-md border border-amber-500/30 ${
          size === 'sm' ? 'h-10 w-10' : size === 'lg' ? 'h-32 w-32' : 'h-16 w-16'
        } ${className}`}
        id="nino_custom_logo_img"
      />
    );
  }

  // Pure SVG high-fidelity vector reconstruction of the attached Nino logo!
  // It has the barista standing/holding behind 'nino' text with a bright neon lime outline.
  const sizeClasses = size === 'sm' ? 'h-16 w-16' : size === 'lg' ? 'h-48 w-48' : 'h-28 w-28';

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className} ${sizeClasses}`} id="nino_logo_vector_container">
      <svg 
        viewBox="0 0 400 340" 
        className="w-full h-full" 
        xmlns="http://www.w3.org/2000/svg"
        id="nino_svg_native_logo"
      >
        {/* 1. NEON LIME-YELLOW CONTOUR SHADOW BACKING (Unified shadow around character & text) */}
        <g id="neon_backing_contour">
          {/* Barista outline background */}
          <path 
            d="M 160 142 C 145 142, 140 126, 146 112 C 149 100, 162 86, 172 82 L 176 78 C 176 78, 180 54, 176 44 C 172 32, 188 22, 204 24 C 218 26, 226 38, 220 54 L 224 78 C 224 78, 238 86, 252 104 C 260 118, 254 142, 240 142 Z" 
            fill="#c6ff00" 
            stroke="#c6ff00" 
            strokeWidth="16" 
            strokeLinejoin="round" 
            strokeLinecap="round"
          />
          
          {/* 'nino' SVG Text outline background */}
          <text
            x="200"
            y="245"
            fontFamily="'Arial Black', 'Impact', 'Inter', sans-serif"
            fontWeight="950"
            fontSize="118"
            fill="#c6ff00"
            stroke="#c6ff00"
            strokeWidth="28"
            strokeLinejoin="round"
            strokeLinecap="round"
            textAnchor="middle"
            letterSpacing="-4"
          >nino</text>
        </g>

        {/* 2. CHUBBY MASCOT DRAWING (Placed right on the backing layer) */}
        <g id="mascot_barista_vector" className="transition-transform duration-300">
          {/* Left sleeve (Yellow) */}
          <path d="M 152 106 L 168 106 L 164 125 L 148 116 Z" fill="#c6ff00" stroke="#000000" strokeWidth="4.5" strokeLinejoin="round" />
          {/* Right sleeve (Yellow) */}
          <path d="M 248 106 L 232 106 L 236 125 L 252 116 Z" fill="#c6ff00" stroke="#000000" strokeWidth="4.5" strokeLinejoin="round" />

          {/* Left bare arm/hands (White) bent to hips */}
          <path d="M 164 125 C 160 135, 150 142, 148 116" fill="none" stroke="#000000" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 148 116 C 144 116, 146 122, 151 128 C 158 136, 172 144, 172 144" fill="none" stroke="#000000" strokeWidth="4.5" strokeLinecap="round" />

          {/* Right bare arm/hands (White) bent to hips */}
          <path d="M 236 125 C 240 135, 250 142, 252 116" fill="none" stroke="#000000" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 252 116 C 256 116, 254 122, 249 128 C 242 136, 228 144, 228 144" fill="none" stroke="#000000" strokeWidth="4.5" strokeLinecap="round" />

          {/* White arms fill underlay */}
          <path d="M 148 116 L 165 125 L 172 144 L 165 144 L 152 128 Z" fill="#ffffff" />
          <path d="M 252 116 L 235 125 L 228 144 L 235 144 L 248 128 Z" fill="#ffffff" />

          {/* Torso yellow-lime shirt background */}
          <path d="M 172 100 L 228 100 L 222 144 L 178 144 Z" fill="#c6ff00" stroke="#000000" strokeWidth="4.5" strokeLinejoin="round" />

          {/* Dark Black Apron */}
          <path d="M 185 100 L 215 100 L 212 144 L 188 144 Z" fill="#000000" stroke="#000000" strokeWidth="4.5" strokeLinejoin="round" />

          {/* Black Apron neck straps */}
          <path d="M 191 100 L 195 86 L 205 86 L 209 100" fill="none" stroke="#000000" strokeWidth="4.5" strokeLinejoin="round" />

          {/* Neck (White) */}
          <path d="M 195 86 L 195 78 L 205 78 L 205 86 Z" fill="#ffffff" stroke="#000000" strokeWidth="4.5" strokeLinejoin="round" />

          {/* Face structure (White) */}
          <path d="M 192 68 L 192 76 C 192 82, 208 82, 208 76 L 208 68 Z" fill="#ffffff" stroke="#000000" strokeWidth="4.5" strokeLinejoin="round" />
          
          {/* Black Hair styled up */}
          <path d="M 188 66 C 182 50, 218 50, 212 66 C 206 68, 194 68, 188 66 Z" fill="#000000" stroke="#000000" strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M 198 52 C 195 45, 205 45, 202 52 Z" fill="#000000" stroke="#000000" strokeWidth="2.5" />
        </g>

        {/* 3. ACTUAL "nino" BUBBLY BLACK TEXT (Slightly overlaps the base of master barista) */}
        <text
          x="200"
          y="245"
          fontFamily="'Arial Black', 'Impact', 'Inter', sans-serif"
          fontWeight="1000"
          fontSize="118"
          fill="#000000"
          stroke="#000000"
          strokeWidth="6"
          strokeLinejoin="round"
          paintOrder="stroke fill"
          textAnchor="middle"
          letterSpacing="-4"
          id="nino_central_black_text"
        >nino</text>

        {/* 4. tag/sub-label "Virgin bar & dessert" formatted in a sleek, elegant design-focused sans font */}
        <text
          x="200"
          y="312"
          fontFamily="'Outfit', 'Inter', 'Helvetica Neue', Arial, sans-serif"
          fontWeight="500"
          fontSize="24"
          fill="#ffffff"
          textAnchor="middle"
          letterSpacing="1.2"
          id="nino_text_subtitle"
        >Virgin bar &amp; dessert</text>
      </svg>
    </div>
  );
}

