import { Story } from '../types';
import { COVER_IMAGES } from '../utils/grading';
import { EXTRA_CURATED_STORIES } from './extraStories';

export const CURATED_STORIES: Story[] = [
  {
    id: 'cafe-en-madrid',
    level: 'A1',
    titleEs: 'Un café en Madrid',
    titleRo: 'O cafea în Madrid',
    summaryRo: 'Dimineața senină în care Sofia caută cea mai bună cafea cu lapte din cartier și își face un prieten nou.',
    coverTheme: 'cafe',
    imageUrl: COVER_IMAGES.cafe,
    readTimeMin: 3,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'La mañana en la plaza',
        textEs:
          'Hoy hace sol en Madrid. Sofía camina despacio por una calle pequeña y busca un café tranquilo. Ella tiene un libro rojo en su mochila y quiere leer un poco antes de su clase de español. De repente, ve un toldo rojo y blanco en la esquina.',
        translationRo:
          'Astăzi este soare în Madrid. Sofia merge încet pe o stradă mică și caută o cafenea liniștită. Ea are o carte roșie în rucsac și vrea să citească puțin înainte de cursul ei de spaniolă. Deodată, vede o copertină roșie cu alb la colț.',
      },
      {
        pageNumber: 2,
        headingEs: 'El camarero simpático',
        textEs:
          '—¡Buenos días! —dice el camarero con una sonrisa grande—. ¿Qué desea tomar? Sofía mira la mesa redonda al sol y responde: —Quiero un café con leche y un cruasán caliente, por favor. El camarero escribe el pedido y añade: —En dos minutos llega todo.',
        translationRo:
          '—Bună dimineața! —spune ospătarul cu un zâmbet mare—. Ce doriți să luați? Sofia privește masa rotundă la soare și răspunde: —Vreau o cafea cu lapte și un croissant cald, vă rog. Ospătarul scrie comanda și adaugă: —În două minute sosește totul.',
      },
      {
        pageNumber: 3,
        headingEs: 'Una sorpresa dulce',
        textEs:
          'Mientras Sofía abre su libro, el camarero vuelve con la taza humeante. En el plato hay un pequeño papel con una palabra escrita a mano: «¡Bienvenida!». Sofía sonríe feliz. Madrid ya no parece una ciudad tan grande. Ahora tiene su cafetería favorita.',
        translationRo:
          'În timp ce Sofia își deschide cartea, ospătarul se întoarce cu ceașca aburindă. Pe farfurie se află un mic bilețel cu un cuvânt scris de mână: «Bine ai venit!». Sofia zâmbește fericită. Madridul nu mai pare un oraș atât de mare. Acum are cafeneaua ei preferată.',
      },
    ],
    vocab: {
      hoy: { translation: 'astăzi', partOfSpeech: 'adverb' },
      sol: { translation: 'soare', partOfSpeech: 'substantiv' },
      camina: { translation: 'merge pe jos', partOfSpeech: 'verb', baseForm: 'caminar' },
      despacio: { translation: 'încet', partOfSpeech: 'adverb' },
      calle: { translation: 'stradă', partOfSpeech: 'substantiv' },
      pequeña: { translation: 'mică', partOfSpeech: 'adjectiv' },
      busca: { translation: 'caută', partOfSpeech: 'verb', baseForm: 'buscar' },
      tranquilo: { translation: 'liniștit', partOfSpeech: 'adjectiv' },
      libro: { translation: 'carte', partOfSpeech: 'substantiv' },
      rojo: { translation: 'roșu', partOfSpeech: 'adjectiv' },
      mochila: { translation: 'rucsac', partOfSpeech: 'substantiv' },
      quiere: { translation: 'vrea', partOfSpeech: 'verb', baseForm: 'querer' },
      leer: { translation: 'a citi', partOfSpeech: 'verb' },
      antes: { translation: 'înainte', partOfSpeech: 'adverb' },
      repente: { translation: 'deodată (de repente)', partOfSpeech: 'expresie' },
      toldo: { translation: 'copertină', partOfSpeech: 'substantiv' },
      esquina: { translation: 'colț', partOfSpeech: 'substantiv' },
      camarero: { translation: 'ospătar', partOfSpeech: 'substantiv' },
      sonrisa: { translation: 'zâmbet', partOfSpeech: 'substantiv' },
      mesa: { translation: 'masă', partOfSpeech: 'substantiv' },
      redonda: { translation: 'rotundă', partOfSpeech: 'adjectiv' },
      leche: { translation: 'lapte', partOfSpeech: 'substantiv' },
      caliente: { translation: 'cald', partOfSpeech: 'adjectiv' },
      pedido: { translation: 'comandă', partOfSpeech: 'substantiv' },
      mientras: { translation: 'în timp ce', partOfSpeech: 'conjuncție' },
      taza: { translation: 'ceașcă', partOfSpeech: 'substantiv' },
      humeante: { translation: 'aburindă', partOfSpeech: 'adjectiv' },
      plato: { translation: 'farfurie', partOfSpeech: 'substantiv' },
      bienvenida: { translation: 'bine ai venit', partOfSpeech: 'salut' },
      feliz: { translation: 'fericită', partOfSpeech: 'adjectiv' },
      ciudad: { translation: 'oraș', partOfSpeech: 'substantiv' },
      favorita: { translation: 'preferată', partOfSpeech: 'adjectiv' },
    },
    questions: [
      {
        questionRo: 'Ce are Sofia în rucsac?',
        options: ['Un telefon nou', 'O carte roșie', 'O umbrelă neagră', 'Un bilet de tren'],
        correctIndex: 1,
        explanationRo: 'Textul spune: «Ella tiene un libro rojo en su mochila».',
      },
      {
        questionRo: 'Ce comandă Sofia de la ospătar?',
        options: [
          'Un ceai rece și un măr',
          'O apă plată și pâine',
          'O cafea cu lapte și un croissant cald',
          'Un suc de portocale',
        ],
        correctIndex: 2,
        explanationRo: 'Sofia cere: «Quiero un café con leche y un cruasán caliente, por favor».',
      },
      {
        questionRo: 'Ce scrie pe bilețelul de pe farfurie?',
        options: ['¡Gracias!', '¡Hasta luego!', '¡Bienvenida!', '¡Buen viaje!'],
        correctIndex: 2,
        explanationRo: 'Ospătarul îi lasă mesajul cald «¡Bienvenida!» (Bine ai venit!).',
      },
    ],
  },
  {
    id: 'misterio-del-mercado',
    level: 'A2',
    titleEs: 'El misterio del mercado',
    titleRo: 'Misterul din piață',
    summaryRo: 'Un portofel pierdut, trei tarabe colorate și un indiciu surprinzător în inima Barcelonei.',
    coverTheme: 'market',
    imageUrl: COVER_IMAGES.market,
    readTimeMin: 4,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Naranjas y un hallazgo',
        textEs:
          'El sábado pasado, Diego fue al mercado antiguo de Barcelona para comprar naranjas frescas y tomates. La luz entraba por las ventanas de colores y toda la gente hablaba muy rápido. Al lado de una cesta llena de fruta, Diego encontró una cartera marrón de cuero.',
        translationRo:
          'Sâmbăta trecută, Diego a mers la piața veche din Barcelona ca să cumpere portocale proaspete și roșii. Lumina intra prin ferestrele colorate și toți oamenii vorbeau foarte repede. Lângă un coș plin cu fructe, Diego a găsit un portofel maro din piele.',
      },
      {
        pageNumber: 2,
        headingEs: 'Buscando a la dueña',
        textEs:
          'Diego abrió la cartera con cuidado. Dentro había solo una foto de un perro blanco y una tarjeta de una panadería cercana. Decidió preguntar primero a Carmen, la vendedora de frutas. —¿Conoces este perro? —le preguntó. Carmen rió: —¡Claro! Es Peluche, el perro de la señora Elena.',
        translationRo:
          'Diego a deschis portofelul cu grijă. Înăuntru era doar o poză cu un câine alb și un cartonaș de la o brutărie din apropiere. A decis să o întrebe întâi pe Carmen, vânzătoarea de fructe. —Îl cunoști pe acest câine? —a întrebat-o el. Carmen a râs: —Desigur! Este Peluche, câinele doamnei Elena.',
      },
      {
        pageNumber: 3,
        headingEs: 'La recompensa',
        textEs:
          'Cinco minutos después, Diego encontró a Elena frente a los panes recién hechos. Cuando le devolvió la cartera, ella se puso muy contenta y le agradeció mil veces. Para celebrar su honestidad, Elena le regaló una barra de pan crujiente y dos pastelitos de manzana.',
        translationRo:
          'Cinci minute mai târziu, Diego a găsit-o pe Elena în fața pâinilor proaspăt scoase din cuptor. Când i-a înapoiat portofelul, ea s-a bucurat enorm și i-a mulțumit de o mie de ori. Ca să-i răsplătească cinstea, Elena i-a dăruit o franzelă crocantă și două prăjituri mici cu mere.',
      },
    ],
    vocab: {
      mercado: { translation: 'piață', partOfSpeech: 'substantiv' },
      antiguo: { translation: 'vechi', partOfSpeech: 'adjectiv' },
      comprar: { translation: 'a cumpăra', partOfSpeech: 'verb' },
      naranjas: { translation: 'portocale', partOfSpeech: 'substantiv' },
      frescas: { translation: 'proaspete', partOfSpeech: 'adjectiv' },
      gente: { translation: 'oameni / lume', partOfSpeech: 'substantiv' },
      rápido: { translation: 'repede', partOfSpeech: 'adverb' },
      cesta: { translation: 'coș', partOfSpeech: 'substantiv' },
      encontró: { translation: 'a găsit', partOfSpeech: 'verb', baseForm: 'encontrar' },
      cartera: { translation: 'portofel', partOfSpeech: 'substantiv' },
      cuero: { translation: 'piele', partOfSpeech: 'substantiv' },
      cuidado: { translation: 'grijă', partOfSpeech: 'substantiv' },
      dentro: { translation: 'înăuntru', partOfSpeech: 'adverb' },
      perro: { translation: 'câine', partOfSpeech: 'substantiv' },
      panadería: { translation: 'brutărie', partOfSpeech: 'substantiv' },
      cercana: { translation: 'din apropiere', partOfSpeech: 'adjectiv' },
      dueña: { translation: 'proprietară', partOfSpeech: 'substantiv' },
      vendedora: { translation: 'vânzătoare', partOfSpeech: 'substantiv' },
      devolvió: { translation: 'a înapoiat', partOfSpeech: 'verb', baseForm: 'devolver' },
      honestidad: { translation: 'cinste / onestitate', partOfSpeech: 'substantiv' },
      regaló: { translation: 'a dăruit', partOfSpeech: 'verb', baseForm: 'regalar' },
      crujiente: { translation: 'crocantă', partOfSpeech: 'adjectiv' },
      manzana: { translation: 'măr', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Ce a găsit Diego lângă coșul cu fructe?',
        options: ['O geantă roșie', 'Un portofel maro din piele', 'O cheie aurie', 'Un bilet de metrou'],
        correctIndex: 1,
        explanationRo: '«Diego encontró una cartera marrón de cuero».',
      },
      {
        questionRo: 'Cum a aflat Carmen cui aparținea portofelul?',
        options: [
          'A recunoscut câinele Peluche din fotografie',
          'A citit adresa din pașaport',
          'A primit un mesaj pe telefon',
          'A văzut-o pe Elena alergând',
        ],
        correctIndex: 0,
        explanationRo: 'Carmen l-a recunoscut imediat pe câinele alb al doamnei Elena.',
      },
      {
        questionRo: 'Ce i-a dăruit Elena lui Diego ca mulțumire?',
        options: [
          'O pungă cu portocale',
          'Bani și o carte',
          'O franzelă crocantă și două prăjituri cu mere',
          'O fotografie semnată',
        ],
        correctIndex: 2,
        explanationRo: 'Elena i-a oferit «una barra de pan crujiente y dos pastelitos de manzana».',
      },
    ],
  },
  {
    id: 'guitarra-de-sevilla',
    level: 'B1',
    titleEs: 'La guitarra de Sevilla',
    titleRo: 'Chitara din Sevilla',
    summaryRo: 'O seară de vară într-o curte andaluză în care muzica leagă două generații.',
    coverTheme: 'music',
    imageUrl: COVER_IMAGES.music,
    readTimeMin: 5,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Un patio en silencio',
        textEs:
          'Al caer la tarde, el patio andaluz olía a jazmín y a tierra mojada. Los faroles de papel empezaban a iluminar los arcos blancos mientras el rumor de la fuente llenaba el silencio. Mateo miraba la antigua guitarra de su abuelo apoyada junto al agua, aunque llevaba años sin atreverse a tocarla.',
        translationRo:
          'La căderea serii, curtea andaluză mirosea a iasomie și a pământ umed. Felinarele de hârtie începeau să lumineze arcadele albe în timp ce murmurul fântânii umplea liniștea. Mateo privea chitara veche a bunicului său sprijinită lângă apă, deși nu mai îndrăznise să cânte la ea de ani buni.',
      },
      {
        pageNumber: 2,
        headingEs: 'El recuerdo de una melodía',
        textEs:
          'Su vecina Lucía se acercó con una silla de madera. —Siempre pensé que sabías tocar —comentó con curiosidad. Mateo suspiró: —Antes tocaba cada domingo con él, pero cuando me mudé, perdí la costumbre. Sin embargo, si afinamos las cuerdas, quizá recuerde la melodía que más le gustaba.',
        translationRo:
          'Vecina lui, Lucía, s-a apropiat cu un scaun de lemn. —Am crezut mereu că știi să cânți —a comentat ea cu curiozitate. Mateo a oftat: —Înainte cântam în fiecare duminică cu el, dar când m-am mutat, mi-am pierdut obiceiul. Totuși, dacă acordăm corzile, poate îmi amintesc melodia care îi plăcea cel mai mult.',
      },
      {
        pageNumber: 3,
        headingEs: 'Volver a empezar',
        textEs:
          'Al principio sus dedos dudaron sobre la madera cálida, pero poco a poco el ritmo volvió por sí solo. Pronto, otros vecinos salieron a sus balcones para escuchar en calma. Mateo comprendió que la música nunca desaparece del todo: solo espera el momento adecuado para sonar otra vez.',
        translationRo:
          'La început, degetele lui au ezitat pe lemnul cald, dar treptat ritmul a revenit de la sine. Curând, și alți vecini au ieșit la balcoane ca să asculte în liniște. Mateo a înțeles că muzica nu dispare niciodată cu totul: doar așteaptă momentul potrivit să sune din nou.',
      },
    ],
    vocab: {
      patio: { translation: 'curte interioară', partOfSpeech: 'substantiv' },
      olía: { translation: 'mirosea', partOfSpeech: 'verb', baseForm: 'oler' },
      jazmín: { translation: 'iasomie', partOfSpeech: 'substantiv' },
      faroles: { translation: 'felinare', partOfSpeech: 'substantiv' },
      arcos: { translation: 'arcade', partOfSpeech: 'substantiv' },
      fuente: { translation: 'fântână', partOfSpeech: 'substantiv' },
      abuelo: { translation: 'bunic', partOfSpeech: 'substantiv' },
      apoyada: { translation: 'sprijinită', partOfSpeech: 'adjectiv' },
      atreverse: { translation: 'a îndrăzni', partOfSpeech: 'verb' },
      suspiró: { translation: 'a oftat', partOfSpeech: 'verb', baseForm: 'suspirar' },
      costumbre: { translation: 'obicei', partOfSpeech: 'substantiv' },
      afinamos: { translation: 'acordăm', partOfSpeech: 'verb', baseForm: 'afinar' },
      cuerdas: { translation: 'corzi', partOfSpeech: 'substantiv' },
      dudaron: { translation: 'au ezitat', partOfSpeech: 'verb', baseForm: 'dudar' },
      madera: { translation: 'lemn', partOfSpeech: 'substantiv' },
      cálida: { translation: 'cald', partOfSpeech: 'adjectiv' },
      vecinos: { translation: 'vecini', partOfSpeech: 'substantiv' },
      comprendió: { translation: 'a înțeles', partOfSpeech: 'verb', baseForm: 'comprender' },
      desaparece: { translation: 'dispare', partOfSpeech: 'verb', baseForm: 'desaparecer' },
      adecuado: { translation: 'potrivit', partOfSpeech: 'adjectiv' },
    },
    questions: [
      {
        questionRo: 'De ce nu mai cânta Mateo la chitară?',
        options: [
          'Pentru că își pierduse obiceiul după ce s-a mutat',
          'Pentru că chitara era ruptă',
          'Pentru că vecinii se plângeau',
          'Pentru că prefera pianul',
        ],
        correctIndex: 0,
        explanationRo: 'El spune: «cuando me mudé, perdí la costumbre».',
      },
      {
        questionRo: 'Ce au făcut vecinii când Mateo a început să cânte?',
        options: [
          'Au plecat din curte',
          'Au ieșit la balcoane să asculte în liniște',
          'Au început să vorbească tare',
          'Au stins felinarele',
        ],
        correctIndex: 1,
        explanationRo: '«Otros vecinos salieron a sus balcones para escuchar en calma».',
      },
      {
        questionRo: 'Care este ideea principală de la finalul poveștii?',
        options: [
          'Chitara trebuie păstrată în muzeu',
          'Muzica nu dispare niciodată, doar așteaptă momentul potrivit',
          'Este mai bine să înveți un instrument nou',
          'Curțile din Sevilla sunt mereu zgomotoase',
        ],
        correctIndex: 1,
        explanationRo: 'Ultima frază transmite această reflecție frumoasă despre muzică.',
      },
    ],
  },
  {
    id: 'tren-hacia-granada',
    level: 'B2',
    titleEs: 'El tren hacia Granada',
    titleRo: 'Trenul spre Granada',
    summaryRo: 'O călătorie la apus printre măslini și o scrisoare uitată care schimbă cursul serii.',
    coverTheme: 'travel',
    imageUrl: COVER_IMAGES.travel,
    readTimeMin: 6,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Un paisaje teñido de rojo',
        textEs:
          'A través de la ventanilla del antiguo vagón, los olivares se extendían hasta donde alcanzaba la vista, iluminados por un atardecer rojizo. Clara contemplaba en silencio las torres lejanas de Granada, intentando decidir si habría tomado la decisión correcta al aceptar aquel nuevo empleo lejos de casa.',
        translationRo:
          'Prin fereastra vechiului vagon, livezile de măslini se întindeau cât vedeai cu ochii, luminate de un apus roșiatic. Clara contempla în tăcere turnurile îndepărtate ale Granadei, încercând să decidă dacă luase hotărârea corectă acceptând noul loc de muncă departe de casă.',
      },
      {
        pageNumber: 2,
        headingEs: 'El sobre sin remitente',
        textEs:
          'Justo cuando el revisor anunció la última parada, Clara advirtió un sobre doblado bajo el asiento contiguo. Al no ver a nadie cerca, dudó unos instantes antes de abrirlo. No contenía dinero, sino una postal antigua con un mensaje breve: «Quien se atreve a cambiar de rumbo descubre horizontes que ni siquiera había imaginado».',
        translationRo:
          'Chiar când controlorul a anunțat ultima oprire, Clara a observat un plic îndoit sub scaunul alăturat. Nevăzând pe nimeni prin preajmă, a ezitat câteva clipe înainte să-l deschidă. Nu conținea bani, ci o carte poștală veche cu un mesaj scurt: «Cel care îndrăznește să schimbe direcția descoperă orizonturi pe care nici nu le-ar fi imaginat».',
      },
      {
        pageNumber: 3,
        headingEs: 'Un nuevo comienzo',
        textEs:
          'Sonriendo ante aquella curiosa coincidencia, guardó la postal entre las páginas de su agenda. Tal vez el destino no enviara respuestas exactas, pero sí pequeños empujones cuando más hacían falta. Al bajar al andén, el aire fresco de la sierra le pareció el mejor augurio para el capítulo que estaba a punto de empezar.',
        translationRo:
          'Zâmbind la acea coincidență curioasă, a pus cartea poștală între paginile agendei. Poate că destinul nu trimitea răspunsuri exacte, ci mici impulsuri atunci când era cea mai mare nevoie. Când a coborât pe peron, aerul proaspăt al munților i s-a părut cel mai bun semn pentru capitolul care stătea să înceapă.',
      },
    ],
    vocab: {
      ventanilla: { translation: 'fereastră de tren / mașină', partOfSpeech: 'substantiv' },
      olivares: { translation: 'livezi de măslini', partOfSpeech: 'substantiv' },
      atardecer: { translation: 'apus', partOfSpeech: 'substantiv' },
      rojizo: { translation: 'roșiatic', partOfSpeech: 'adjectiv' },
      contemplaba: { translation: 'contempla / privea îndelung', partOfSpeech: 'verb', baseForm: 'contemplar' },
      lejanas: { translation: 'îndepărtate', partOfSpeech: 'adjectiv' },
      empleo: { translation: 'loc de muncă', partOfSpeech: 'substantiv' },
      revisor: { translation: 'controlor', partOfSpeech: 'substantiv' },
      advirtió: { translation: 'a observat', partOfSpeech: 'verb', baseForm: 'advertir' },
      sobre: { translation: 'plic', partOfSpeech: 'substantiv' },
      contiguo: { translation: 'alăturat', partOfSpeech: 'adjectiv' },
      remitente: { translation: 'expeditor', partOfSpeech: 'substantiv' },
      postal: { translation: 'carte poștală', partOfSpeech: 'substantiv' },
      rumbo: { translation: 'direcție / curs', partOfSpeech: 'substantiv' },
      empujones: { translation: 'impulsuri', partOfSpeech: 'substantiv' },
      andén: { translation: 'peron', partOfSpeech: 'substantiv' },
      augurio: { translation: 'semn / prevestire', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Ce gânduri avea Clara în timp ce privea pe fereastră?',
        options: [
          'Se întreba dacă a pierdut biletul',
          'Se gândea dacă a luat decizia corectă acceptând un job departe de casă',
          'Își dorea să se întoarcă imediat cu autobuzul',
          'Aștepta o rudă în vagonul restaurant',
        ],
        correctIndex: 1,
        explanationRo: 'Ea se întreba «si habría tomado la decisión correcta al aceptar aquel nuevo empleo».',
      },
      {
        questionRo: 'Ce se afla în plicul găsit sub scaun?',
        options: [
          'Un inel de argint',
          'O carte poștală veche cu un mesaj inspirațional',
          'O hartă a orașului',
          'Două bilete de cinema',
        ],
        correctIndex: 1,
        explanationRo: 'Plicul conținea o carte poștală veche despre curajul de a schimba direcția.',
      },
      {
        questionRo: 'Ce semnifică cuvântul «andén» în text?',
        options: ['Vagon', 'Bilet', 'Peron', 'Orizont'],
        correctIndex: 2,
        explanationRo: '«Al bajar al andén» înseamnă „când a coborât pe peron”.',
      },
    ],
  },
  {
    id: 'relojero-de-toledo',
    level: 'C1',
    titleEs: 'El relojero de Toledo',
    titleRo: 'Ceasornicarul din Toledo',
    summaryRo: 'Într-un atelier plin de rotițe de alamă și cărți vechi, un meșter explică adevărata valoare a răbdării.',
    coverTheme: 'mystery',
    imageUrl: COVER_IMAGES.mystery,
    readTimeMin: 6,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'El taller donde no corre el tiempo',
        textEs:
          'En lo alto de una callejuela empedrada de Toledo persistía un taller diminuto cuya existencia parecía haber sido olvidada por la prisa moderna. Un rayo de sol atravesaba el ventanal arqueado e iluminaba decenas de engranajes de latón alineados sobre la mesa de nogal, junto a volúmenes encuadernados en piel carmesí.',
        translationRo:
          'În vârful unei străduțe pietruite din Toledo rezista un atelier minuscul a cărui existență părea să fi fost uitată de graba modernă. O rază de soare străbătea fereastra arcuită și lumina zeci de rotițe din alamă aliniate pe masa de nuc, alături de volume legate în piele stacojie.',
      },
      {
        pageNumber: 2,
        headingEs: 'La pieza irreemplazable',
        textEs:
          'Aquel jueves entró un joven impaciente que pretendía reparar el reloj heredado de su padre en menos de una hora. Don Álvaro ajustó sus gafas sin inmutarse y lo observó con serenidad. —Joven —le respondió—, los mecanismos delicados no obedecen a nuestra urgencia; quien fuerza una rueda diminuta acaba rompiendo el equilibrio entero.',
        translationRo:
          'În acea joi a intrat un tânăr nerăbdător care pretindea să repare ceasul moștenit de la tatăl său în mai puțin de o oră. Don Álvaro și-a potrivit ochelarii fără să se tulbure și l-a privit cu seninătate. —Tinere —i-a răspuns—, mecanismele delicate nu se supun urgenței noastre; cel care forțează o rotiță minusculă sfârșește prin a strica întregul echilibru.',
      },
      {
        pageNumber: 3,
        headingEs: 'La cadencia exacta',
        textEs:
          'Desconcertado al principio, el visitante acabó guardando su teléfono y sentándose en silencio mientras el maestro trabajaba con pulso firme. Al caer la tarde, un tictac limpio y nítido volvió a resonar en la estancia. El joven comprendió entonces que no solo había recuperado un reloj, sino el arte olvidado de esperar.',
        translationRo:
          'Descumpănit la început, vizitatorul a sfârșit prin a-și pune telefonul deoparte și a se așeza în tăcere în timp ce maestrul lucra cu mână sigură. La lăsarea serii, un ticăit clar și limpede a răsunat din nou în încăpere. Tânărul a înțeles atunci că nu recuperase doar un ceas, ci și arta uitată de a aștepta.',
      },
    ],
    vocab: {
      callejuela: { translation: 'străduță îngustă', partOfSpeech: 'substantiv' },
      empedrada: { translation: 'pietruită', partOfSpeech: 'adjectiv' },
      persistía: { translation: 'rezista / persista', partOfSpeech: 'verb', baseForm: 'persistir' },
      prisa: { translation: 'grabă', partOfSpeech: 'substantiv' },
      engranajes: { translation: 'angrenaje / rotițe', partOfSpeech: 'substantiv' },
      latón: { translation: 'alamă', partOfSpeech: 'substantiv' },
      nogal: { translation: 'nuc (lemn)', partOfSpeech: 'substantiv' },
      carmesí: { translation: 'stacojiu / roșu intens', partOfSpeech: 'adjectiv' },
      heredado: { translation: 'moștenit', partOfSpeech: 'adjectiv' },
      inmutarse: { translation: 'a se tulbura / a clipi', partOfSpeech: 'verb' },
      serenidad: { translation: 'seninătate', partOfSpeech: 'substantiv' },
      urgencia: { translation: 'urgență / grabă', partOfSpeech: 'substantiv' },
      equilibrio: { translation: 'echilibru', partOfSpeech: 'substantiv' },
      desconcertado: { translation: 'descumpănit', partOfSpeech: 'adjectiv' },
      nítido: { translation: 'clar / limpede', partOfSpeech: 'adjectiv' },
      estancia: { translation: 'încăpere', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Cum a reacționat Don Álvaro la graba tânărului?',
        options: [
          'L-a refuzat politicos și l-a trimis acasă',
          'A rămas calm și i-a explicat că mecanismele delicate nu se supun grabei',
          'A reparat ceasul în cinci minute',
          'I-a cerut dublu prețul pentru urgență',
        ],
        correctIndex: 1,
        explanationRo: 'Meșterul nu s-a tulburat și i-a reamintit că graba distruge echilibrul.',
      },
      {
        questionRo: 'Ce înseamnă expresia «sin inmutarse»?',
        options: [
          'Fără să audă',
          'Fără să se tulbure / fără să își piardă calmul',
          'Fără să plătească',
          'Fără ochelari',
        ],
        correctIndex: 1,
        explanationRo: 'Este o expresie avansată care descrie păstrarea calmului deplin.',
      },
      {
        questionRo: 'Ce a redescoperit tânărul la sfârșitul vizitei?',
        options: [
          'O carte pierdută din bibliotecă',
          'Arta uitată de a aștepta',
          'Un nou loc de muncă',
          'O prietenă veche din Toledo',
        ],
        correctIndex: 1,
        explanationRo: '«No solo había recuperado un reloj, sino el arte olvidado de esperar».',
      },
    ],
  },
  ...EXTRA_CURATED_STORIES,
];
