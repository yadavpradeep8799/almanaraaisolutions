AL MANARA AI SOLUTIONS - WEBSITE

1. SETTINGS
   Open config.js in Notepad and add your WhatsApp number
   (digits only, with country code). Save the file.
   - Without a number, the form does not send anything.
   - With a number, the form opens WhatsApp with the enquiry written out.
   - To receive enquiries by email or in your CRM instead, add a form URL as formEndpoint.
   - Add the privacy, terms and cookie links when the approved pages are live.

   COLOURS: change theme to 'emerald', 'maroon' or 'orange'.

2. UPLOAD
   cPanel / Hostinger: upload everything in this folder into public_html.
   Netlify: drag this whole folder onto app.netlify.com/drop
   Vercel: import the folder as a static site (no build command).
   index.html must be at the top level.

3. AFTER UPLOAD
   Send one test enquiry from your phone, in English and in Arabic.

Text is in index.html. Each Arabic text is beside its English text, in data-ar.
Colours are in theme.js. The 3D models are in scene.js.
The pictures in img/ are stills of the 3D models, shown until the live 3D starts.
If you change a 3D model or its text, its stills need to be made again.
