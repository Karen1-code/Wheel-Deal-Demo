# The Wheel Deal: Accessible Wheelchair Storage

An interactive 3D model of our storage design for wheelchair users. Press one button and the storage box turns 90° off the back of the chair, then slides forward to sit beside the user.

Built for the Student Disability Learning Center (SDLC) by **Brandon Crick, Karen Fuentes and Jack Perry**.

## Try it

Open `index.html` in any modern browser. No install, no build step, no internet needed except for the web fonts.

## How to use it

| Action | What it does |
| --- | --- |
| **Open storage / Close storage** | Runs the full motion: rotate 90°, then slide forward (or back) |
| **Drag** | Spin the chair around |
| **Scroll or pinch** | Zoom in and out |
| **Showroom · Side · Behind · From seat** | Jump to a camera angle. *From seat* shows what the user sees |
| **Options → Mount** | Put the system on the right or left side (for users with one-sided weakness) |
| **Options → Box colour** | Change the box colour |
| **Options → Part labels** | Label the clamp cuff, both motors, guide rail, box and button |
| **Options → Scrub motion** | Drag through the motion step by step |
| **Space bar** | Open or close the storage |

## Put it on GitHub Pages

1. Create a new repository on GitHub, for example `wheel-deal-storage`.
2. Upload `index.html`, `style.css`, `app.js` and this `README.md` (drag them onto the repository page, then **Commit changes**).
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose the `main` branch and the `/ (root)` folder, then **Save**.
5. After a minute your site is live at `https://<your-username>.github.io/wheel-deal-storage/`.

## Files

```
index.html   page layout and controls
style.css    look and feel
app.js       3D drawing, animation and controls
```

## How it works (code)

`app.js` draws the chair with a small 3D engine written for this project on the HTML canvas, so it runs in any browser without WebGL or outside libraries.

- **Scene graph:** the storage system is three nested groups: `pivot` (rotates around the backrest tube), `slider` (moves forward) and the box.
- **Motion:** one value `p` from 0 to 1. The first 45% rotates the box 90°; the rest slides it forward 0.41 m.
- **Drawing:** every tube, wheel and box face is projected to the screen, sorted back to front, shaded by a key light and given a soft floor shadow.

## Note

This is a concept model based on our 3D-printed prototype. Proportions are approximate, and materials and dimensions are not final.
