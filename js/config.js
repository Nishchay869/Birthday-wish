/* ============================================================
   ✏️  EDIT EVERYTHING PERSONAL HERE — no other file needs changes
   ============================================================ */
window.BIRTHDAY = {
  recipient: "Ananya Akka",
  age: 20,
  sender: "Shrikrutha",
  senderInitial: "S", // shown on the envelope's wax seal

  // Stage 5 — one reason per balloon (keep it to 4)
  reasons: [
    "You make ordinary days feel like they're worth showing up for.",
    "You remember the little things I mention once in passing.",
    "You're the calm I didn't know I needed until I had it.",
    "You make me want to be a better version of myself.",
  ],

  // Stage 6 — Polaroid gallery. Drop images into /photos and list them here.
  // Add or remove as many entries as you like.
  photos: [
    { src: "photos/photo1.jpg", caption: "Happy birthday to my favourite person 🥰" },
    { src: "photos/photo2.jpg", caption: "Matching reds, matching hearts ❤️✨" },
    { src: "photos/photo3.jpg", caption: "Today, we celebrate YOU 🥳" },
  ],

  // Stage 7 — the letter. Each string in `body` is a paragraph.
  letter: {
    greeting: "Dear Ananya Akka,",
    body: [
      "I was going to write something short and cute, but honestly there's too much I actually want to say — so bear with me.",
      "Happy 20th! I keep thinking about how lucky I am that, out of everyone in the world, I ended up with you as my person — the one I run to with good news, bad news, and every tiny useless thought in between.",
      "You make even the most boring days feel worth showing up for. You laugh at my worst jokes, you remember the little things, and you've been my calm on days when everything else felt loud.",
      "I hope this year is gentle with you. I hope it brings you every single thing you've been quietly wishing for — and a few surprises you never saw coming. Whatever it brings, I'll be right there next to you, cheering the loudest.",
      "Thank you for being exactly who you are. Never change.",
    ],
    signoff: "All my love,",
    signature: "— Shrikrutha",
  },

  // Stage 8 — "Say thanks" button
  thanks: {
    // Your WhatsApp number with country code, digits only (e.g. "919876543210").
    // Leave empty and WhatsApp will ask her to pick the contact.
    phone: "",
    message: "Thank you so much, Shrikrutha! 🥹💖 This was the sweetest birthday surprise ever. Love you!",
  },

  // Background music. Leave `file` empty to use the built-in music-box melody,
  // or put an mp3 in /audio and set e.g. file: "audio/birthday.mp3"
  music: {
    file: "",
    volume: 0.5, // 0 – 1
  },
};
