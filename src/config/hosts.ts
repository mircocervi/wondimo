import type { Locale } from "@/config/app";
import type { VoiceId } from "@/config/voices";
import type { Subject } from "@/games/types";

// I personaggi delle materie: ogni mondo ha il suo amico, che presenta i giochi, incoraggia e festeggia.
// Sono gli stessi amici della chat (Pip, Zuri, Bo, Luna) più Daisy e Otto: un solo gruppo, coerente ovunque.
// Regole (docs/compliance/safety-policy.md §7): non dicono "ti voglio bene", non chiedono di tornare,
// non mettono fretta; quando si sbaglia la colpa non è mai del bambino.

type Text = Record<Locale, string>;

export type Host = {
  id: VoiceId & string;
  subject: Subject;
  name: string;
  emoji: string;
  color: string;
  /** Colore pieno per pulsanti e bordi del mondo. */
  deep: string;
  /** Nome del mondo. */
  world: Text;
  /** Nome della materia, come a scuola. */
  label: Text;
  /** Saluto quando si entra nel mondo. */
  hello: Text;
  /** Frasi di incoraggiamento quando la risposta è giusta. */
  cheers: Record<Locale, string[]>;
  /** Frasi quando non è ancora giusta: mai "sbagliato". */
  retries: Record<Locale, string[]>;
  /** Frase alla fine della partita. */
  bye: Text;
  /** Lingua in cui parla il personaggio (Daisy parla sempre inglese). */
  speaks?: "en";
};

