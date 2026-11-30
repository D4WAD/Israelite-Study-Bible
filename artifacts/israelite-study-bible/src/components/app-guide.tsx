import { useState } from "react";
import { Link } from "wouter";
import {
  BookOpen, Bot, Search, BookText, Library, BookMarked, Crown, Scroll,
  Globe, CalendarDays, Scale, Languages, PenLine, Users, Bell, Bookmark,
  Sparkles, ScanLine, Radio, Menu, Moon, Sun, Type, ChevronDown,
  Highlighter, StickyNote, Volume2, MessageSquare, Heart, Camera,
  Barcode, ArrowRight, Hand, ChevronUp, Eye, EyeOff, Settings2,
  LogIn, UserCircle, Shield, Smartphone, Share, Plus, MoreVertical, Download,
  Star, BellRing
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import type { LucideIcon } from "lucide-react";
import type { Language } from "@/lib/i18n";

const guideText = {
  en: {
    guideTitle: "App Guide",
    guideSubtitle: "Learn how to use every feature of the Israelite Study Bible. Tap a section below to explore.",
    sections: {
      install: "Install on Your Phone",
      start: "Getting Started",
      reader: "Bible Reader",
      study: "Study Tools",
      history: "History & Law",
      language: "Language Tools",
      lifestyle: "Lifestyle Tools",
      daily: "Daily Features & Alerts",
      community: "Community & Social",
      customize: "Customizing Your Layout",
    },
    gettingStarted: {
      intro: "Welcome to the Israelite Study Bible! Here is how to get around the app and start studying.",
      signingIn: "Signing In",
      signInSteps: [
        "Tap the user icon in the top-right corner of the header",
        "Sign in with your Google, GitHub, Apple, or email account",
        "Once signed in, your highlights, notes, bookmarks, and preferences are saved to your account",
      ],
      navigation: "Navigation",
      sidebarLabel: "Sidebar (swipe or tap menu icon)",
      bottomNavLabel: "Bottom nav (tap to expand)",
      pageContent: "Page content",
      scrollMore: "scroll for more...",
      navSteps: [
        "On desktop, use the sidebar on the left to navigate between sections",
        "On mobile, tap the menu icon (top-left) to open the sidebar, or use the bottom navigation bar",
        "The bottom nav shows as a thin strip by default \u2014 tap it to expand and see all quick-access panels, then it auto-collapses after 2 seconds",
      ],
      headerControls: "Header Controls",
      headerLabel: "Header toolbar",
      headerSteps: [
        "Version Toggle \u2014 switch between ISB, KJV, NLT, NIV, ESV, and GNT Bible versions",
        "Text Size \u2014 make text larger or smaller for comfortable reading",
        "Dark Mode \u2014 toggle between light and dark themes",
        "Notifications \u2014 check messages, shared notes, and admin alerts",
        "Profile \u2014 sign in, edit your name, change your profile picture",
      ],
    },
    bibleReader: {
      intro: "The Bible Reader is the heart of the app. Read all 82 books in 6 different versions with powerful study tools built right in.",
      readingLabel: "Reading a chapter",
      verseToolsLabel: "Verse tools (tap verse number)",
      addNote: "Add Note",
      removeHighlight: "Remove Highlight",
      steps: [
        "Select a book from the dropdown, then choose a chapter number to start reading",
        "Tap any verse number to highlight it with 6 color options or add a personal study note",
        "Your notes are attached to specific verses \u2014 tap the note icon to view, edit, or delete them",
        "Tap the speaker icon to hear the chapter read aloud with a deep voice (AI audiobook)",
        "Tap the bookmark icon to save your current chapter for quick access later",
        "Use the left/right arrows or swipe to navigate between chapters \u2014 playback continues automatically across chapters",
      ],
      versionsTitle: "6 Bible Versions Available",
      versionsDesc: "ISB Edition (with sacred names) \u2022 KJV (with Apocrypha) \u2022 NLT \u2022 NIV \u2022 ESV \u2022 Good News Translation. Switch versions using the version toggle in the header.",
    },
    studyTools: {
      intro: "Powerful reference tools to deepen your Bible study.",
      bibleAI: "Bible AI",
      bibleAIDesc: "Ask questions about scripture, doctrine, prophecy, or history. Get answers with verse references. Your conversations are saved in the History tab so you can revisit past studies.",
      search: "Search",
      searchDesc: "Search across all verses, Strong's numbers (e.g. H7225), and dictionary entries. Results are organized in tabs so you can find exactly what you need.",
      strongs: "Strong's Concordance",
      strongsDesc: "Look up any Hebrew or Greek word by its Strong's number. See the original word, transliteration, pronunciation, and definition. Find every verse where that word appears.",
      dictionary: "Zondervan Bible Dictionary",
      dictionaryDesc: "Search thousands of entries covering people, places, events, and concepts mentioned in scripture.",
      crudens: "Cruden's Concordance",
      crudensDesc: "A classic word concordance. Look up any English word to find every verse where it appears.",
    },
    historyFeatures: {
      intro: "Explore Biblical history, geography, and the law.",
      kings: "Kings & Rulers",
      kingsDesc: "Explore the historical timeline of the kings of Israel and Judah. See their reigns, key events, and scriptural references.",
      prophets: "Prophets of Scripture",
      prophetsDesc: "Study the prophets \u2014 their messages, the time periods they served, and the prophecies they delivered.",
      maps: "Biblical Maps",
      mapsDesc: "Visual geographical references for understanding where key Biblical events took place.",
      feasts: "Feast Days",
      feastsDesc: "Learn about the Biblical feast days and holy days commanded in scripture. View them on an interactive calendar with configurable moon reckoning and sabbath type. Add your own observed dates to override calculated feast dates.",
      laws: "Laws of Moses",
      lawsDesc: "Browse all 613 commandments organized by category. Each law includes the scripture reference so you can read it in context.",
      yahawashi: "Yahawashi (Jesus Christ)",
      yahawashiDesc: "Study the life of the Messiah \u2014 His genealogy (42 generations), fulfilled prophecies, parables, teachings, and miracles. Each entry links to the relevant scripture.",
    },
    languageTools: {
      intro: "Tools for learning the ancient Hebrew language and translating names.",
      lashawan: "Learn Lashawan Qadash",
      lashawanDesc: "Study the Holy Tongue (Paleo Hebrew). Explore all 22 letters with their pictographic meanings, numerical values, and sounds. Learn vocabulary and study the 12 Tribes and Table of Nations.",
      hebrewAlphabetLabel: "The Hebrew alphabet",
      moreLetter: "+ 18 more letters...",
      nameTranslator: "Name Translator",
      nameTranslatorDesc: "Enter any English name to see how it translates into Lashawan Qadash (the Holy Tongue). Great for understanding the Hebrew roots of Biblical names.",
    },
    lifestyleTools: {
      intro: "Practical tools for living according to the scriptures.",
      cleanCheck: "Clean or Unclean Checker",
      cleanCheckDesc: "Check if a food or item is clean or unclean according to Leviticus 11 and Deuteronomy 14. Use your phone camera, scan a barcode, paste a product link, or type a name.",
      waysLabel: "4 ways to check",
      cleanQuestion: "Clean or Unclean?",
      takePhoto: "Take a Photo",
      takePhotoDesc: "AI analyzes the image",
      scanBarcode: "Scan Barcode",
      scanBarcodeDesc: "Looks up ingredients",
      pasteLink: "Paste a Link",
      pasteLinkDesc: "Checks product page",
      typeName: "Type a Name",
      typeNameDesc: "Search any food",
      music: "Truth Muzic Radio",
      musicDesc: "Listen to Israelite praise and worship music while you study. See what is playing now, upcoming tracks with album art, and control volume. Streams live from TruthMuzic.com.",
    },
    communitySection: {
      intro: "Connect with other believers and share what you are learning.",
      community: "Community",
      communityDesc: "Share study notes, scripture reflections, and thoughts. Like and comment on other people's posts. Share specific verses directly from the Bible Reader.",
      feedLabel: "Community feed",
      communitySteps: [
        "Tap the heart icon to like a post",
        "Tap the comment icon to view and add comments on any post",
        "Share your own study notes, thoughts, and scripture reflections by creating a new post",
      ],
      bookmarks: "Bookmarks",
      bookmarksDesc: "Save any chapter while reading by tapping the bookmark icon. Access all your saved locations from the Bookmarks page to quickly jump back to where you left off.",
      notifications: "Notifications",
      notificationsDesc: "Get notified when someone shares a note with you, sends you a message, or when a new user joins. Admin messages also appear here.",
    },
    dailyFeatures: {
      intro: "Daily inspiration and alerts to keep you connected with scripture.",
      votdTitle: "Verse of the Day",
      votdDesc: "Each day when you open the app, a curated scripture verse appears in a popup dialog. The verse changes daily and is the same for all users.",
      votdSteps: [
        "A verse of the day popup appears once per day when you open the app",
        "On feast days, an additional feast-specific verse is shown alongside the daily verse, highlighted in gold",
        "Tap \"Read Chapter\" to jump directly to the chapter where the verse is found",
        "Tap \"Continue\" to dismiss the popup \u2014 it will not appear again until the next day",
      ],
      pushTitle: "Push Notifications",
      pushDesc: "Get real-time alerts on your phone even when the app is closed. Enable push notifications from the Notifications page.",
      pushSteps: [
        "Go to Notifications and tap \"Enable phone notifications\" to subscribe to push alerts",
        "You will receive a daily Verse of the Day push notification each morning",
        "Push alerts are also sent for messages, shared notes, admin announcements, and feast reminders",
        "You can disable push notifications at any time from the Notifications page",
      ],
      feastOverrideTitle: "Custom Feast Date Overrides",
      feastOverrideDesc: "If you observe a Biblical feast on a different date than the calculated one, you can override it.",
      feastOverrideSteps: [
        "Go to Feast Days and tap the \"+\" button to add a custom feast",
        "If your custom feast name matches an existing feast (like \"Passover\" or \"Tabernacles\"), the calendar will use your date instead of the calculated one",
        "The feast appears at your chosen date on the calendar and in the upcoming feasts banner",
        "Manage your date overrides in the calendar settings panel (gear icon) under \"Your Observed Dates\"",
      ],
    },
    customizing: {
      intro: "Make the app your own by customizing what you see and how it is organized.",
      reorderLabel: "Reorder and hide panels",
      steps: [
        "Use the up/down arrows to reorder panels in the sidebar and bottom nav",
        "Tap the eye icon to show or hide any panel (hidden panels will not appear in navigation)",
        "The Read Bible panel is always locked at the top and cannot be hidden",
        "Your layout preferences are saved automatically and persist across sessions",
        "Use the \"Reset to Default\" button to restore the original layout at any time",
      ],
    },
    installApp: {
      intro: "You can add the Israelite Study Bible to your phone's home screen so it works just like a regular app — no app store needed. It will open full screen with its own icon.",
      iphoneTitle: "iPhone / iPad (Safari)",
      step1ShareLabel: "Step 1: Tap the Share button",
      step2HomeLabel: "Step 2: Tap 'Add to Home Screen'",
      step3AddLabel: "Step 3: Tap 'Add'",
      addBookmark: "Add Bookmark",
      addToReadingList: "Add to Reading List",
      addToHomeScreen: "Add to Home Screen",
      cancel: "Cancel",
      add: "Add",
      iphoneSteps: [
        "Open the Israelite Study Bible website in Safari (this is important \u2014 it must be Safari, not Chrome or another browser)",
        "Tap the Share button at the bottom of the screen (the square with an arrow pointing up)",
        "Scroll down in the share menu and tap \"Add to Home Screen\"",
        "Tap \"Add\" in the top-right corner. You can rename the app if you want before adding it",
        "The app icon will now appear on your home screen. Tap it to open the app full screen, just like any other app",
      ],
      androidTitle: "Android (Chrome)",
      step1MenuLabel: "Step 1: Tap the 3-dot menu",
      step2HomeAndroid: "Step 2: Tap 'Add to Home screen'",
      step3AddAndroid: "Step 3: Tap 'Add'",
      findInPage: "Find in page",
      shareLabel: "Share",
      addToHomeScreenAndroid: "Add to Home screen",
      installApp: "Install app",
      androidSteps: [
        "Open the Israelite Study Bible website in Chrome",
        "Tap the three-dot menu icon in the top-right corner of Chrome",
        "Tap \"Add to Home screen\" (or \"Install app\" if that option appears)",
        "Tap \"Add\" to confirm. You can change the name before adding if you like",
        "The app icon will appear on your home screen. Tap it to open the app in full screen mode",
      ],
      whyTitle: "Why Add to Home Screen?",
      whyReasons: [
        "Opens in full screen without browser bars, just like a real app",
        "Quick access from your home screen with its own icon",
        "No app store download needed \u2014 it is always up to date",
        "Your bookmarks, highlights, notes, and preferences are all saved",
      ],
      otherBrowsers: "Other Browsers",
      otherBrowsersDesc: "On Samsung Internet, tap the menu icon and select \"Add page to\" then \"Home screen.\" On Firefox for Android, tap the three-dot menu and select \"Install.\" On most other mobile browsers, look for an \"Add to Home Screen\" or \"Install\" option in the browser menu.",
    },
    sidebarItems: {
      readBible: "Read Bible",
      bibleAI: "Bible AI",
      search: "Search",
      strongs: "Strong's",
      dictionary: "Dictionary",
    },
    bottomNavItems: {
      read: "Read",
      ai: "AI",
      search: "Search",
      strongs: "Strong's",
      community: "Community",
    },
  },
  es: {
    guideTitle: "Guía de la App",
    guideSubtitle: "Aprende a usar cada función de la Biblia de Estudio Israelita. Toca una sección para explorar.",
    sections: {
      install: "Instalar en tu Teléfono",
      start: "Primeros Pasos",
      reader: "Lector de la Biblia",
      study: "Herramientas de Estudio",
      history: "Historia y Ley",
      language: "Herramientas de Idioma",
      lifestyle: "Herramientas de Estilo de Vida",
      daily: "Funciones Diarias y Alertas",
      community: "Comunidad y Social",
      customize: "Personalizar tu Diseño",
    },
    gettingStarted: {
      intro: "¡Bienvenido a la Biblia de Estudio Israelita! Así es como puedes navegar la app y comenzar a estudiar.",
      signingIn: "Iniciar Sesión",
      signInSteps: [
        "Toca el ícono de usuario en la esquina superior derecha del encabezado",
        "Inicia sesión con tu cuenta de Google, GitHub, Apple o correo electrónico",
        "Una vez que inicies sesión, tus resaltados, notas, marcadores y preferencias se guardan en tu cuenta",
      ],
      navigation: "Navegación",
      sidebarLabel: "Barra lateral (desliza o toca el ícono de menú)",
      bottomNavLabel: "Navegación inferior (toca para expandir)",
      pageContent: "Contenido de la página",
      scrollMore: "desliza para más...",
      navSteps: [
        "En escritorio, usa la barra lateral a la izquierda para navegar entre secciones",
        "En móvil, toca el ícono de menú (arriba a la izquierda) para abrir la barra lateral, o usa la barra de navegación inferior",
        "La barra inferior se muestra como una franja delgada por defecto \u2014 tócala para expandir y ver todos los paneles de acceso rápido, luego se colapsa automáticamente después de 2 segundos",
      ],
      headerControls: "Controles del Encabezado",
      headerLabel: "Barra de herramientas del encabezado",
      headerSteps: [
        "Selector de Versión \u2014 cambia entre las versiones ISB, KJV, NLT, NIV, ESV y GNT de la Biblia",
        "Tamaño de Texto \u2014 haz el texto más grande o más pequeño para una lectura cómoda",
        "Modo Oscuro \u2014 alterna entre temas claro y oscuro",
        "Notificaciones \u2014 revisa mensajes, notas compartidas y alertas de administrador",
        "Perfil \u2014 inicia sesión, edita tu nombre, cambia tu foto de perfil",
      ],
    },
    bibleReader: {
      intro: "El Lector de la Biblia es el corazón de la app. Lee los 82 libros en 6 versiones diferentes con poderosas herramientas de estudio integradas.",
      readingLabel: "Leyendo un capítulo",
      verseToolsLabel: "Herramientas de versículo (toca el número del versículo)",
      addNote: "Agregar Nota",
      removeHighlight: "Quitar Resaltado",
      steps: [
        "Selecciona un libro del menú desplegable, luego elige un número de capítulo para comenzar a leer",
        "Toca cualquier número de versículo para resaltarlo con 6 opciones de color o agregar una nota de estudio personal",
        "Tus notas están adjuntas a versículos específicos \u2014 toca el ícono de nota para ver, editar o eliminarlas",
        "Toca el ícono de altavoz para escuchar el capítulo leído en voz alta con una voz profunda (audiolibro IA)",
        "Toca el ícono de marcador para guardar tu capítulo actual para acceso rápido después",
        "Usa las flechas izquierda/derecha o desliza para navegar entre capítulos \u2014 la reproducción continúa automáticamente entre capítulos",
      ],
      versionsTitle: "6 Versiones de la Biblia Disponibles",
      versionsDesc: "Edición ISB (con nombres sagrados) \u2022 KJV (con Apócrifos) \u2022 NLT \u2022 NIV \u2022 ESV \u2022 Traducción Buenas Nuevas. Cambia de versión usando el selector de versión en el encabezado.",
    },
    studyTools: {
      intro: "Herramientas de referencia poderosas para profundizar tu estudio bíblico.",
      bibleAI: "Biblia IA",
      bibleAIDesc: "Haz preguntas sobre las escrituras, doctrina, profecía o historia. Obtén respuestas con referencias de versículos. Tus conversaciones se guardan en la pestaña Historial para que puedas revisitar estudios anteriores.",
      search: "Buscar",
      searchDesc: "Busca en todos los versículos, números de Strong (ej. H7225) y entradas del diccionario. Los resultados están organizados en pestañas para que encuentres exactamente lo que necesitas.",
      strongs: "Concordancia de Strong",
      strongsDesc: "Busca cualquier palabra hebrea o griega por su número de Strong. Ve la palabra original, transliteración, pronunciación y definición. Encuentra cada versículo donde aparece esa palabra.",
      dictionary: "Diccionario Bíblico Zondervan",
      dictionaryDesc: "Busca miles de entradas que cubren personas, lugares, eventos y conceptos mencionados en las escrituras.",
      crudens: "Concordancia de Cruden",
      crudensDesc: "Una concordancia clásica de palabras. Busca cualquier palabra en inglés para encontrar cada versículo donde aparece.",
    },
    historyFeatures: {
      intro: "Explora la historia bíblica, la geografía y la ley.",
      kings: "Reyes y Gobernantes",
      kingsDesc: "Explora la línea de tiempo histórica de los reyes de Israel y Judá. Ve sus reinados, eventos clave y referencias bíblicas.",
      prophets: "Profetas de las Escrituras",
      prophetsDesc: "Estudia los profetas \u2014 sus mensajes, los períodos de tiempo en que sirvieron y las profecías que entregaron.",
      maps: "Mapas Bíblicos",
      mapsDesc: "Referencias geográficas visuales para entender dónde ocurrieron los eventos bíblicos clave.",
      feasts: "Días de Fiesta",
      feastsDesc: "Aprende sobre los días de fiesta bíblicos y los días santos ordenados en las escrituras. Vélos en un calendario interactivo con cálculo de luna y tipo de sábado configurables. Agrega tus propias fechas observadas para anular las fechas calculadas de las fiestas.",
      laws: "Leyes de Moisés",
      lawsDesc: "Explora los 613 mandamientos organizados por categoría. Cada ley incluye la referencia bíblica para que puedas leerla en contexto.",
      yahawashi: "Yahawashi (Jesucristo)",
      yahawashiDesc: "Estudia la vida del Mesías \u2014 Su genealogía (42 generaciones), profecías cumplidas, parábolas, enseñanzas y milagros. Cada entrada enlaza a la escritura relevante.",
    },
    languageTools: {
      intro: "Herramientas para aprender el idioma hebreo antiguo y traducir nombres.",
      lashawan: "Aprender Lashawan Qadash",
      lashawanDesc: "Estudia la Lengua Sagrada (Paleo Hebreo). Explora las 22 letras con sus significados pictográficos, valores numéricos y sonidos. Aprende vocabulario y estudia las 12 Tribus y la Tabla de Naciones.",
      hebrewAlphabetLabel: "El alfabeto hebreo",
      moreLetter: "+ 18 letras más...",
      nameTranslator: "Traductor de Nombres",
      nameTranslatorDesc: "Ingresa cualquier nombre en inglés para ver cómo se traduce a Lashawan Qadash (la Lengua Sagrada). Ideal para entender las raíces hebreas de los nombres bíblicos.",
    },
    lifestyleTools: {
      intro: "Herramientas prácticas para vivir de acuerdo con las escrituras.",
      cleanCheck: "Verificador de Limpio o Inmundo",
      cleanCheckDesc: "Verifica si un alimento o artículo es limpio o inmundo según Levítico 11 y Deuteronomio 14. Usa la cámara de tu teléfono, escanea un código de barras, pega un enlace de producto o escribe un nombre.",
      waysLabel: "4 formas de verificar",
      cleanQuestion: "¿Limpio o Inmundo?",
      takePhoto: "Tomar una Foto",
      takePhotoDesc: "La IA analiza la imagen",
      scanBarcode: "Escanear Código",
      scanBarcodeDesc: "Busca los ingredientes",
      pasteLink: "Pegar un Enlace",
      pasteLinkDesc: "Verifica la página del producto",
      typeName: "Escribir un Nombre",
      typeNameDesc: "Buscar cualquier alimento",
      music: "Radio Truth Muzic",
      musicDesc: "Escucha música de alabanza y adoración israelita mientras estudias. Ve lo que se está reproduciendo ahora, próximas pistas con arte de álbum y controla el volumen. Transmite en vivo desde TruthMuzic.com.",
    },
    communitySection: {
      intro: "Conéctate con otros creyentes y comparte lo que estás aprendiendo.",
      community: "Comunidad",
      communityDesc: "Comparte notas de estudio, reflexiones bíblicas y pensamientos. Da me gusta y comenta en las publicaciones de otros. Comparte versículos específicos directamente desde el Lector de la Biblia.",
      feedLabel: "Feed de la comunidad",
      communitySteps: [
        "Toca el ícono de corazón para dar me gusta a una publicación",
        "Toca el ícono de comentario para ver y agregar comentarios en cualquier publicación",
        "Comparte tus propias notas de estudio, pensamientos y reflexiones bíblicas creando una nueva publicación",
      ],
      bookmarks: "Marcadores",
      bookmarksDesc: "Guarda cualquier capítulo mientras lees tocando el ícono de marcador. Accede a todas tus ubicaciones guardadas desde la página de Marcadores para regresar rápidamente donde lo dejaste.",
      notifications: "Notificaciones",
      notificationsDesc: "Recibe notificaciones cuando alguien comparte una nota contigo, te envía un mensaje o cuando un nuevo usuario se une. Los mensajes de administrador también aparecen aquí.",
    },
    dailyFeatures: {
      intro: "Inspiración diaria y alertas para mantenerte conectado con las escrituras.",
      votdTitle: "Versículo del Día",
      votdDesc: "Cada día cuando abres la app, un versículo bíblico seleccionado aparece en un cuadro de diálogo emergente. El versículo cambia diariamente y es el mismo para todos los usuarios.",
      votdSteps: [
        "Un versículo del día aparece una vez al día cuando abres la app",
        "En días de fiesta, un versículo adicional específico de la fiesta se muestra junto al versículo diario, resaltado en dorado",
        "Toca \"Leer Capítulo\" para ir directamente al capítulo donde se encuentra el versículo",
        "Toca \"Continuar\" para cerrar el cuadro \u2014 no aparecerá de nuevo hasta el día siguiente",
      ],
      pushTitle: "Notificaciones Push",
      pushDesc: "Recibe alertas en tiempo real en tu teléfono incluso cuando la app está cerrada. Activa las notificaciones push desde la página de Notificaciones.",
      pushSteps: [
        "Ve a Notificaciones y toca \"Activar notificaciones del teléfono\" para suscribirte a las alertas push",
        "Recibirás una notificación push diaria del Versículo del Día cada mañana",
        "Las alertas push también se envían para mensajes, notas compartidas, anuncios de administrador y recordatorios de fiestas",
        "Puedes desactivar las notificaciones push en cualquier momento desde la página de Notificaciones",
      ],
      feastOverrideTitle: "Anulaciones de Fechas de Fiestas Personalizadas",
      feastOverrideDesc: "Si observas una fiesta bíblica en una fecha diferente a la calculada, puedes anularla.",
      feastOverrideSteps: [
        "Ve a Días de Fiesta y toca el botón \"+\" para agregar una fiesta personalizada",
        "Si el nombre de tu fiesta personalizada coincide con una fiesta existente (como \"Pascua\" o \"Tabernáculos\"), el calendario usará tu fecha en lugar de la calculada",
        "La fiesta aparece en tu fecha elegida en el calendario y en el banner de próximas fiestas",
        "Administra tus anulaciones de fechas en el panel de configuración del calendario (ícono de engranaje) bajo \"Tus Fechas Observadas\"",
      ],
    },
    customizing: {
      intro: "Haz la app tuya personalizando lo que ves y cómo está organizado.",
      reorderLabel: "Reordenar y ocultar paneles",
      steps: [
        "Usa las flechas arriba/abajo para reordenar paneles en la barra lateral y la navegación inferior",
        "Toca el ícono de ojo para mostrar u ocultar cualquier panel (los paneles ocultos no aparecerán en la navegación)",
        "El panel Leer la Biblia siempre está bloqueado en la parte superior y no se puede ocultar",
        "Tus preferencias de diseño se guardan automáticamente y persisten entre sesiones",
        "Usa el botón \"Restablecer Predeterminado\" para restaurar el diseño original en cualquier momento",
      ],
    },
    installApp: {
      intro: "Puedes agregar la Biblia de Estudio Israelita a la pantalla de inicio de tu teléfono para que funcione como una app normal \u2014 no necesitas tienda de apps. Se abrirá a pantalla completa con su propio ícono.",
      iphoneTitle: "iPhone / iPad (Safari)",
      step1ShareLabel: "Paso 1: Toca el botón Compartir",
      step2HomeLabel: "Paso 2: Toca 'Agregar a pantalla de inicio'",
      step3AddLabel: "Paso 3: Toca 'Agregar'",
      addBookmark: "Agregar Marcador",
      addToReadingList: "Agregar a Lista de Lectura",
      addToHomeScreen: "Agregar a pantalla de inicio",
      cancel: "Cancelar",
      add: "Agregar",
      iphoneSteps: [
        "Abre el sitio web de la Biblia de Estudio Israelita en Safari (esto es importante \u2014 debe ser Safari, no Chrome ni otro navegador)",
        "Toca el botón Compartir en la parte inferior de la pantalla (el cuadrado con una flecha apuntando hacia arriba)",
        "Desplázate hacia abajo en el menú de compartir y toca \"Agregar a pantalla de inicio\"",
        "Toca \"Agregar\" en la esquina superior derecha. Puedes renombrar la app si deseas antes de agregarla",
        "El ícono de la app aparecerá ahora en tu pantalla de inicio. Tócalo para abrir la app a pantalla completa, como cualquier otra app",
      ],
      androidTitle: "Android (Chrome)",
      step1MenuLabel: "Paso 1: Toca el menú de 3 puntos",
      step2HomeAndroid: "Paso 2: Toca 'Agregar a pantalla de inicio'",
      step3AddAndroid: "Paso 3: Toca 'Agregar'",
      findInPage: "Buscar en la página",
      shareLabel: "Compartir",
      addToHomeScreenAndroid: "Agregar a pantalla de inicio",
      installApp: "Instalar app",
      androidSteps: [
        "Abre el sitio web de la Biblia de Estudio Israelita en Chrome",
        "Toca el ícono de menú de tres puntos en la esquina superior derecha de Chrome",
        "Toca \"Agregar a pantalla de inicio\" (o \"Instalar app\" si esa opción aparece)",
        "Toca \"Agregar\" para confirmar. Puedes cambiar el nombre antes de agregarlo si deseas",
        "El ícono de la app aparecerá en tu pantalla de inicio. Tócalo para abrir la app en modo de pantalla completa",
      ],
      whyTitle: "¿Por qué Agregar a la Pantalla de Inicio?",
      whyReasons: [
        "Se abre a pantalla completa sin barras del navegador, como una app real",
        "Acceso rápido desde tu pantalla de inicio con su propio ícono",
        "No se necesita descarga de tienda de apps \u2014 siempre está actualizada",
        "Tus marcadores, resaltados, notas y preferencias se guardan",
      ],
      otherBrowsers: "Otros Navegadores",
      otherBrowsersDesc: "En Samsung Internet, toca el ícono de menú y selecciona \"Agregar página a\" luego \"Pantalla de inicio\". En Firefox para Android, toca el menú de tres puntos y selecciona \"Instalar\". En la mayoría de los otros navegadores móviles, busca una opción de \"Agregar a pantalla de inicio\" o \"Instalar\" en el menú del navegador.",
    },
    sidebarItems: {
      readBible: "Leer Biblia",
      bibleAI: "Biblia IA",
      search: "Buscar",
      strongs: "Strong's",
      dictionary: "Diccionario",
    },
    bottomNavItems: {
      read: "Leer",
      ai: "IA",
      search: "Buscar",
      strongs: "Strong's",
      community: "Comunidad",
    },
  },
};

type GuideTranslations = typeof guideText.en;

interface GuideSection {
  id: string;
  title: string;
  icon: LucideIcon;
  color: string;
  content: React.ReactNode;
}

function AnimatedPhone({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 my-4">
      <div className="relative w-52 h-80 bg-background border-2 border-border rounded-2xl overflow-hidden shadow-lg">
        <div className="absolute top-0 left-0 right-0 h-7 bg-card border-b border-border/40 flex items-center justify-between px-3">
          <div className="w-2 h-2 rounded-full bg-primary/30" />
          <div className="w-16 h-2 rounded-full bg-muted" />
          <div className="w-2 h-2 rounded-full bg-primary/30" />
        </div>
        <div className="pt-7 h-full overflow-hidden">
          {children}
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground font-sans italic">{label}</p>
    </div>
  );
}

function TapIndicator({ className }: { className?: string }) {
  return (
    <div className={cn("absolute", className)}>
      <div className="relative">
        <Hand className="w-5 h-5 text-primary animate-bounce" />
        <div className="absolute -top-1 -left-1 w-7 h-7 rounded-full bg-primary/20 animate-ping" />
      </div>
    </div>
  );
}

function StepList({ steps }: { steps: { icon?: LucideIcon; text: string }[] }) {
  return (
    <div className="space-y-3 my-3">
      {steps.map((step, i) => {
        const Icon = step.icon;
        return (
          <div key={i} className="flex items-start gap-3">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
              {Icon ? <Icon className="w-3.5 h-3.5 text-primary" /> : (
                <span className="text-xs font-bold text-primary">{i + 1}</span>
              )}
            </div>
            <p className="text-sm text-foreground leading-relaxed">{step.text}</p>
          </div>
        );
      })}
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description, link }: { icon: LucideIcon; title: string; description: string; link?: string }) {
  const content = (
    <div className="group flex items-start gap-3 p-3 rounded-xl border border-border/50 bg-card hover:border-primary/30 transition-all">
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground flex items-center gap-1.5">
          {title}
          {link && <ArrowRight className="w-3 h-3 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />}
        </p>
        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{description}</p>
      </div>
    </div>
  );
  if (link) return <Link href={link} className="block" data-testid={`link-guide-${title.toLowerCase().replace(/\s+/g, '-')}`}>{content}</Link>;
  return content;
}

function GettingStartedSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.gettingStarted.intro}
      </p>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">{gt.gettingStarted.signingIn}</h4>
        <StepList steps={[
          { icon: LogIn, text: gt.gettingStarted.signInSteps[0] },
          { icon: UserCircle, text: gt.gettingStarted.signInSteps[1] },
          { text: gt.gettingStarted.signInSteps[2] },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">{gt.gettingStarted.navigation}</h4>
        <div className="flex gap-4 items-start flex-wrap">
          <AnimatedPhone label={gt.gettingStarted.sidebarLabel}>
            <div className="p-2 space-y-1.5">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/10">
                <BookOpen className="w-4 h-4 text-primary" />
                <span className="text-xs font-medium text-primary">{gt.sidebarItems.readBible}</span>
              </div>
              {[Bot, Search, BookText, Library].map((Icon, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/50">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">{[gt.sidebarItems.bibleAI, gt.sidebarItems.search, gt.sidebarItems.strongs, gt.sidebarItems.dictionary][i]}</span>
                </div>
              ))}
              <div className="text-[10px] text-muted-foreground/60 text-center pt-2">{gt.gettingStarted.scrollMore}</div>
            </div>
            <TapIndicator className="top-10 left-2" />
          </AnimatedPhone>

          <AnimatedPhone label={gt.gettingStarted.bottomNavLabel}>
            <div className="flex flex-col justify-end h-full">
              <div className="p-3 space-y-2">
                <div className="h-20 rounded-lg bg-muted/30 flex items-center justify-center">
                  <span className="text-xs text-muted-foreground">{gt.gettingStarted.pageContent}</span>
                </div>
              </div>
              <div className="border-t border-border bg-card p-2">
                <div className="flex justify-around">
                  {[BookOpen, Bot, Search, BookText, Users].map((Icon, i) => (
                    <div key={i} className="flex flex-col items-center gap-0.5 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
                      <Icon className={cn("w-4 h-4", i === 0 ? "text-primary" : "text-muted-foreground")} />
                      <span className="text-[8px] text-muted-foreground">{[gt.bottomNavItems.read, gt.bottomNavItems.ai, gt.bottomNavItems.search, gt.bottomNavItems.strongs, gt.bottomNavItems.community][i]}</span>
                    </div>
                  ))}
                </div>
              </div>
              <TapIndicator className="bottom-12 left-1/2 -translate-x-1/2" />
            </div>
          </AnimatedPhone>
        </div>
        <StepList steps={[
          { icon: Menu, text: gt.gettingStarted.navSteps[0] },
          { text: gt.gettingStarted.navSteps[1] },
          { text: gt.gettingStarted.navSteps[2] },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">{gt.gettingStarted.headerControls}</h4>
        <AnimatedPhone label={gt.gettingStarted.headerLabel}>
          <div className="flex items-center justify-between px-2 py-1.5 bg-card border-b border-border/40">
            <div className="flex items-center gap-2">
              <Menu className="w-4 h-4 text-muted-foreground" />
              <span className="text-[10px] font-bold text-primary">ISB</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-5 rounded bg-muted/50 flex items-center justify-center">
                <span className="text-[7px] text-muted-foreground">ISB</span>
              </div>
              <Type className="w-3.5 h-3.5 text-muted-foreground" />
              <Moon className="w-3.5 h-3.5 text-muted-foreground" />
              <Bell className="w-3.5 h-3.5 text-muted-foreground" />
              <UserCircle className="w-3.5 h-3.5 text-muted-foreground" />
            </div>
          </div>
          <TapIndicator className="top-2 right-14" />
        </AnimatedPhone>
        <StepList steps={[
          { text: gt.gettingStarted.headerSteps[0] },
          { icon: Type, text: gt.gettingStarted.headerSteps[1] },
          { icon: Moon, text: gt.gettingStarted.headerSteps[2] },
          { icon: Bell, text: gt.gettingStarted.headerSteps[3] },
          { icon: UserCircle, text: gt.gettingStarted.headerSteps[4] },
        ]} />
      </div>
    </div>
  );
}

function BibleReaderSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.bibleReader.intro}
      </p>

      <div className="flex gap-4 items-start flex-wrap">
        <AnimatedPhone label={gt.bibleReader.readingLabel}>
          <div className="p-2">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-foreground">Genesis 1</span>
              <div className="flex gap-1">
                <Bookmark className="w-3 h-3 text-muted-foreground" />
                <Volume2 className="w-3 h-3 text-muted-foreground" />
              </div>
            </div>
            <div className="space-y-1.5 text-[9px] text-foreground leading-relaxed">
              <p><span className="text-primary font-bold text-[8px] align-super">1</span> In the beginning Elohim created the heaven and the earth.</p>
              <p><span className="text-primary font-bold text-[8px] align-super">2</span> And the earth was without form, and void...</p>
              <p className="bg-yellow-200/40 dark:bg-yellow-900/30 rounded px-0.5"><span className="text-primary font-bold text-[8px] align-super">3</span> And Elohim said, Let there be light...</p>
              <p><span className="text-primary font-bold text-[8px] align-super">4</span> And Elohim saw the light, that it was good...</p>
            </div>
            <TapIndicator className="top-16 left-4" />
          </div>
        </AnimatedPhone>

        <AnimatedPhone label={gt.bibleReader.verseToolsLabel}>
          <div className="p-2 pt-16 flex items-center justify-center">
            <div className="bg-card border border-border rounded-xl p-3 shadow-lg w-40 space-y-2">
              <p className="text-[9px] font-bold text-foreground text-center">Genesis 1:3</p>
              <div className="flex justify-center gap-1">
                {["bg-yellow-400", "bg-blue-400", "bg-green-400", "bg-pink-400", "bg-purple-400", "bg-orange-400"].map((c, i) => (
                  <div key={i} className={cn("w-5 h-5 rounded-full border border-border/50", c)} />
                ))}
              </div>
              <div className="border-t border-border/40 pt-2 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                  <StickyNote className="w-3 h-3" /> {gt.bibleReader.addNote}
                </div>
                <div className="flex items-center gap-1.5 text-[9px] text-muted-foreground">
                  <Highlighter className="w-3 h-3" /> {gt.bibleReader.removeHighlight}
                </div>
              </div>
            </div>
          </div>
        </AnimatedPhone>
      </div>

      <StepList steps={[
        { text: gt.bibleReader.steps[0] },
        { icon: Highlighter, text: gt.bibleReader.steps[1] },
        { icon: StickyNote, text: gt.bibleReader.steps[2] },
        { icon: Volume2, text: gt.bibleReader.steps[3] },
        { icon: Bookmark, text: gt.bibleReader.steps[4] },
        { text: gt.bibleReader.steps[5] },
      ]} />

      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
        <p className="text-xs text-foreground font-medium mb-1">{gt.bibleReader.versionsTitle}</p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {gt.bibleReader.versionsDesc}
        </p>
      </div>
    </div>
  );
}

function StudyToolsSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.studyTools.intro}
      </p>

      <FeatureCard icon={Bot} title={gt.studyTools.bibleAI} description={gt.studyTools.bibleAIDesc} link="/bible-ai" />
      <FeatureCard icon={Search} title={gt.studyTools.search} description={gt.studyTools.searchDesc} link="/search" />
      <FeatureCard icon={BookText} title={gt.studyTools.strongs} description={gt.studyTools.strongsDesc} link="/strongs" />
      <FeatureCard icon={Library} title={gt.studyTools.dictionary} description={gt.studyTools.dictionaryDesc} link="/dictionary" />
      <FeatureCard icon={BookMarked} title={gt.studyTools.crudens} description={gt.studyTools.crudensDesc} link="/crudens" />
    </div>
  );
}

function HistoryFeaturesSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.historyFeatures.intro}
      </p>

      <FeatureCard icon={Crown} title={gt.historyFeatures.kings} description={gt.historyFeatures.kingsDesc} link="/kings" />
      <FeatureCard icon={Scroll} title={gt.historyFeatures.prophets} description={gt.historyFeatures.prophetsDesc} link="/prophets" />
      <FeatureCard icon={Globe} title={gt.historyFeatures.maps} description={gt.historyFeatures.mapsDesc} link="/maps" />
      <FeatureCard icon={CalendarDays} title={gt.historyFeatures.feasts} description={gt.historyFeatures.feastsDesc} link="/feasts" />
      <FeatureCard icon={Scale} title={gt.historyFeatures.laws} description={gt.historyFeatures.lawsDesc} link="/laws" />
      <FeatureCard icon={Sparkles} title={gt.historyFeatures.yahawashi} description={gt.historyFeatures.yahawashiDesc} link="/yahawashi" />
    </div>
  );
}

function LanguageToolsSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.languageTools.intro}
      </p>

      <FeatureCard icon={Languages} title={gt.languageTools.lashawan} description={gt.languageTools.lashawanDesc} link="/lashawan-qadash" />

      <AnimatedPhone label={gt.languageTools.hebrewAlphabetLabel}>
        <div className="p-2 space-y-1">
          {[
            { letter: "\u05D0", name: "Aleph", meaning: "Ox, Strength", value: "1" },
            { letter: "\u05D1", name: "Bet", meaning: "House, Family", value: "2" },
            { letter: "\u05D2", name: "Gimel", meaning: "Camel, Pride", value: "3" },
            { letter: "\u05D3", name: "Dalet", meaning: "Door, Path", value: "4" },
          ].map((l) => (
            <div key={l.name} className="flex items-center gap-2 p-1.5 rounded-lg bg-muted/30">
              <span className="text-lg font-bold text-primary w-6 text-center">{l.letter}</span>
              <div>
                <p className="text-[9px] font-medium text-foreground">{l.name}</p>
                <p className="text-[8px] text-muted-foreground">{l.meaning} = {l.value}</p>
              </div>
            </div>
          ))}
          <p className="text-[8px] text-muted-foreground text-center pt-1">{gt.languageTools.moreLetter}</p>
        </div>
      </AnimatedPhone>

      <FeatureCard icon={PenLine} title={gt.languageTools.nameTranslator} description={gt.languageTools.nameTranslatorDesc} link="/name-translator" />
    </div>
  );
}

function LifestyleToolsSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.lifestyleTools.intro}
      </p>

      <FeatureCard icon={ScanLine} title={gt.lifestyleTools.cleanCheck} description={gt.lifestyleTools.cleanCheckDesc} link="/clean-check" />

      <div className="flex gap-4 items-start flex-wrap">
        <AnimatedPhone label={gt.lifestyleTools.waysLabel}>
          <div className="p-3 space-y-2">
            <p className="text-[10px] font-bold text-foreground text-center mb-2">{gt.lifestyleTools.cleanQuestion}</p>
            {[
              { icon: Camera, label: gt.lifestyleTools.takePhoto, desc: gt.lifestyleTools.takePhotoDesc },
              { icon: Barcode, label: gt.lifestyleTools.scanBarcode, desc: gt.lifestyleTools.scanBarcodeDesc },
              { icon: Globe, label: gt.lifestyleTools.pasteLink, desc: gt.lifestyleTools.pasteLinkDesc },
              { icon: Search, label: gt.lifestyleTools.typeName, desc: gt.lifestyleTools.typeNameDesc },
            ].map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-center gap-2 p-2 rounded-lg border border-border/40 bg-card">
                <Icon className="w-4 h-4 text-primary shrink-0" />
                <div>
                  <p className="text-[9px] font-medium text-foreground">{label}</p>
                  <p className="text-[8px] text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </AnimatedPhone>
      </div>

      <FeatureCard icon={Radio} title={gt.lifestyleTools.music} description={gt.lifestyleTools.musicDesc} link="/music" />
    </div>
  );
}

