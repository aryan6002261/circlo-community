from PIL import Image, ImageDraw


def create_icon(size):
    img = Image.new("RGB", (size, size), "#111827")
    draw = ImageDraw.Draw(img)

    margin = size // 5

    draw.rounded_rectangle(
        (margin, margin, size - margin, size - margin),
        radius=size // 6,
        fill="#2563eb",
    )

    center = size // 2
    r = size // 5

    draw.ellipse(
        (center - r, center - r, center + r, center + r),
        fill="white",
    )

    return img


create_icon(192).save("public/icons/icon-192.png")
create_icon(512).save("public/icons/icon-512.png")

print("Circlo icons created successfully!")
