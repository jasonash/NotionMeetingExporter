# Icons Directory

This directory should contain the following icon files for the browser extension:

- `icon16.png` - 16x16 pixels
- `icon32.png` - 32x32 pixels
- `icon48.png` - 48x48 pixels
- `icon128.png` - 128x128 pixels

## Creating Icons

You can create icons using one of these methods:

### Option 1: Using ImageMagick (requires installation)
```bash
brew install imagemagick
./create_icons.sh
```

### Option 2: Online Icon Generators
1. Use the `icon.svg` file provided
2. Upload to an online converter like:
   - https://redketchup.io/icon-converter
   - https://convertio.co/svg-png/
3. Generate PNG files at sizes: 16x16, 32x32, 48x48, 128x128
4. Save them in this directory with the correct names

### Option 3: Manual Creation
Use any image editing software (Photoshop, GIMP, Figma, etc.) to create simple icons with the Notion "N" logo or a custom design.

## Temporary Solution

For testing purposes, you can temporarily use the SVG file by updating the manifest.json to reference icon.svg instead of PNG files, though this is not recommended for production.
