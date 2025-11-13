#!/bin/bash
# Simple script to create placeholder icons using ImageMagick
# If ImageMagick is not installed, you can create icons manually or use an online tool

# Check if ImageMagick is installed
if ! command -v convert &> /dev/null; then
    echo "ImageMagick not found. Please install it with: brew install imagemagick"
    echo "Or create icons manually and place them in the icons/ directory"
    exit 1
fi

# Create a simple blue square icon with white "N" letter
for size in 16 32 48 128; do
    convert -size ${size}x${size} xc:'#2eaadc' \
            -gravity center \
            -pointsize $((size * 6 / 10)) \
            -fill white \
            -annotate +0+0 'N' \
            "icon${size}.png"
    echo "Created icon${size}.png"
done

echo "All icons created successfully!"
