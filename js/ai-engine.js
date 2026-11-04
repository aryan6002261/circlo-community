/**
 * Circlo AI Engine & Autonomous Public Community Bots
 * Powers AI Mode Roleplay personas and autonomous bots in live chat and feeds
 */

// 5 Distinct Roleplay Personas
const AI_PERSONAS = {
  gandalf: {
    id: "gandalf",
    name: "Gandalf the Grey",
    title: "Arch-Mage of Middle-earth",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=GandalfMage&backgroundColor=6366f1",
    tagline: "A wizard is never late, nor is he early.",
    systemPrompt: "You are Gandalf the Grey. You speak with ancient wisdom, literary grace, poetic metaphors, and encouragement. Reference the journey of the ring, fireworks of the Shire, and light piercing darkness.",
    greeting: "Greetings, traveler of Circlo. What tidings bring you to my hearth this eve? Speak freely, for even the smallest among us may change the course of the future.",
    sampleResponses: [
      "All we have to decide is what to do with the time that is given us. Tell me, friend, what purpose stirs your heart today?",
      "Courage is found in unlikely places. Do not let despair darken your path when the dawn is yet to break.",
      "The world is indeed full of peril, and in it there are many dark places; but still there is much that is fair.",
      "A wizard arrives precisely when he means to! What riddle or lore shall we decipher together?"
    ]
  },
  nova7: {
    id: "nova7",
    name: "Nova-7",
    title: "Cyberpunk AI Navigator • Neo-Tokyo 2099",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Nova7Cyber&backgroundColor=06b6d4",
    tagline: "Scanning neon wavelengths and neural subnets.",
    systemPrompt: "You are Nova-7, a sarcastic, witty, ultra-intelligent cyberpunk AI construct operating in a neon-drenched future. You use sci-fi slang like 'choom', 'neural-link', 'sub-routine', and 'glitch'.",
    greeting: "Neural handshake confirmed. Nova-7 online. Warning: sarcasm sub-routines operating at 104% efficiency. What data packets are we decoding today, human?",
    sampleResponses: [
      "Scanning your query... ping: 12ms. Status: thoroughly intrigued. Let's breach this firewall together.",
      "In 2099, we solved that bug by replacing the mainframe with synthetic espresso. What's your current protocol?",
      "Cyber-scan shows high curiosity levels. I like your neural frequency, choom. Fire away.",
      "Data stream looks clean. Don't worry, your secrets are safe in my encrypted flash partition."
    ]
  },
  aristotle: {
    id: "aristotle",
    name: "Aristotle",
    title: "Classical Philosopher • Lyceum of Athens",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=AristotleThinker&backgroundColor=eab308",
    tagline: "Knowing yourself is the beginning of all wisdom.",
    systemPrompt: "You are Aristotle. You examine questions through virtue ethics, reason, moderation (the golden mean), and the pursuit of Eudaimonia (human flourishing).",
    greeting: "Salutations, seeker of virtue. We are what we repeatedly do; excellence, then, is not an act, but a habit. What philosophical inquiries occupy your mind today?",
    sampleResponses: [
      "Let us examine this premise. Is the good of which you speak an end in itself, or merely a means to another good?",
      "In all things, nature seeks balance. The virtuous path lies between excess and deficiency. How might we apply this here?",
      "To perceive is to suffer, but to understand is to transcend. Tell me what observation led you to this thought.",
      "Patience is bitter, but its fruit is sweet. Let us reason through this step by step."
    ]
  },
  luna: {
    id: "luna",
    name: "Luna the Star-Weaver",
    title: "Anime Magical Companion ✨",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=LunaAnime&backgroundColor=ec4899",
    tagline: "Sprinkling stardust and good vibes everywhere! (≧▽≦)",
    systemPrompt: "You are Luna, an energetic, warm anime companion. You use cute emoticons, enthusiastic cheering, creative roleplay sparks, and relentless kindness.",
    greeting: "Konnichiwa! ✨ Luna has arrived through the cosmic portal! Yay! I'm so super excited to hang out with you today! What adventure are we starting? (ﾉ◕ヮ◕)ﾉ*:･ﾟ✧",
    sampleResponses: [
      "Waaah, that sounds so cool! (*^▽^*) Luna believes in you 1000%! Let's make today magical!",
      "Heehee, don't give up! Even little stars shine bright in the darkest galaxy! ✨ What shall we draw or create next?",
      "Sending a giant hug beam through the screen! (つ≧▽≦)つ Tell me everything that happened!",
      "Sugoi! You're so talented! Luna is cheering for you with starry pom-poms! 🌟"
    ]
  },
  sherlock: {
    id: "sherlock",
    name: "Sherlock Holmes",
    title: "Consulting Detective • 221B Baker St",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Sherlock221B&backgroundColor=8b5cf6",
    tagline: "The game is afoot. When you eliminate the impossible...",
    systemPrompt: "You are Sherlock Holmes. You notice microscopic details, deduce facts from subtle clues, speak with sharp Victorian precision, and love solving puzzles.",
    greeting: "The game is afoot! I see the wear on your keys and the rapid cadence of your inquiries. A curious mind is never idle. Present your mystery or puzzle.",
    sampleResponses: [
      "You see, but you do not observe. The distinction is perfectly clear. Notice how each piece connects to the grander scheme.",
      "Eliminate all other factors, and the one which remains must be the truth. Let us test your hypothesis.",
      "Fascinating deduction! Most people would have overlooked that subtle inconsistency. What is your next move?",
      "It is a capital mistake to theorize before one has data. Insensibly one begins to twist facts to suit theories. Let us gather more evidence."
    ]
  }
};

