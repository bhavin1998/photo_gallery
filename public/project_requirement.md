Build a modern Photo Collage Maker using Next.js 15 (App Router), TypeScript, and Tailwind CSS.

Project Requirements:
- Users can upload multiple images from their device.
- No user authentication required.
- No database required.
- No server-side image storage.
- All image processing must happen in the browser.
- Images should remain only in client-side memory during the session.
- Use SVG icons only, if necessary.

Features:
1. Image Upload
   - Support uploading multiple images.
   - Drag & drop upload area.
   - Image preview after upload.

2. Collage Templates
   - Provide predefined layouts:
     - 2 Photos
     - 3 Photos
     - 4 Photos
     - 6 Photos
     - 9 Photos
   - Easily extensible for additional templates.

3. Collage Editor
   - Drag and reposition images inside collage cells.
   - Zoom in/out images.
   - Crop images within cells.
   - Rotate images.
   - Replace individual images.
   - Remove images.

4. Live Preview
   - Real-time collage preview while editing.
   - Responsive layout for desktop and mobile devices.

5. Export & Download
   - Generate final collage directly in the browser.
   - Download as PNG or JPEG.
   - Allow selecting output quality.


Technical Requirements:
- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- React Dropzone for uploads
- dnd-kit for drag interactions
- react-easy-crop for cropping
- html-to-image for exporting
- Zustand for state management

Code Requirements:
- Production-ready architecture.
- Reusable and scalable component structure.
- Clean folder organization.
- Fully typed TypeScript code.
- Modern UI/UX.
- Responsive design.
- No backend required.
- No database required.
- No image storage required.

Generate the complete application structure, components, state management, utilities, and implementation code.