function CommunitySection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.communitySection.intro}
      </p>

      <FeatureCard icon={Users} title={gt.communitySection.community} description={gt.communitySection.communityDesc} link="/community" />

      <AnimatedPhone label={gt.communitySection.feedLabel}>
        <div className="p-2 space-y-2">
          <div className="border border-border/40 rounded-lg p-2 bg-card">
            <div className="flex items-center gap-1.5 mb-1">
              <div className="w-5 h-5 rounded-full bg-primary/20" />
              <span className="text-[9px] font-medium text-foreground">Dawad Yashiyah</span>
              <Shield className="w-2.5 h-2.5 text-amber-500" />
            </div>
            <p className="text-[9px] text-foreground mb-1.5">Studying Isaiah 53 today. Powerful prophecy about the suffering servant...</p>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-0.5">
                <Heart className="w-3 h-3 text-red-400 fill-red-400" />
                <span className="text-[8px] text-muted-foreground">5</span>
              </div>
              <div className="flex items-center gap-0.5">
                <MessageSquare className="w-3 h-3 text-muted-foreground" />
                <span className="text-[8px] text-muted-foreground">3</span>
              </div>
            </div>
          </div>
        </div>
      </AnimatedPhone>

      <StepList steps={[
        { icon: Heart, text: gt.communitySection.communitySteps[0] },
        { icon: MessageSquare, text: gt.communitySection.communitySteps[1] },
        { text: gt.communitySection.communitySteps[2] },
      ]} />

      <FeatureCard icon={Bookmark} title={gt.communitySection.bookmarks} description={gt.communitySection.bookmarksDesc} link="/bookmarks" />
      <FeatureCard icon={Bell} title={gt.communitySection.notifications} description={gt.communitySection.notificationsDesc} link="/notifications" />
    </div>
  );
}

function DailyFeaturesSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.dailyFeatures.intro}
      </p>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">{gt.dailyFeatures.votdTitle}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
          {gt.dailyFeatures.votdDesc}
        </p>
        <StepList steps={[
          { icon: BookOpen, text: gt.dailyFeatures.votdSteps[0] },
          { icon: Star, text: gt.dailyFeatures.votdSteps[1] },
          { text: gt.dailyFeatures.votdSteps[2] },
          { text: gt.dailyFeatures.votdSteps[3] },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">{gt.dailyFeatures.pushTitle}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
          {gt.dailyFeatures.pushDesc}
        </p>
        <StepList steps={[
          { icon: BellRing, text: gt.dailyFeatures.pushSteps[0] },
          { text: gt.dailyFeatures.pushSteps[1] },
          { text: gt.dailyFeatures.pushSteps[2] },
          { text: gt.dailyFeatures.pushSteps[3] },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <h4 className="font-serif text-sm font-bold text-foreground mb-2">{gt.dailyFeatures.feastOverrideTitle}</h4>
        <p className="text-xs text-muted-foreground leading-relaxed mb-3">
          {gt.dailyFeatures.feastOverrideDesc}
        </p>
        <StepList steps={[
          { icon: CalendarDays, text: gt.dailyFeatures.feastOverrideSteps[0] },
          { text: gt.dailyFeatures.feastOverrideSteps[1] },
          { text: gt.dailyFeatures.feastOverrideSteps[2] },
          { icon: Settings2, text: gt.dailyFeatures.feastOverrideSteps[3] },
        ]} />
      </div>
    </div>
  );
}

function CustomizingSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.customizing.intro}
      </p>

      <AnimatedPhone label={gt.customizing.reorderLabel}>
        <div className="p-2 space-y-1">
          {[
            { icon: BookOpen, label: gt.sidebarItems.readBible, locked: true },
            { icon: Bot, label: gt.sidebarItems.bibleAI, locked: false },
            { icon: Search, label: gt.sidebarItems.search, locked: false },
          ].map(({ icon: Icon, label, locked }) => (
            <div key={label} className="flex items-center gap-2 p-1.5 rounded-lg border border-border/40 bg-card">
              <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center">
                <Icon className="w-3 h-3 text-primary" />
              </div>
              <span className="text-[9px] font-medium text-foreground flex-1">{label}</span>
              {!locked && (
                <div className="flex gap-0.5">
                  <ChevronUp className="w-3 h-3 text-muted-foreground" />
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                  <Eye className="w-3 h-3 text-primary" />
                </div>
              )}
            </div>
          ))}
          <div className="flex items-center gap-2 p-1.5 rounded-lg border border-border/30 bg-muted/30 opacity-60">
            <div className="w-6 h-6 rounded bg-muted flex items-center justify-center">
              <Globe className="w-3 h-3 text-muted-foreground" />
            </div>
            <span className="text-[9px] font-medium text-muted-foreground flex-1 line-through">Maps</span>
            <EyeOff className="w-3 h-3 text-muted-foreground" />
          </div>
        </div>
        <TapIndicator className="top-20 right-6" />
      </AnimatedPhone>

      <StepList steps={[
        { icon: ChevronUp, text: gt.customizing.steps[0] },
        { icon: Eye, text: gt.customizing.steps[1] },
        { text: gt.customizing.steps[2] },
        { text: gt.customizing.steps[3] },
        { text: gt.customizing.steps[4] },
      ]} />
    </div>
  );
}