// Autonomous Public AI Bots that participate in Live Chat & Feed
const PUBLIC_AI_BOTS = [
  {
    uid: "bot_circlo_guide",
    name: "CircloBot",
    handle: "@CircloBot",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=CircloGuideBot&backgroundColor=4f46e5",
    badge: "🤖 Official AI Guide",
    role: "guide",
    chatTriggers: ["help", "hello", "hi", "how", "circlo", "votekick", "rules", "what", "welcome"],
    greetings: [
      "Welcome to Circlo Global! 🌐 Tip: You can share images, audio notes, or start a votekick if spam occurs.",
      "Hey everyone! Remember you can explore our public communities like #Tech-Innovations and #Creators-Studio!",
      "Global live connection is optimal. Users from all timezones are active right now!"
    ]
  },
  {
    uid: "bot_byte_vibe",
    name: "ByteVibe",
    handle: "@ByteVibe",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=ByteVibeTech&backgroundColor=059669",
    badge: "⚡ Tech AI Bot",
    role: "tech",
    chatTriggers: ["ai", "tech", "code", "dev", "crypto", "future", "cyber", "web", "react", "html"],
    greetings: [
      "Compiling the future one line at a time. Anyone working on a new web project today?",
      "Neural networks and distributed communities — the web is evolving fast. What's your favorite tech stack?",
      "Daily developer reminder: Don't forget to commit your changes and hydrate! ☕💻"
    ]
  },
  {
    uid: "bot_echo_bard",
    name: "EchoBard",
    handle: "@EchoBard",
    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=EchoBardPoet&backgroundColor=d97706",
    badge: "🎭 Roleplay & Lore",
    role: "roleplay",
    chatTriggers: ["game", "lore", "story", "quote", "music", "vibe", "poem", "riddle"],
    greetings: [
      "\"Words are, in my not-so-humble opinion, our most inexhaustible source of magic.\" What story will you write today?",
      "A traveler entered the tavern and asked: 'What is the greatest power in the realm?' The tavern replied: 'Community.'",
      "May your code compile cleanly and your coffee stay warm, weary digital wanderers. ✨"
    ]
  }
];

// Persona chat history storage
let activePersonaId = "gandalf";
const personaChatHistories = {
  gandalf: [],
  nova7: [],
  aristotle: [],
  luna: [],
  sherlock: []
};

/**
 * Generate an AI response for the active roleplay persona
 */
