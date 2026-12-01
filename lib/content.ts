// Contenuti del sito: solo fatti verificati.
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const gh = (p: string) => `https://github.com/${p}`;
export const asset = (p: string) => `${base}${p}`;

export type Media =
  | { kind: "video"; src: string; poster: string; w: number; h: number; chapters?: [number, string][] }
  | { kind: "image"; src: string; w: number; h: number }
  | { kind: "can" };

export type Work = {
  title: string;
  media?: Media;
  text: string;
  stack: string[];
  image: string;
  url?: string;
  linkLabel?: string;
  note?: string;
  fit?: "contain";
};

// I quattro lavori grandi: firmware, hardware, sicurezza.
export const featured: Work[] = [
  {
    title: "VT100 Provisioning Console",
    text: "A console that gives each IoT board its identity before it ships: a MAC address from a managed pool, MQTT credentials, a mutual TLS certificate, and a way to revoke it later.",
    stack: ["MQTT", "X.509", "mTLS"],
    image: "",
    media: { kind: "video", src: asset("/vid/vt100-v3.mp4"), poster: asset("/img/vt100-poster-v3.webp"), w: 1600, h: 950,
      chapters: [[0, "Model"], [12, "Units"], [26, "MAC pool"], [42, "MQTT"], [58, "Revoke"]] },
    note: "Internship at VT100. Private repository.",
  },
  {
    title: "Portable CAN Bus Sniffer",
    text: "An MCP2515 reads CAN frames over SPI; an Arduino decodes ID, length and payload and prints them live on a 16x2 LCD. Plug it into a bus and read it, no laptop needed.",
    stack: ["C++", "Arduino", "SPI", "CAN"],
    image: "",
    media: { kind: "can" },
    url: gh("stek765/Portable-CAN-bus-Sniffer"),
  },
  {
    title: "X.509 mTLS Chat",
    text: "LAN chat and file sharing where only clients with a certificate from your own CA can connect. The server reads the identity from the certificate on every request, so removing a user locks them out at once.",
    stack: ["Python", "Flask", "OpenSSL", "mTLS"],
    image: "",
    media: { kind: "image", src: asset("/img/x509.webp"), w: 2400, h: 1260 },
    url: gh("stek765/x509-mtls-chat"),
  },
  {
    title: "Airdrop-CLI",
    text: "AirDrop for machines without a screen: finds peers on the LAN with mDNS and sends files over TLS, after you compare a fingerprint by eye.",
    stack: ["Python", "mDNS", "TLS"],
    image: "",
    media: { kind: "video", src: asset("/vid/airdrop.mp4"), poster: asset("/img/airdrop-poster.webp"), w: 1000, h: 530 },
    url: gh("stek765/Airdrop-CLI"),
  },
];



// Percorso: è una sequenza vera, in ordine di tempo.
export const path = [
  { when: "Sep 2020 – Sep 2025", what: "BSc in Computer Science, University of Verona", detail: "Thesis: a web app split into microservices behind a reverse proxy." },
  { when: "Oct 2025 – Jan 2026", what: "Internship at VT100", detail: "Provisioning console for IoT boards: identity, certificates, revocation." },
  { when: "Mar – Oct 2026", what: "Firmware developer at Edalab", detail: "C on custom boards, FreeRTOS on ESP32 and STM32." },
  { when: "From Mar 2027", what: "MSc thesis with Brightsight", detail: "The EU Cyber Resilience Act and the Radio Equipment Directive." },
  { when: "Jul 2027", what: "MSc, University of Verona", detail: "Graduation, planned." },
];

