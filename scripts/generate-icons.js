import { execSync } from 'child_process';
import { mkdirSync } from 'fs';

mkdirSync('public/icons', { recursive: true });
mkdirSync('public/screenshots', { recursive: true });

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Generate a base SVG icon
const svgIcon = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#302b63"/>
      <stop offset="50%" style="stop-color:#7c3aed"/>
      <stop offset="100%" style="stop-color:#ec4899"/>
    </linearGradient>
    <linearGradient id="cam" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1"/>
      <stop offset="100%" style="stop-color:#e2e8f0;stop-opacity:1"/>
    </linearGradient>
  </defs>
  <!-- Background -->
  <rect width="512" height="512" rx="80" fill="url(#bg)"/>
  <!-- Decorative circles -->
  <circle cx="420" cy="90" r="60" fill="white" opacity="0.05"/>
  <circle cx="80" cy="420" r="80" fill="white" opacity="0.05"/>
  <!-- Camera body -->
  <rect x="96" y="176" width="320" height="220" rx="28" fill="url(#cam)"/>
  <!-- Camera lens outer -->
  <circle cx="256" cy="286" r="75" fill="#302b63"/>
  <!-- Camera lens inner -->
  <circle cx="256" cy="286" r="55" fill="#7c3aed"/>
  <!-- Camera lens shine -->
  <circle cx="256" cy="286" r="35" fill="#a855f7"/>
  <circle cx="238" cy="268" r="10" fill="white" opacity="0.6"/>
  <!-- Viewfinder -->
  <rect x="170" y="148" width="60" height="36" rx="10" fill="url(#cam)"/>
  <!-- Flash -->
  <rect x="350" y="196" width="40" height="24" rx="8" fill="#fbbf24"/>
  <!-- Shutter button -->
  <circle cx="256" cy="286" r="16" fill="white" opacity="0.3"/>
  <!-- Sparkles -->
  <text x="370" y="160" font-size="48" fill="white" opacity="0.9">✨</text>
</svg>`;

import { writeFileSync } from 'fs';
writeFileSync('public/icons/icon.svg', svgIcon);

for (const size of sizes) {
  try {
    execSync(
      `convert -background none -resize ${size}x${size} public/icons/icon.svg public/icons/icon-${size}.png`,
      { stdio: 'pipe' }
    );
    console.log(`✅ Generated icon-${size}.png`);
  } catch (e) {
    // Fallback: use convert with inline SVG approach
    try {
      execSync(
        `convert -size ${size}x${size} xc:"#302b63" \\
        -fill "#7c3aed" -draw "roundrectangle 0,0 ${size-1},${size-1} ${Math.round(size*0.15)},${Math.round(size*0.15)}" \\
        -fill white -pointsize ${Math.round(size*0.4)} -gravity center -annotate 0 "📸" \\
        public/icons/icon-${size}.png`,
        { stdio: 'pipe' }
      );
      console.log(`✅ Generated icon-${size}.png (fallback)`);
    } catch (e2) {
      console.error(`❌ Failed icon-${size}: ${e2.message}`);
    }
  }
}

// Generate placeholder screenshots
try {
  execSync(`convert -size 390x844 gradient:"#302b63-#7c3aed" public/screenshots/screen1.png`, { stdio: 'pipe' });
  execSync(`convert -size 1280x800 gradient:"#302b63-#ec4899" public/screenshots/screen2.png`, { stdio: 'pipe' });
  console.log('✅ Generated screenshots');
} catch(e) {
  console.log('Screenshots skipped:', e.message);
}
