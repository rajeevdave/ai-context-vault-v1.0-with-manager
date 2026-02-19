from PIL import Image, ImageDraw, ImageFont
import os

# Create output directory
os.makedirs('store-images', exist_ok=True)

def create_gradient(width, height):
    """Create purple gradient background"""
    img = Image.new('RGB', (width, height))
    draw = ImageDraw.Draw(img)
    
    for y in range(height):
        r = int(102 + (118 - 102) * y / height)
        g = int(126 + (75 - 126) * y / height)
        b = int(234 + (162 - 234) * y / height)
        draw.line([(0, y), (width, y)], fill=(r, g, b))
    
    return img

# 1. Small Promo Tile (440x280)
print("Creating Small Promo Tile (440x280)...")
tile_small = create_gradient(440, 280)
draw = ImageDraw.Draw(tile_small)

try:
    font_large = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 48)
    font_small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 20)
except:
    font_large = ImageFont.load_default()
    font_small = ImageFont.load_default()

# Text
text1 = "🧠 Dave Context Keeper"
text2 = "Give ChatGPT Long-Term Memory"

# Center text
bbox1 = draw.textbbox((0, 0), text1, font=font_large)
bbox2 = draw.textbbox((0, 0), text2, font=font_small)

x1 = (440 - (bbox1[2] - bbox1[0])) // 2
y1 = 80
x2 = (440 - (bbox2[2] - bbox2[0])) // 2
y2 = 160

draw.text((x1, y1), text1, fill='white', font=font_large)
draw.text((x2, y2), text2, fill='white', font=font_small)

tile_small.save('store-images/promo-tile-440x280.png')
print("✓ Saved promo-tile-440x280.png")

# 2. Marquee Promo Tile (1400x560)
print("Creating Marquee Promo Tile (1400x560)...")
tile_large = create_gradient(1400, 560)
draw = ImageDraw.Draw(tile_large)

try:
    font_huge = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 96)
    font_medium = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 36)
    font_tiny = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 24)
except:
    font_huge = ImageFont.load_default()
    font_medium = ImageFont.load_default()
    font_tiny = ImageFont.load_default()

text1 = "🧠 Dave Context Keeper"
text2 = "Give ChatGPT Long-Term Memory"
text3 = "Local • Private • Powered by Ollama"

bbox1 = draw.textbbox((0, 0), text1, font=font_huge)
bbox2 = draw.textbbox((0, 0), text2, font=font_medium)
bbox3 = draw.textbbox((0, 0), text3, font=font_tiny)

x1 = (1400 - (bbox1[2] - bbox1[0])) // 2
y1 = 150
x2 = (1400 - (bbox2[2] - bbox2[0])) // 2
y2 = 280
x3 = (1400 - (bbox3[2] - bbox3[0])) // 2
y3 = 360

draw.text((x1, y1), text1, fill='white', font=font_huge)
draw.text((x2, y2), text2, fill='white', font=font_medium)
draw.text((x3, y3), text3, fill='white', font=font_tiny)

tile_large.save('store-images/promo-tile-1400x560.png')
print("✓ Saved promo-tile-1400x560.png")

# 3. Screenshot Template (1280x800)
print("Creating Screenshot Template (1280x800)...")
screenshot = Image.new('RGB', (1280, 800), color='#f3f4f6')
draw = ImageDraw.Draw(screenshot)

# Draw a mockup browser window
draw.rectangle([20, 20, 1260, 780], fill='white', outline='#d1d5db', width=2)

# Title bar
draw.rectangle([20, 20, 1260, 60], fill='#667eea')
draw.text((40, 30), "ChatGPT + Dave Context Keeper", fill='white', font=font_medium)

# Content area - you'll need to add actual screenshots
draw.text((50, 100), "Screenshot Placeholder", fill='#6b7280', font=font_large)
draw.text((50, 180), "Take actual screenshots of:", fill='#6b7280', font=font_small)
draw.text((50, 220), "1. Extension popup showing stats", fill='#6b7280', font=font_small)
draw.text((50, 260), "2. Context being restored in ChatGPT", fill='#6b7280', font=font_small)
draw.text((50, 300), "3. Memory stats with topics", fill='#6b7280', font=font_small)
draw.text((50, 340), "4. Settings/configuration screen", fill='#6b7280', font=font_small)

screenshot.save('store-images/screenshot-template-1280x800.png')
print("✓ Saved screenshot-template-1280x800.png")

print("\n✅ All store images created in 'store-images/' folder")
print("\nNext steps:")
print("1. Review the promo tiles")
print("2. Take real screenshots of the extension in action")
print("3. Replace the template screenshot with actual ones")