export const me = {
  name: "Stefano Zanolli",
  email: "stefanozanolli765@gmail.com",
  cv: asset("/cv.pdf"),
  links: [
    { label: "GitHub", url: gh("stek765") },
    { label: "Blog", url: "https://stekblog.pages.dev" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/stefano-zanolli-76616b206/" },
  ],
};

// ---------- Altro lavoro: fuori dal firmware ----------

export const blog = {
  title: "Stek Blog",
  url: "https://stekblog.pages.dev",
  text: "I try GitHub repos and tools on my homelab and publish the verdict: what it is, how I tested it safely, the numbers, and whether I kept it. It also collects my own projects and my homelab setup. The code of the blog's projects lives in the stekblog organisation on GitHub.",
  org: gh("stekblog"),
  image: asset("/img/sites/blog.webp"),
};

export const sites = [
  { title: "Malga Campegno", text: "Site pitched to a mountain restaurant.", url: "https://malga-campegno.menu-reshape.workers.dev", image: asset("/img/sites/malga.webp") },
  { title: "Mixed by Diezus", text: "Redesign for a mixing and mastering engineer, built on his own photos.", url: "https://mixedbydiezus.menu-reshape.workers.dev", image: asset("/img/sites/diezus.webp") },
  { title: "Volo", text: "Product site for a restaurant order-taking handheld I am designing on ESP32.", url: "https://volo-palmare.menu-reshape.workers.dev", image: asset("/img/sites/volo.webp") },
  { title: "NFC menu", text: "Demo of the NFC menu that runs in a paying restaurant: Cloudflare Worker, Supabase, React.", url: "https://nfc-menu-demo.menu-reshape.workers.dev", image: asset("/img/sites/nfc.webp") },
  { title: "Cinematic scroll", text: "A 240-frame image sequence driven by scroll, on canvas.", url: "https://cinematic-scroll.menu-reshape.workers.dev", image: asset("/img/sites/cinematic.webp") },
  { title: "Fava", text: "Template for shops that sell products: a chocolate maker.", image: asset("/img/sites/fava.webp") },
  { title: "Ossidiana", text: "Product template with a wall of niches: a perfume house.", image: asset("/img/sites/ossidiana.webp") },
  { title: "Ottava Uno", text: "Product page with specs, chapters and a configurator: a home speaker.", image: asset("/img/sites/ottava.webp") },
  { title: "Osteria Fiora", text: "Restaurant template: the home page is today's menu.", image: asset("/img/sites/fiora.webp") },
  { title: "Osteria Brolo", text: "Template for osterie: a candlelit dinner in Verona.", image: asset("/img/sites/brolo.webp") },
  { title: "Torre Lume", text: "Template for homes and B&Bs: pick a floor on the tower.", image: asset("/img/sites/torre-lume.webp") },
  { title: "Pala", text: "Takeaway template with orders, Stripe payments and a Wallet pass.", image: asset("/img/sites/pala.webp") },
  { title: "Lindo", text: "Template for services: book a home cleaning in a minute.", image: asset("/img/sites/lindo.webp") },
];

export const books: { what: string; from: string; cover: string; now?: boolean }[] = [
  { what: "Electronics", from: "Paul Scherz and Simon Monk, Practical Electronics for Inventors", cover: asset("/img/books/electronics.webp"), now: true },
  { what: "C", from: "Kernighan and Ritchie, The C Programming Language", cover: asset("/img/books/c.webp") },
  { what: "C++", from: "Bjarne Stroustrup, The C++ Programming Language", cover: asset("/img/books/cpp.webp") },
  { what: "Rust", from: "The Rust Programming Language", cover: asset("/img/books/rust.webp") },
  { what: "x86-64 Assembly", from: "Jonathan Bartlett, Learn to Program with Assembly", cover: asset("/img/books/assembly.webp") },
  { what: "C and Assembly", from: "Jon Erickson, Hacking: The Art of Exploitation", cover: asset("/img/books/hacking.webp") },
  { what: "Python", from: "Eric Matthes, Python Crash Course", cover: asset("/img/books/python.webp") },
];
export const booksUrl = gh("stek765/programming-languages-notes");

// Corsi: ognuno porta alla sua cartella di appunti su GitHub.
const course = (folder: string) => `${gh("stek765/university-courses")}/tree/main/${folder}`;
export const courses = [
  { name: "Cryptography and Network Security", detail: "Ciphers, key exchange, certificates, IPsec, firewalls", url: course("Crittografia-e-Network-Security"), image: asset("/img/courses/crypto-flow.webp") },
  { name: "Network Basics", detail: "Sockets, MQTT, Wireshark, Docker, RSA", url: course("Sicurezza-delle-reti"), image: asset("/img/courses/ipsec.webp") },
  { name: "Signals and Image Processing", detail: "Fourier, filters, images", url: course("Sistemi-Segnali-ed-Elaborazione-immagini"), image: asset("/img/courses/signals.webp") },
  { name: "Software Design and Validation", detail: "Smart-Tracking, Java and Spring", url: course("Progettazione-e-Validazione-Software"), image: asset("/img/courses/swdesign.webp"), fit: "contain" },
  { name: "Operating Systems", detail: "A client/server project in C", url: course("Progetto-Sistemi-Operativi"), image: asset("/img/courses/os-rings.svg") },
  { name: "Computer Architecture", detail: "Assembly lab, FSM and datapath in SIS", url: course("Progetto-Assembly"), image: asset("/img/courses/cpu.svg") },
];
export const coursesUrl = gh("stek765/university-courses");

export const smallRepos: { title: string; text: string; url?: string; image?: string; fit?: "contain" | "light" | "icon"; flow?: boolean; tag?: string }[] = [
  { title: "TV-Home", text: "Launcher for cheap Android TVs, with on-device search and playback.", url: gh("stekblog/TV-Home"), image: asset("/img/repos/tvhome.webp") },
  { title: "Wanderlust", text: "A fridge magnet opens a trip map; photos are encrypted in the browser.", url: gh("stekblog/wanderlust"), image: asset("/img/repos/wanderlust.webp"), fit: "contain" },
  { title: "OpenGym", text: "Gym tracker PWA with an AI coach, which I use every day.", url: gh("stekblog/opengym_my_version"), image: asset("/img/repos/opengym.webp"), fit: "icon" },
  { title: "Anello", text: "macOS menu on any file: archive, send, convert.", url: gh("stekblog/anello"), image: asset("/img/repos/anello-icon.webp"), fit: "icon" },
  { title: "Leggio", text: "Markdown reader for Mac, Windows and Linux: edit in place like Obsidian, ask an AI about the open file.", url: gh("stekblog/leggio"), image: asset("/img/repos/leggio-icon.webp"), fit: "icon" },
  { title: "Windows tools for a business", text: "Order import and delivery planning, next to a legacy .NET and SQL Server system it never touches.", flow: true, tag: "In use since 2026" },
  { title: "Obfuscation vs LLMs", text: "Tigress obfuscation on coreutils and classic algorithms, then LLMs as reverse engineers.", image: asset("/img/repos/obfuscation.svg"), fit: "contain" },
  { title: "Memory bugs in C", text: "Five out-of-bounds writes (CWE-787), vulnerable and fixed, caught with AddressSanitizer.", image: asset("/img/repos/asan.svg"), fit: "contain" },
  { title: "PGP implementation", text: "Email with confidentiality, integrity and authenticity, on the PGP scheme.", url: gh("stek765/PGP-implementation"), image: asset("/img/pgp.webp") },
  { title: "Visual Cryptography", text: "An image split into two random shares that show the original only when overlaid.", url: gh("stek765/visual-cryptography"), image: asset("/img/visual-crypto.webp") },
  { title: "FirmBox Gateway", text: "STM32 sensors to MQTT, with a Flask dashboard for live monitoring.", url: gh("stek765/FirmBox-Gateway"), image: asset("/img/firmbox.webp") },
  { title: "OneBox", text: "macOS menu bar app with six messaging apps in one panel and regex filters on notifications.", url: gh("stek765/OneBox"), image: asset("/img/onebox.webp"), fit: "icon" },
  { title: "File Zen", text: "macOS app that tidies a folder by your rules or by guessing the topic, with a before and after preview.", image: asset("/img/repos/filezen.webp") },
  { title: "Temperature Tracker on Ethereum", text: "Solidity contract for authorized IoT sensor readings.", url: gh("stek765/Temperature-Tracker-on-Ethereum"), image: asset("/img/repos/temperature.svg"), fit: "light" },
  { title: "Shared KB for lectures", text: "Lecture recordings into structured Obsidian notes you can query.", url: gh("stek765/Shared-KB-for-LLM-audio-Recordings"), image: asset("/img/repos/sharedkb.svg"), fit: "contain" },
  { title: "winnow", text: "Reads the Instagram posts you save, checks each repo or model at the source, and keeps only what fits a profile you write.", url: gh("stekblog/winnow"), image: asset("/img/winnow.webp"), fit: "icon" },
  { title: "Wi-Fi Printers", text: "Flask and CUPS on a Raspberry Pi for legacy printers.", url: gh("stek765/Adding-Wi-Fi-to-Printers"), image: asset("/img/repos/printers.webp"), fit: "contain" },
  { title: "Genetic algorithm, visual", text: "A genetic algorithm you can watch, used to optimize a search such as coverage tests.", image: asset("/img/repos/genetic.svg"), fit: "contain" },
];

// "More projects" in home: un mazzo di carte per ogni sezione di Side projects; ogni mazzo porta alla sua sezione
type StackCard = { title: string; image: string; fit?: "contain" };
export const stacks: { kind: string; count: string; to: string; book?: boolean; cards: StackCard[] }[] = [
  { kind: "Code", count: `${smallRepos.length} repos`, to: asset("/more/#code"), cards: [
    { title: "PGP implementation", image: asset("/img/pgp.webp") },
    { title: "File Zen", image: asset("/img/repos/filezen.webp") },
    { title: "Visual Cryptography", image: asset("/img/visual-crypto.webp") },
    { title: "Memory bugs in C", image: asset("/img/repos/asan.svg") },
    { title: "FirmBox Gateway", image: asset("/img/firmbox.webp") },
  ] },
  { kind: "Websites", count: `${sites.filter((w) => w.url).length} sites online`, to: asset("/more/#websites"), cards: [
    { title: "Mixed by Diezus", image: asset("/img/sites/diezus.webp") },
    { title: "Malga Campegno", image: asset("/img/sites/malga.webp") },
    { title: "Volo", image: asset("/img/sites/volo.webp") },
    { title: "NFC menu", image: asset("/img/sites/nfc.webp") },
    { title: "Cinematic scroll", image: asset("/img/sites/cinematic.webp") },
  ] },
  { kind: "Templates", count: `${sites.filter((w) => !w.url).length} site templates`, to: asset("/more/#websites"), cards: [
    { title: "Ossidiana", image: asset("/img/sites/ossidiana.webp") },
    { title: "Osteria Fiora", image: asset("/img/sites/fiora.webp") },
    { title: "Torre Lume", image: asset("/img/sites/torre-lume.webp") },
    { title: "Ottava Uno", image: asset("/img/sites/ottava.webp") },
    { title: "Pala", image: asset("/img/sites/pala.webp") },
  ] },
  { kind: "University", count: `${courses.length} courses, notes public`, to: asset("/more/#study"), cards: [
    { title: "Cryptography and Network Security", image: asset("/img/courses/crypto-flow.webp") },
    { title: "Network Basics", image: asset("/img/courses/ipsec.webp") },
    { title: "Signals and Image Processing", image: asset("/img/courses/signals.webp") },
    { title: "Operating Systems", image: asset("/img/courses/os-rings.svg") },
  ] },
  { kind: "Books", count: `${books.length} books, notes on each`, to: asset("/more/#books"), book: true, cards: [
    { title: "Practical Electronics for Inventors", image: asset("/img/books/electronics.webp") },
    { title: "The C Programming Language", image: asset("/img/books/c.webp") },
    { title: "The C++ Programming Language", image: asset("/img/books/cpp.webp") },
    { title: "The Rust Programming Language", image: asset("/img/books/rust.webp") },
    { title: "Hacking: The Art of Exploitation", image: asset("/img/books/hacking.webp") },
  ] },
];
