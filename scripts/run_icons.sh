#!/bin/bash
mkdir -p public/icons public/screenshots

SIZES=(72 96 128 144 152 192 384 512)

for SIZE in "${SIZES[@]}"; do
  HALF=$((SIZE / 2))
  R=$((SIZE / 6))
  
  convert \
    \( -size ${SIZE}x${SIZE} gradient:"#302b63-#7c3aed" \) \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill white \
       -draw "roundrectangle 0,0 $((SIZE-1)),$((SIZE-1)) ${R},${R}" \) \
    -alpha off \
    \( +clone -alpha extract \) \
    -compose CopyOpacity -composite \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill "#ffffff22" \
       -draw "roundrectangle 0,0 $((SIZE-1)),$((SIZE-1)) ${R},${R}" \) \
    -composite \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill "white" \
       -draw "roundrectangle $((SIZE*19/64)),$((SIZE*34/100)) $((SIZE*45/64)),$((SIZE*78/100)) $((R/2)),$((R/2))" \) \
    -composite \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill "#1e1b4b" \
       -draw "circle $((SIZE/2)),$((SIZE*56/100)) $((SIZE/2 + SIZE*16/100)),$((SIZE*56/100))" \) \
    -composite \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill "#7c3aed" \
       -draw "circle $((SIZE/2)),$((SIZE*56/100)) $((SIZE/2 + SIZE*12/100)),$((SIZE*56/100))" \) \
    -composite \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill "#a78bfa" \
       -draw "circle $((SIZE/2)),$((SIZE*56/100)) $((SIZE/2 + SIZE*7/100)),$((SIZE*56/100))" \) \
    -composite \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill "white" \
       -draw "circle $((SIZE/2 - SIZE*4/100)),$((SIZE*51/100)) $((SIZE/2 - SIZE*1/100)),$((SIZE*51/100))" \) \
    -composite \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill "#e2e8f0" \
       -draw "roundrectangle $((SIZE*37/100)),$((SIZE*28/100)) $((SIZE*63/100)),$((SIZE*35/100)) $((R/3)),$((R/3))" \) \
    -composite \
    \( -size ${SIZE}x${SIZE} xc:none \
       -fill "#fbbf24" \
       -draw "circle $((SIZE*70/100)),$((SIZE*42/100)) $((SIZE*70/100 + SIZE*3/100)),$((SIZE*42/100))" \) \
    -composite \
    public/icons/icon-${SIZE}.png \
  && echo "✅ icon-${SIZE}.png" \
  || echo "❌ icon-${SIZE}.png failed"
done

# Screenshots
convert -size 390x844 gradient:"#0f0c1a-#7c3aed" \
  -fill white -gravity center -pointsize 40 -annotate 0 "SnapBooth" \
  public/screenshots/screen1.png 2>/dev/null && echo "✅ screen1.png"

convert -size 1280x800 gradient:"#0f0c1a-#ec4899" \
  -fill white -gravity center -pointsize 56 -annotate 0 "SnapBooth" \
  public/screenshots/screen2.png 2>/dev/null && echo "✅ screen2.png"

echo "All icons generated!"
