# FoundIt brand asset and design tokens

## Suitcase mark

`public/assets/foundit-brand/suitcase-mark.png` is a direct raster crop of the suitcase-style mark in the FoundIt lockup at the upper-left of the supplied Figma export, `/home/ubuntu/upload/Desktop@3x.webp` (2048 × 1366 px). The crop uses source pixels `(x=49, y=63, width=50, height=51)` and is saved losslessly as a 50 × 51 PNG. It preserves the original dark rounded-square tile and white suitcase glyph; it is not redrawn or reconstructed. The sidebar renders it at 34 × 35 CSS pixels as a decorative image (`alt=""`) alongside the existing FoundIt wordmark text. The original supplied export remains the authoritative source; this specification records provenance only.

## Approved sampled tokens

| Token | Value | Use |
| --- | --- | --- |
| Canvas | `#FEFDF7` | App background |
| Sidebar | `#F0F4F7` | Detached navigation panel |
| Surface | `#FFFFFF` | Cards and controls |
| Ink | `#181818` | Primary text |
| Border | `#DEDCD8` | Quiet separators and outlines |
| Found | `#1F6F5D` | Found-item accents |
| Missing | `#9F2B2C` | Missing-item accents |
| Resolved / claimed | `#7FE435` | Claimed/resolved status accent |

The mark is intentionally decorative because “FoundIt” remains visible as adjacent text; assistive technology does not receive a redundant image name.