export const hosts: Record<Subject, Host> = {
  math: {
    id: "bo", subject: "math", name: "Bo", emoji: "🤖", color: "#A9DDF5", deep: "#2E8BC0",
    world: { it: "L'officina di Bo", en: "Bo's workshop" },
    label: { it: "Matematica", en: "Maths" },
    hello: { it: "Bip bip! Sono Bo. Accendiamo i numeri?", en: "Beep beep! I'm Bo. Shall we switch the numbers on?" },
    cheers: { it: ["Bip! Esatto!", "Calcolo perfetto!", "Ingranaggi a posto!", "Bravissimo, bip bip!"], en: ["Beep! Correct!", "Perfect calculation!", "All gears turning!", "Great, beep beep!"] },
    retries: { it: ["Bip… ricontiamo insieme.", "Quasi! Prova ancora.", "I miei circuiti dicono: riprova!"], en: ["Beep… let's count again.", "Almost! Try again.", "My circuits say: try again!"] },
    bye: { it: "Missione compiuta! Bip bip!", en: "Mission complete! Beep beep!" },
  },
  italian: {
    id: "pip", subject: "italian", name: "Pip", emoji: "🦉", color: "#FFD66B", deep: "#C98A00",
    world: { it: "La biblioteca di Pip", en: "Pip's library" },
    label: { it: "Italiano", en: "Reading & words" },
    hello: { it: "Uh-uh! Sono Pip. Apriamo il libro delle parole?", en: "Hoo-hoo! I'm Pip. Shall we open the book of words?" },
    cheers: { it: ["Uh-uh! Giusto!", "Che parola perfetta!", "Sei un vero lettore!", "Bravissimo!"], en: ["Hoo-hoo! Right!", "What a perfect word!", "You're a real reader!", "Well done!"] },
    retries: { it: ["Uhm, rileggiamo piano.", "Quasi! Guarda bene le lettere.", "Riprova, con calma."], en: ["Hmm, let's read it slowly.", "Almost! Look at the letters.", "Try again, no rush."] },
    bye: { it: "Che bella pagina abbiamo scritto!", en: "What a lovely page we wrote!" },
  },
  english: {
    id: "daisy", subject: "english", name: "Daisy", emoji: "🐶", color: "#FFC2A6", deep: "#D9622B",
    world: { it: "Il giardino di Daisy", en: "Daisy's garden" },
    label: { it: "Inglese", en: "English" },
    hello: { it: "Hello! I'm Daisy! Let's play! Woof!", en: "Hello! I'm Daisy! Let's play! Woof!" },
    cheers: { it: ["Yes! Woof!", "Great job!", "Well done!", "Fantastic!", "Super!"], en: ["Yes! Woof!", "Great job!", "Well done!", "Fantastic!", "Super!"] },
    retries: { it: ["Oops! Try again!", "Almost! Listen again.", "Let's try again!"], en: ["Oops! Try again!", "Almost! Listen again.", "Let's try again!"] },
    bye: { it: "Good game! Bye bye! Woof!", en: "Good game! Bye bye! Woof!" },
    speaks: "en",
  },
  science: {
    id: "zuri", subject: "science", name: "Zuri", emoji: "🐲", color: "#A8E6A1", deep: "#2E9E4F",
    world: { it: "Il laboratorio di Zuri", en: "Zuri's lab" },
    label: { it: "Scienze", en: "Science" },
    hello: { it: "Ciao! Sono Zuri. Pronti per un esperimento?", en: "Hi! I'm Zuri. Ready for an experiment?" },
    cheers: { it: ["Esperimento riuscito!", "Scoperta giusta!", "Che scienziato!", "Esatto!"], en: ["Experiment successful!", "Great discovery!", "What a scientist!", "Exactly!"] },
    retries: { it: ["Osserviamo meglio.", "Quasi! Riproviamo l'esperimento.", "Uno scienziato riprova sempre!"], en: ["Let's look closer.", "Almost! Let's retry the experiment.", "A scientist always tries again!"] },
    bye: { it: "Quante scoperte oggi!", en: "So many discoveries today!" },
  },
  world: {
    id: "luna", subject: "world", name: "Luna", emoji: "🐱", color: "#F5B8E6", deep: "#B04A98",
    world: { it: "I viaggi di Luna", en: "Luna's travels" },
    label: { it: "Storia e geografia", en: "History & geography" },
    hello: { it: "Miao! Sono Luna. Dove e quando andiamo oggi?", en: "Meow! I'm Luna. Where and when shall we go today?" },
    cheers: { it: ["Miao! Giusto!", "Ottima esploratrice!", "Tappa conquistata!", "Proprio così!"], en: ["Meow! Right!", "Great exploring!", "Stop reached!", "That's it!"] },
    retries: { it: ["Guardiamo ancora la mappa.", "Quasi! Riprova.", "Un altro passo e ci siamo."], en: ["Let's check the map again.", "Almost! Try again.", "One more step and we're there."] },
    bye: { it: "Che bel viaggio! Miao!", en: "What a great trip! Meow!" },
  },
  art: {
    id: "iris", subject: "art", name: "Iris", emoji: "🦎", color: "#B5EDCB", deep: "#1F9E6A",
    world: { it: "L'atelier di Iris", en: "Iris's studio" },
    label: { it: "Arte e creatività", en: "Art & creativity" },
    hello: { it: "Ciao! Sono Iris e cambio colore quando sono felice. Creiamo qualcosa?", en: "Hi! I'm Iris and I change colour when I'm happy. Shall we make something?" },
    cheers: { it: ["Che meraviglia!", "Quanta fantasia!", "Bellissimo!", "Mi piace tantissimo!"], en: ["How wonderful!", "So much imagination!", "Beautiful!", "I love it!"] },
    retries: { it: ["Proviamo un altro colore.", "Quasi! Guarda bene.", "Un artista riprova sempre."], en: ["Let's try another colour.", "Almost! Look closely.", "An artist always tries again."] },
    bye: { it: "Sei un vero artista!", en: "You're a real artist!" },
  },
  logic: {
    id: "otto", subject: "logic", name: "Otto", emoji: "🐙", color: "#C9B8FF", deep: "#6A4FD6",
    world: { it: "Gli enigmi di Otto", en: "Otto's puzzles" },
    label: { it: "Logica e memoria", en: "Logic & memory" },
    hello: { it: "Blub! Sono Otto. Ho otto braccia e mille enigmi!", en: "Blub! I'm Otto. Eight arms and a thousand puzzles!" },
    cheers: { it: ["Blub! Risolto!", "Che testa!", "Enigma sciolto!", "Giusto!"], en: ["Blub! Solved!", "Smart thinking!", "Puzzle cracked!", "Right!"] },
    retries: { it: ["Pensiamoci ancora un po'.", "Quasi! Guarda bene.", "Riprova, senza fretta."], en: ["Let's think a bit more.", "Almost! Look closely.", "Try again, no rush."] },
    bye: { it: "Otto braccia in alto per te!", en: "Eight arms up for you!" },
  },
};

export const hostList = Object.values(hosts);