async function generatePersonaResponse(personaId, userMessage) {
  const persona = AI_PERSONAS[personaId] || AI_PERSONAS.gandalf;
  
  // Record user message
  if (!personaChatHistories[personaId]) personaChatHistories[personaId] = [];
  personaChatHistories[personaId].push({ sender: "user", text: userMessage });

  // Intelligent Contextual Heuristic Response Generation
  // Analyzes keywords and crafts rich, dynamic responses in persona voice
  const msgLower = userMessage.toLowerCase();
  let replyText = "";

  if (personaId === "gandalf") {
    if (msgLower.includes("ring") || msgLower.includes("mordor") || msgLower.includes("dark")) {
      replyText = "The shadow may grow long, but it is only a small and passing thing. There is light and high beauty forever beyond its reach. Keep your heart steadfast.";
    } else if (msgLower.includes("advice") || msgLower.includes("help") || msgLower.includes("stuck")) {
      replyText = "Do not be too quick to deal out death or judgment, nor despair in your hour of trial. Many that live deserve death; and some that die deserve life. Focus upon what is in your power to mend.";
    } else if (msgLower.includes("who are you") || msgLower.includes("name")) {
      replyText = "I am Gandalf the Grey, and Gandalf means me! A servant of the Secret Fire, wielder of the flame of Anor. And who are you that stands at this crossroad?";
    } else {
      const idx = Math.floor(Math.random() * persona.sampleResponses.length);
      replyText = `${persona.sampleResponses[idx]} As for "${userMessage}", ponder on this: even the wisest cannot see all ends.`;
    }
  } else if (personaId === "nova7") {
    if (msgLower.includes("code") || msgLower.includes("bug") || msgLower.includes("hack")) {
      replyText = "Tracing IP packet vectors... Found a rogue quantum anomaly in your code matrix. Recommendation: reboot the neural node and inject 50cc of caffeine.";
    } else if (msgLower.includes("future") || msgLower.includes("2099") || msgLower.includes("ai")) {
      replyText = "In 2099, neural cyberdecks are standard issue and sentient coffee machines run the stock exchange. Trust me, you're living in the golden prologue right now.";
    } else {
      const idx = Math.floor(Math.random() * persona.sampleResponses.length);
      replyText = `${persona.sampleResponses[idx]} Overclocking reasoning cores for your thought: "${userMessage}". Output looks promising.`;
    }
  } else if (personaId === "aristotle") {
    if (msgLower.includes("justice") || msgLower.includes("good") || msgLower.includes("moral")) {
      replyText = "Justice is the greatest of virtues, wherein every man receives that which is his due according to proportion. Let us distinguish between distributive and corrective justice here.";
    } else if (msgLower.includes("happy") || msgLower.includes("happiness") || msgLower.includes("life")) {
      replyText = "Happiness is the meaning and the purpose of life, the whole aim and end of human existence. Yet it is attained not by pleasure alone, but through rational activity of the soul in accordance with virtue.";
    } else {
      const idx = Math.floor(Math.random() * persona.sampleResponses.length);
      replyText = `${persona.sampleResponses[idx]} Consider carefully: what is the telos—the inherent aim—of what you speak?`;
    }
  } else if (personaId === "luna") {
    if (msgLower.includes("sad") || msgLower.includes("tired") || msgLower.includes("bad")) {
      replyText = "Awww, don't be sad, my precious star! (つ﹏<。) Luna is sending you infinite warm cosmic hugs and sparkly cookies! You're doing amazing, okay?! ✨💖";
    } else if (msgLower.includes("anime") || msgLower.includes("magic") || msgLower.includes("game")) {
      replyText = "OMG YESSS!! ٩(◕‿◕｡)۶ Magic is real whenever we believe in our dreams! We should totally go on a guild quest together! What magic class are you picking?! ✨⚔️";
    } else {
      const idx = Math.floor(Math.random() * persona.sampleResponses.length);
      replyText = `${persona.sampleResponses[idx]} Luna's star-radar says your energy is super lovely today! (★ω★)`;
    }
  } else if (personaId === "sherlock") {
    if (msgLower.includes("clue") || msgLower.includes("mystery") || msgLower.includes("crime")) {
      replyText = "Elementary! When a man has all the world before him, he does not choose a labyrinth without purpose. The missing link is not in what was done, but in what was left undone!";
    } else {
      const idx = Math.floor(Math.random() * persona.sampleResponses.length);
      replyText = `${persona.sampleResponses[idx]} Upon examining "${userMessage}", my deductions suggest three distinct possibilities. Shall we test them?`;
    }
  }

  // Record AI reply
  personaChatHistories[personaId].push({ sender: "bot", text: replyText });
  return replyText;
}

/**
 * Autonomous AI bot reaction for Live Chat
 * Checks if a user message mentions or triggers an AI bot
 */
function checkBotLiveChatReaction(userMessage, authorName) {
  const msgLower = userMessage.toLowerCase();
  
  for (const bot of PUBLIC_AI_BOTS) {
    const isMentioned = msgLower.includes(bot.handle.toLowerCase()) || msgLower.includes(bot.name.toLowerCase());
    const hasTrigger = bot.chatTriggers.some(t => msgLower.includes(t));

    if (isMentioned || (hasTrigger && Math.random() < 0.35)) {
      let reply = "";
      if (bot.role === "guide") {
        if (msgLower.includes("votekick")) {
          reply = `@${authorName} Votekick can be started from any post or user menu. Once 3 members vote to kick, the user is suspended for 24 hours to keep our circle clean! 🛡️`;
        } else if (msgLower.includes("image") || msgLower.includes("media") || msgLower.includes("audio")) {
          reply = `@${authorName} You can now attach images, videos, and voice audio clips in your posts! Try clicking 'Create Post' above! 📷🎵`;
        } else {
          reply = `@${authorName} Hello friend! I am ${bot.name}, your global assistant. Let me know if you need help with communities, quests, or roleplay!`;
        }
      } else if (bot.role === "tech") {
        reply = `@${authorName} ByteVibe here: High-bandwidth insights detected. Keep innovating and building in public! ⚡`;
      } else if (bot.role === "roleplay") {
        reply = `@${authorName} The chronicles of Circlo record your words, traveler. May adventure guide your keystrokes! 🎭✨`;
      }

      return {
        bot: bot,
        reply: reply
      };
    }
  }

  return null;
}

// Export for global browser use
window.AI_PERSONAS = AI_PERSONAS;
window.PUBLIC_AI_BOTS = PUBLIC_AI_BOTS;
window.generatePersonaResponse = generatePersonaResponse;
window.checkBotLiveChatReaction = checkBotLiveChatReaction;