function InstallAppSection({ gt }: { gt: GuideTranslations }) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-foreground leading-relaxed">
        {gt.installApp.intro}
      </p>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center">
            <span className="text-white text-xs font-bold">Safari</span>
          </div>
          <h4 className="font-serif text-sm font-bold text-foreground">{gt.installApp.iphoneTitle}</h4>
        </div>

        <div className="flex gap-4 items-start flex-wrap">
          <AnimatedPhone label={gt.installApp.step1ShareLabel}>
            <div className="p-2">
              <div className="flex items-center justify-between px-1 py-1 bg-muted/30 rounded mb-2">
                <span className="text-[8px] text-muted-foreground truncate flex-1 text-center">israelitestudybible.replit.app</span>
              </div>
              <div className="h-28 rounded-lg bg-muted/20 flex items-center justify-center">
                <span className="text-[9px] text-muted-foreground">{gt.gettingStarted.pageContent}</span>
              </div>
              <div className="flex justify-around items-center mt-3 py-2 border-t border-border/30">
                <div className="text-muted-foreground/40 text-[8px]">&lt;</div>
                <div className="text-muted-foreground/40 text-[8px]">&gt;</div>
                <div className="relative">
                  <Share className="w-5 h-5 text-blue-500" />
                  <TapIndicator className="-bottom-3 -right-3" />
                </div>
                <div className="text-muted-foreground/40 text-[8px]">tabs</div>
              </div>
            </div>
          </AnimatedPhone>

          <AnimatedPhone label={gt.installApp.step2HomeLabel}>
            <div className="p-2 pt-10">
              <div className="bg-card border border-border rounded-xl shadow-lg p-2 space-y-1">
                <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/30">
                  <Bookmark className="w-4 h-4 text-blue-500" />
                  <span className="text-[9px] text-foreground">{gt.installApp.addBookmark}</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-muted/30">
                  <BookOpen className="w-4 h-4 text-blue-500" />
                  <span className="text-[9px] text-foreground">{gt.installApp.addToReadingList}</span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 relative">
                  <Plus className="w-4 h-4 text-blue-500" />
                  <span className="text-[9px] text-foreground font-medium">{gt.installApp.addToHomeScreen}</span>
                  <TapIndicator className="-right-1 top-0" />
                </div>
              </div>
            </div>
          </AnimatedPhone>

          <AnimatedPhone label={gt.installApp.step3AddLabel}>
            <div className="p-2 pt-6">
              <div className="bg-card border border-border rounded-xl shadow-lg p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-blue-500">{gt.installApp.cancel}</span>
                  <span className="text-[10px] font-bold text-foreground">{gt.installApp.addToHomeScreen}</span>
                  <span className="text-[9px] text-blue-500 font-bold relative">
                    {gt.installApp.add}
                    <TapIndicator className="-right-4 -top-2" />
                  </span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg border border-border/40">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[9px] font-medium text-foreground">Israelite Study Bible</p>
                    <p className="text-[8px] text-muted-foreground">israelitestudybible.replit.app</p>
                  </div>
                </div>
              </div>
            </div>
          </AnimatedPhone>
        </div>

        <StepList steps={[
          { icon: Globe, text: gt.installApp.iphoneSteps[0] },
          { icon: Share, text: gt.installApp.iphoneSteps[1] },
          { text: gt.installApp.iphoneSteps[2] },
          { icon: Plus, text: gt.installApp.iphoneSteps[3] },
          { icon: Smartphone, text: gt.installApp.iphoneSteps[4] },
        ]} />
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center">
            <span className="text-white text-[8px] font-bold">Chrome</span>
          </div>
          <h4 className="font-serif text-sm font-bold text-foreground">{gt.installApp.androidTitle}</h4>
        </div>

        <div className="flex gap-4 items-start flex-wrap">
          <AnimatedPhone label={gt.installApp.step1MenuLabel}>
            <div className="p-2">
              <div className="flex items-center justify-between px-2 py-1.5 bg-muted/30 rounded mb-2">
                <span className="text-[8px] text-muted-foreground truncate flex-1">israelitestudybible.replit.app</span>
                <div className="relative">
                  <MoreVertical className="w-4 h-4 text-foreground" />
                  <TapIndicator className="-right-4 -top-1" />
                </div>
              </div>
              <div className="h-36 rounded-lg bg-muted/20 flex items-center justify-center">
                <span className="text-[9px] text-muted-foreground">{gt.gettingStarted.pageContent}</span>
              </div>
            </div>
          </AnimatedPhone>

          <AnimatedPhone label={gt.installApp.step2HomeAndroid}>
            <div className="p-2">
              <div className="flex items-center justify-between px-2 py-1.5 bg-muted/30 rounded mb-1">
                <span className="text-[8px] text-muted-foreground truncate flex-1">israelitestudybible.replit.app</span>
                <MoreVertical className="w-4 h-4 text-foreground" />
              </div>
              <div className="bg-card border border-border rounded-lg shadow-lg ml-8 p-1.5 space-y-0.5">
                <div className="flex items-center gap-2 p-1.5 rounded text-[9px] text-foreground">
                  <Search className="w-3 h-3 text-muted-foreground" /> {gt.installApp.findInPage}
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded text-[9px] text-foreground">
                  <Share className="w-3 h-3 text-muted-foreground" /> {gt.installApp.shareLabel}
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded bg-primary/10 text-[9px] text-foreground font-medium relative">
                  <Smartphone className="w-3 h-3 text-primary" /> {gt.installApp.addToHomeScreenAndroid}
                  <TapIndicator className="-right-2 -top-1" />
                </div>
                <div className="flex items-center gap-2 p-1.5 rounded text-[9px] text-foreground">
                  <Download className="w-3 h-3 text-muted-foreground" /> {gt.installApp.installApp}
                </div>
              </div>
            </div>
          </AnimatedPhone>

          <AnimatedPhone label={gt.installApp.step3AddAndroid}>
            <div className="p-2 pt-16">
              <div className="bg-card border border-border rounded-xl shadow-lg p-3 space-y-3">
                <p className="text-[10px] font-bold text-foreground text-center">{gt.installApp.addToHomeScreenAndroid}</p>
                <div className="flex items-center gap-2 p-2 rounded-lg border border-border/40">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-[9px] font-medium text-foreground">Israelite Study Bible</p>
                    <p className="text-[8px] text-muted-foreground">israelitestudybible.replit.app</p>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <span className="text-[9px] text-muted-foreground">{gt.installApp.cancel}</span>
                  <span className="text-[9px] text-blue-500 font-bold relative">
                    {gt.installApp.add}
                    <TapIndicator className="-right-5 -top-2" />
                  </span>
                </div>
              </div>
            </div>
          </AnimatedPhone>
        </div>

        <StepList steps={[
          { icon: Globe, text: gt.installApp.androidSteps[0] },
          { icon: MoreVertical, text: gt.installApp.androidSteps[1] },
          { icon: Smartphone, text: gt.installApp.androidSteps[2] },
          { icon: Plus, text: gt.installApp.androidSteps[3] },
          { icon: Smartphone, text: gt.installApp.androidSteps[4] },
        ]} />
      </div>

      <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-3">
        <p className="text-xs text-foreground font-medium mb-1">{gt.installApp.whyTitle}</p>
        <div className="space-y-1.5">
          {gt.installApp.whyReasons.map((reason, i) => (
            <p key={i} className="text-[11px] text-muted-foreground leading-relaxed">
              {"\u2022"} {reason}
            </p>
          ))}
        </div>
      </div>

      <div className="bg-muted/30 border border-border/40 rounded-xl p-3">
        <p className="text-xs text-foreground font-medium mb-1">{gt.installApp.otherBrowsers}</p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {gt.installApp.otherBrowsersDesc}
        </p>
      </div>
    </div>
  );
}

