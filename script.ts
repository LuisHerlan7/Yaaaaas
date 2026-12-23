type Track = {
  title: string;
  artist: string;
  src: string;
};

const tracks: Track[] = [
  
  {
    title: "Reina Pepiada",
    artist: "Álvaro Díaz",
    src: new URL("./music/Álvaro Díaz - Reina Pepiada (Official Video)(MP3_160K).mp3", import.meta.url).href,
  },
  {
    title: "Yoko",
    artist: "Álvaro Díaz",
    src: new URL("./music/Alvaro Diaz - Yoko (Official Video)(MP3_160K).mp3", import.meta.url).href,
  },
  {
    title: "Nadie Más",
    artist: "NSQK",
    src: new URL("./music/nsqk - NADIE MÁS_ (Visualizer)(MP3_160K).mp3", import.meta.url).href,
  },
   {
    title: "309",
    artist: "Álvaro Díaz",
    src: new URL("./music/309(MP3_160K).mp3", import.meta.url).href,
  }
];

function getElement<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) {
    throw new Error(`No se encontró el elemento requerido: ${selector}`);
  }
  return element;
}

const audio = getElement<HTMLAudioElement>("#audio");
const previousButton = getElement<HTMLButtonElement>("#previous");
const nextButton = getElement<HTMLButtonElement>("#next");
const playButton = getElement<HTMLButtonElement>("#play");
const playIcon = getElement<HTMLSpanElement>("#play-icon");
const playerToggle = getElement<HTMLButtonElement>("#player-toggle");
const playerToggleIcon = getElement<HTMLSpanElement>("#player-toggle span");
const seek = getElement<HTMLInputElement>("#seek");
const volume = getElement<HTMLInputElement>("#volume");
const elapsed = getElement<HTMLSpanElement>("#elapsed");
const duration = getElement<HTMLSpanElement>("#duration");
const playerTitle = getElement<HTMLSpanElement>("#player-title");
const playerArtist = getElement<HTMLSpanElement>("#player-artist");
const playerTrackNumber = getElement<HTMLSpanElement>("#player-track-number");
const playerArt = getElement<HTMLDivElement>("#player-art");
const status = getElement<HTMLParagraphElement>("#player-status");
const trackList = getElement<HTMLOListElement>("#track-list");
const openLetterButton = getElement<HTMLButtonElement>("#open-letter");
const siteContent = getElement<HTMLDivElement>("#site-content");
const flowerBurst = getElement<HTMLDivElement>("#flower-burst");
let currentTrack = 0;

function createFlowerBurst(): void {
  flowerBurst.replaceChildren();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const flowerCount = reducedMotion ? 12 : 64;

  for (let index = 0; index < flowerCount; index += 1) {
    const flower = document.createElement("span");
    flower.className = index % 4 === 0 ? "burst-flower burst-rose" : "burst-flower";
    flower.textContent = index % 4 === 0 ? "🌹" : index % 3 === 0 ? "✿" : "❀";
    flower.style.setProperty("--x", `${Math.random() * 100}%`);
    flower.style.setProperty("--drift", `${-140 + Math.random() * 280}px`);
    flower.style.setProperty("--spin", `${-180 + Math.random() * 360}deg`);
    flower.style.setProperty("--size", `${12 + Math.random() * 30}px`);
    flower.style.setProperty("--delay", `${Math.random() * 750}ms`);
    flower.style.setProperty("--duration", `${1600 + Math.random() * 950}ms`);
    flowerBurst.append(flower);
  }

  flowerBurst.classList.add("is-active");
}

