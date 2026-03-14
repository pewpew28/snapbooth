#!/usr/bin/env python3
"""Generate PWA icons for SnapBooth using PIL/Pillow or pure ImageMagick."""
import os, subprocess, sys

os.makedirs('public/icons', exist_ok=True)
os.makedirs('public/screenshots', exist_ok=True)

SIZES = [72, 96, 128, 144, 152, 192, 384, 512]

def make_icon(size):
    """Use ImageMagick to create a beautiful gradient icon."""
    r = max(8, size // 6)  # corner radius
    half = size // 2
    cam_w = int(size * 0.62)
    cam_h = int(size * 0.44)
    cam_x = (size - cam_w) // 2
    cam_y = int(size * 0.34)
    lens_r = int(size * 0.155)
    cx = half
    cy = int(size * 0.56)
    
    cmd = [
        'convert',
        '-size', f'{size}x{size}',
        'xc:none',
        # Purple gradient background
        '(',
          '-size', f'{size}x{size}',
          'gradient:#302b63-#7c3aed',
        ')',
        # Rounded rect mask
        '(',
          '-size', f'{size}x{size}',
          'xc:none',
          '-fill', 'white',
          '-draw', f'roundrectangle 0,0 {size-1},{size-1} {r},{r}',
        ')',
        '-composite',
        # Pink accent overlay bottom
        '(',
          '-size', f'{size}x{size}',
          'gradient:none-#ec489980',
        ')',
        '-composite',
        # Camera body (white rounded rect)
        '-fill', 'white',
        '-draw', f'roundrectangle {cam_x},{cam_y} {cam_x+cam_w},{cam_y+cam_h} {r},{r}',
        # Lens outer dark
        '-fill', '#1e1b4b',
        '-draw', f'circle {cx},{cy} {cx+lens_r},{cy}',
        # Lens mid purple
        '-fill', '#7c3aed',
        '-draw', f'circle {cx},{cy} {cx+int(lens_r*0.73)},{cy}',
        # Lens inner light
        '-fill', '#a78bfa',
        '-draw', f'circle {cx},{cy} {cx+int(lens_r*0.47)},{cy}',
        # Lens shine
        '-fill', 'white',
        '-draw', f'circle {cx-int(lens_r*0.25)},{cy-int(lens_r*0.25)} {cx-int(lens_r*0.05)},{cy-int(lens_r*0.25)}',
        # Viewfinder bump (top of camera)
        '-fill', '#e2e8f0',
        '-draw', f'roundrectangle {cx-int(size*0.13)},{int(size*0.28)} {cx+int(size*0.13)},{int(size*0.35)} {int(r*0.5)},{int(r*0.5)}',
        # Flash dot
        '-fill', '#fbbf24',
        '-draw', f'circle {cam_x+int(cam_w*0.82)},{cam_y+int(cam_h*0.25)} {cam_x+int(cam_w*0.82)+int(size*0.04)},{cam_y+int(cam_h*0.25)}',
        f'public/icons/icon-{size}.png'
    ]
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode == 0:
        print(f'✅ icon-{size}.png')
    else:
        print(f'❌ icon-{size}.png: {result.stderr[:100]}')

for s in SIZES:
    make_icon(s)

# Screenshots
subprocess.run([
    'convert', '-size', '390x844',
    'gradient:#0f0c1a-#7c3aed',
    '-fill', 'white', '-gravity', 'center',
    '-pointsize', '48', '-annotate', '0', 'SnapBooth 📸',
    'public/screenshots/screen1.png'
], capture_output=True)

subprocess.run([
    'convert', '-size', '1280x800',
    'gradient:#0f0c1a-#ec4899',
    '-fill', 'white', '-gravity', 'center',
    '-pointsize', '64', '-annotate', '0', 'SnapBooth 📸',
    'public/screenshots/screen2.png'
], capture_output=True)

print('✅ screenshots generated')
print('Done!')