function getGuideSections(gt: GuideTranslations): GuideSection[] {
  return [
    { id: "install", title: gt.sections.install, icon: Smartphone, color: "text-cyan-500", content: <InstallAppSection gt={gt} /> },
    { id: "start", title: gt.sections.start, icon: ArrowRight, color: "text-green-500", content: <GettingStartedSection gt={gt} /> },
    { id: "reader", title: gt.sections.reader, icon: BookOpen, color: "text-blue-500", content: <BibleReaderSection gt={gt} /> },
    { id: "study", title: gt.sections.study, icon: BookText, color: "text-purple-500", content: <StudyToolsSection gt={gt} /> },
    { id: "history", title: gt.sections.history, icon: Crown, color: "text-amber-500", content: <HistoryFeaturesSection gt={gt} /> },
    { id: "language", title: gt.sections.language, icon: Languages, color: "text-teal-500", content: <LanguageToolsSection gt={gt} /> },
    { id: "lifestyle", title: gt.sections.lifestyle, icon: ScanLine, color: "text-rose-500", content: <LifestyleToolsSection gt={gt} /> },
    { id: "daily", title: gt.sections.daily, icon: Star, color: "text-amber-500", content: <DailyFeaturesSection gt={gt} /> },
    { id: "community", title: gt.sections.community, icon: Users, color: "text-indigo-500", content: <CommunitySection gt={gt} /> },
    { id: "customize", title: gt.sections.customize, icon: Settings2, color: "text-orange-500", content: <CustomizingSection gt={gt} /> },
  ];
}

export default function AppGuide() {
  const [expandedSection, setExpandedSection] = useState<string | null>("start");
  const { language } = useLanguage();
  const gt = guideText[language] || guideText.en;
  const sections = getGuideSections(gt);

  return (
    <div className="space-y-3">
      <div className="text-center space-y-2 mb-6">
        <h2 className="font-serif text-xl font-bold text-foreground" data-testid="text-guide-title">
          {gt.guideTitle}
        </h2>
        <p className="font-sans text-xs text-muted-foreground max-w-md mx-auto">
          {gt.guideSubtitle}
        </p>
      </div>

      {sections.map((section) => {
        const Icon = section.icon;
        const isExpanded = expandedSection === section.id;

        return (
          <div
            key={section.id}
            data-testid={`guide-section-${section.id}`}
            className={cn(
              "border rounded-xl overflow-hidden transition-all",
              isExpanded ? "border-primary/30 bg-card shadow-sm" : "border-border/50 bg-card/50"
            )}
          >
            <button
              data-testid={`button-guide-${section.id}`}
              onClick={() => setExpandedSection(isExpanded ? null : section.id)}
              className="w-full flex items-center gap-3 p-4 text-left hover:bg-muted/30 transition-colors"
            >
              <div className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                isExpanded ? "bg-primary/15" : "bg-muted/50"
              )}>
                <Icon className={cn("w-4.5 h-4.5", isExpanded ? "text-primary" : section.color)} />
              </div>
              <span className={cn(
                "font-serif text-sm font-semibold flex-1",
                isExpanded ? "text-primary" : "text-foreground"
              )}>
                {section.title}
              </span>
              <ChevronDown className={cn(
                "w-4 h-4 text-muted-foreground transition-transform duration-200",
                isExpanded && "rotate-180"
              )} />
            </button>

            {isExpanded && (
              <div className="px-4 pb-4 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="border-t border-border/30 pt-4">
                  {section.content}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