function setStatus(message: string, isError = false): void {
  status.textContent = message;
  status.classList.toggle("is-error", isError);
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function renderArtwork(element: HTMLDivElement): void {
  if (element === playerArt) return;

  element.replaceChildren();
  const fallback = document.createElement("span");
  fallback.textContent = "♫";
  fallback.setAttribute("aria-hidden", "true");
  element.append(fallback);
}

function updateActiveTrack(): void {
  trackList.querySelectorAll<HTMLLIElement>(".track-item").forEach((item, index) => {
    const active = index === currentTrack;
    const button = item.querySelector<HTMLButtonElement>(".track-select");
    if (!button) {
      throw new Error("Falta el botón de selección de una canción.");
    }

    item.classList.toggle("is-active", active);
    if (active) {
      item.setAttribute("aria-current", "true");
    } else {
      item.removeAttribute("aria-current");
    }

    const isPlaying = active && !audio.paused;
    button.textContent = isPlaying ? "Ⅱ" : "▶";
    button.setAttribute(
      "aria-label",
      `${isPlaying ? "Pausar" : "Reproducir"} ${tracks[index].title}`,
    );
  });
}

function updatePlaybackButton(isPlaying: boolean): void {
  playButton.setAttribute("aria-label", isPlaying ? "Pausar" : "Reproducir");
  playIcon.textContent = isPlaying ? "Ⅱ" : "▶";
  updateActiveTrack();
}

function playTrack(): void {
  audio.play().catch((error: unknown) => {
    if (error instanceof DOMException && error.name === "NotAllowedError") {
      setStatus("Toca reproducir para permitir la música", true);
    } else {
      setStatus(`No se pudo reproducir ${tracks[currentTrack].title}.`, true);
    }
    updatePlaybackButton(false);
  });
}

function selectTrack(index: number, shouldPlay = false): void {
  currentTrack = (index + tracks.length) % tracks.length;
  const track = tracks[currentTrack];
  audio.pause();
  audio.src = track.src;
  audio.load();
  playerTitle.textContent = track.title;
  playerArtist.textContent = track.artist;
  playerTrackNumber.textContent = `${String(currentTrack + 1).padStart(2, "0")} / ${String(tracks.length).padStart(2, "0")}`;
  renderArtwork(playerArt);
  seek.value = "0";
  elapsed.textContent = "0:00";
  duration.textContent = "0:00";
  setStatus("Toca reproducir para escuchar");
  updateActiveTrack();

  if (shouldPlay) playTrack();
}

function renderTracks(): void {
  trackList.replaceChildren();

  tracks.forEach((track, index) => {
    const item = document.createElement("li");
    item.className = "track-item";

    const number = document.createElement("span");
    number.className = "track-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const artwork = document.createElement("div");
    artwork.className = "artwork track-art";
    artwork.setAttribute("aria-hidden", "true");
    renderArtwork(artwork);

    const meta = document.createElement("span");
    meta.className = "track-meta";

    const trackTitle = document.createElement("span");
    trackTitle.className = "track-title";
    trackTitle.textContent = track.title;

    const trackArtist = document.createElement("span");
    trackArtist.className = "track-artist";
    trackArtist.textContent = track.artist;

    const selectButton = document.createElement("button");
    selectButton.className = "track-select";
    selectButton.type = "button";
    selectButton.textContent = "▶";
    selectButton.setAttribute("aria-label", `Reproducir ${track.title}`);
    selectButton.addEventListener("click", () => {
      if (index === currentTrack && !audio.paused) {
        audio.pause();
        setStatus("En pausa");
      } else {
        selectTrack(index, true);
      }
    });

    meta.append(trackTitle, trackArtist);
    item.append(number, artwork, meta, selectButton);
    trackList.append(item);
  });

  updateActiveTrack();
}

function initMemoryReveal(): void {
  const cards = document.querySelectorAll<HTMLElement>(".memory-card");
  if (!("IntersectionObserver" in window)) {
    cards.forEach((card) => card.classList.add("is-visible"));
    return;
  }

  document.body.classList.add("has-memory-reveal");
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -5% 0px" },
  );

  cards.forEach((card, index) => {
    card.style.transitionDelay = `${Math.min(index, 4) * 55}ms`;
    observer.observe(card);
  });
}

previousButton.addEventListener("click", () => {
  selectTrack(currentTrack - 1, true);
});

nextButton.addEventListener("click", () => {
  selectTrack(currentTrack + 1, true);
});

playButton.addEventListener("click", () => {
  if (audio.paused) {
    playTrack();
  } else {
    audio.pause();
    setStatus("En pausa");
  }
});

playerToggle.addEventListener("click", () => {
  const isExpanded = playerToggle.getAttribute("aria-expanded") === "true";
  playerToggle.setAttribute("aria-expanded", String(!isExpanded));
  playerToggle.setAttribute(
    "aria-label",
    isExpanded ? "Expandir reproductor" : "Minimizar reproductor",
  );
  playerToggleIcon.textContent = isExpanded ? "+" : "−";
  document.body.classList.toggle("player-collapsed", isExpanded);
});

audio.addEventListener("play", () => {
  updatePlaybackButton(true);
  setStatus("Reproduciendo");
});
audio.addEventListener("pause", () => updatePlaybackButton(false));
audio.addEventListener("timeupdate", () => {
  elapsed.textContent = formatTime(audio.currentTime);
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    seek.value = String((audio.currentTime / audio.duration) * 100);
  }
});
audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
});
audio.addEventListener("ended", () => {
  if (currentTrack < tracks.length - 1) {
    selectTrack(currentTrack + 1, true);
  } else {
    updatePlaybackButton(false);
    setStatus("Terminó la lista de canciones");
  }
});
audio.addEventListener("error", () => {
  setStatus(`No se pudo cargar ${tracks[currentTrack].title}.`, true);
});
seek.addEventListener("input", () => {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime = (Number(seek.value) / 100) * audio.duration;
  }
});
volume.addEventListener("input", () => {
  audio.volume = Number(volume.value);
});

audio.volume = Number(volume.value);
renderTracks();
selectTrack(0);
initMemoryReveal();

openLetterButton.addEventListener("click", () => {
  document.body.classList.remove("letter-closed");
  document.body.classList.add("letter-open");
  openLetterButton.setAttribute("aria-expanded", "true");
  openLetterButton.disabled = true;
  createFlowerBurst();

  const revealDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 500 : 3400;
  window.setTimeout(() => {
    flowerBurst.classList.remove("is-active");
    flowerBurst.replaceChildren();
    siteContent.removeAttribute("inert");
    siteContent.setAttribute("aria-hidden", "false");
  }, revealDelay);
});
