import { Story } from '../types';

export const EXTRA_CURATED_STORIES: Story[] = [
  // A1 — #1
  {
    id: 'el-gato-del-parque',
    level: 'A1',
    titleEs: 'El gato naranja del parque',
    titleRo: 'Motanul portocaliu din parc',
    summaryRo: 'Un motan jucăuș îl urmărește pe Mateo în drum spre școală și descoperă un sandviș cu șuncă.',
    coverTheme: 'general',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c1/Six_weeks_old_cat_%28aka%29.jpg/1280px-Six_weeks_old_cat_%28aka%29.jpg',
    readTimeMin: 3,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Un encuentro en el camino',
        textEs:
          'Cada lunes, Mateo va al parque verde cerca de su casa. Lleva una mochila azul y un bocadillo de jamón para el almuerzo. Un gato naranja y gordo duerme debajo de un árbol grande. Cuando Mateo abre la cremallera, el gato abre un ojo.',
        translationRo:
          'În fiecare luni, Mateo merge în parcul verde de lângă casa lui. Poartă un rucsac albastru și un sandviș cu șuncă pentru prânz. Un motan portocaliu și dolofan doarme sub un copac mare. Când Mateo deschide fermoarul, motanul deschide un ochi.',
      },
      {
        pageNumber: 2,
        headingEs: 'Un amigo muy listo',
        textEs:
          'El gato camina detrás de Mateo sin hacer ruido. Cuando Mateo se sienta en un banco de madera, el gato salta a su lado y dice «miau» muy bajito. Mateo se ríe: —Tienes hambre, ¿verdad? Toma un trozo pequeño de pan.',
        translationRo:
          'Motanul merge în spatele lui Mateo fără să facă zgomot. Când Mateo se așază pe o bancă de lemn, motanul sare lângă el și spune „miau” foarte încet. Mateo râde: —Îți este foame, nu-i așa? Ia o bucățică mică de pâine.',
      },
      {
        pageNumber: 3,
        headingEs: 'La cita de los lunes',
        textEs:
          'El gato come feliz y limpia su nariz blanca. Después, se acuesta al sol y empieza a ronronear. Ahora, todos los lunes Mateo lleva dos trozos de comida: uno para él y otro para su nuevo amigo del parque.',
        translationRo:
          'Motanul mănâncă fericit și își curăță nasul alb. Apoi, se întinde la soare și începe să toarcă. Acum, în fiecare luni, Mateo ia două porții de mâncare: una pentru el și alta pentru noul lui prieten din parc.',
      },
    ],
    vocab: {
      lunes: { translation: 'luni', standardTranslation: 'luni', partOfSpeech: 'substantiv' },
      parque: { translation: 'parc', standardTranslation: 'parc', partOfSpeech: 'substantiv' },
      bocadillo: { translation: 'sandviș', standardTranslation: 'sandviș, gustare', partOfSpeech: 'substantiv' },
      jamón: { translation: 'șuncă', standardTranslation: 'șuncă', partOfSpeech: 'substantiv' },
      almuerzo: { translation: 'prânz', standardTranslation: 'prânz, masă de prânz', partOfSpeech: 'substantiv' },
      naranja: { translation: 'portocaliu', standardTranslation: 'portocaliu, portocală', partOfSpeech: 'adjectiv' },
      duerme: { translation: 'doarme', standardTranslation: 'a dormi', partOfSpeech: 'verb', baseForm: 'dormir' },
      árbol: { translation: 'copac', standardTranslation: 'copac, arbore', partOfSpeech: 'substantiv' },
      cremallera: { translation: 'fermoar', standardTranslation: 'fermoar', partOfSpeech: 'substantiv' },
      banco: { translation: 'bancă', standardTranslation: 'bancă, banc', partOfSpeech: 'substantiv' },
      madera: { translation: 'lemn', standardTranslation: 'lemn', partOfSpeech: 'substantiv' },
      ruido: { translation: 'zgomot', standardTranslation: 'zgomot', partOfSpeech: 'substantiv' },
      hambre: { translation: 'foame', standardTranslation: 'foame', partOfSpeech: 'substantiv' },
      trozo: { translation: 'bucată', standardTranslation: 'bucată, fragment', partOfSpeech: 'substantiv' },
      ronronear: { translation: 'a toarce', standardTranslation: 'a toarce', partOfSpeech: 'verb' },
    },
    questions: [
      {
        questionRo: 'Ce fel de sandviș are Mateo în rucsac?',
        options: ['Cu brânză', 'Cu șuncă', 'Cu pește', 'Cu ou'],
        correctIndex: 1,
        explanationRo: 'Textul spune: «Lleva una mochila azul y un bocadillo de jamón».',
      },
      {
        questionRo: 'Unde dormea motanul la început?',
        options: ['Pe o bancă', 'Lângă ușă', 'Sub un copac mare', 'Pe mașină'],
        correctIndex: 2,
        explanationRo: '«Un gato naranja y gordo duerme debajo de un árbol grande».',
      },
      {
        questionRo: 'Ce decide Mateo să facă în fiecare luni după aceea?',
        options: [
          'Să meargă pe altă stradă',
          'Să ia două porții de mâncare',
          'Să aducă o minge roșie',
          'Să citească o revistă',
        ],
        correctIndex: 1,
        explanationRo: 'Mateo aduce mâncare atât pentru el, cât și pentru motanul din parc.',
      },
    ],
  },

  // A1 — #2
  {
    id: 'paseo-por-el-retiro',
    level: 'A1',
    titleEs: 'Un paseo por el Retiro',
    titleRo: 'O plimbare prin parcul Retiro',
    summaryRo: 'Ana și bunicul ei vizitează Palatul de Cristal din Madrid și fotografiază rațele de pe lac.',
    coverTheme: 'travel',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Palacio_de_Cristal%2C_Parque_del_Retiro%2C_Madrid%2C_Espa%C3%B1a%2C_2017-05-18%2C_DD_24.jpg/1280px-Palacio_de_Cristal%2C_Parque_del_Retiro%2C_Madrid%2C_Espa%C3%B1a%2C_2017-05-18%2C_DD_24.jpg',
    readTimeMin: 3,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Un edificio de luz',
        textEs:
          'El domingo por la tarde, Ana visita el parque del Retiro con su abuelo Luis. Caminan juntos hasta un edificio enorme hecho de hierro y cristal. El sol brilla en el agua del lago y las paredes parecen un espejo gigante.',
        translationRo:
          'Duminică după-amiază, Ana vizitează parcul Retiro cu bunicul ei, Luis. Ei merg împreună până la o clădire enormă făcută din fier și sticlă. Soarele strălucește pe apa lacului, iar pereții par o oglindă uriașă.',
      },
      {
        pageNumber: 2,
        headingEs: 'Los patos del lago',
        textEs:
          'Delante del Palacio de Cristal hay muchos patos y dos tortugas pequeñas. Ana toma su cámara y hace tres fotos bonitas. El abuelo cuenta una historia divertida: —Cuando yo era niño, aquí no había teléfonos, solo postales de papel.',
        translationRo:
          'În fața Palatului de Cristal sunt multe rațe și două broaște țestoase mici. Ana își ia aparatul foto și face trei poze frumoase. Bunicul spune o poveste amuzantă: —Când eram copil, aici nu existau telefoane, doar cărți poștale din hârtie.',
      },
      {
        pageNumber: 3,
        headingEs: 'Helado de limón',
        textEs:
          'Antes de volver a casa, compran un helado de limón en un quiosco. Se sientan a la sombra y escuchan a un músico tocar la guitarra. Ana guarda las fotos en un álbum: ese domingo es su recuerdo favorito del verano.',
        translationRo:
          'Înainte de a se întoarce acasă, cumpără o înghețată de lămâie de la un chioșc. Se așază la umbră și ascultă un muzician care cântă la chitară. Ana păstrează pozele într-un album: acea duminică este amintirea ei preferată din vară.',
      },
    ],
    vocab: {
      paseo: { translation: 'plimbare', standardTranslation: 'plimbare', partOfSpeech: 'substantiv' },
      abuelo: { translation: 'bunic', standardTranslation: 'bunic', partOfSpeech: 'substantiv' },
      edificio: { translation: 'clădire', standardTranslation: 'clădire', partOfSpeech: 'substantiv' },
      hierro: { translation: 'fier', standardTranslation: 'fier', partOfSpeech: 'substantiv' },
      cristal: { translation: 'sticlă / cristal', standardTranslation: 'cristal, sticlă', partOfSpeech: 'substantiv' },
      espejo: { translation: 'oglindă', standardTranslation: 'oglindă', partOfSpeech: 'substantiv' },
      patos: { translation: 'rațe', standardTranslation: 'rață', partOfSpeech: 'substantiv', baseForm: 'pato' },
      tortugas: { translation: 'broaște țestoase', standardTranslation: 'broască țestoasă', partOfSpeech: 'substantiv', baseForm: 'tortuga' },
      postales: { translation: 'cărți poștale', standardTranslation: 'carte poștală', partOfSpeech: 'substantiv', baseForm: 'postal' },
      helado: { translation: 'înghețată', standardTranslation: 'înghețată', partOfSpeech: 'substantiv' },
      limón: { translation: 'lămâie', standardTranslation: 'lămâie', partOfSpeech: 'substantiv' },
      sombra: { translation: 'umbră', standardTranslation: 'umbră', partOfSpeech: 'substantiv' },
      guitarra: { translation: 'chitară', standardTranslation: 'chitară', partOfSpeech: 'substantiv' },
      recuerdo: { translation: 'amintire', standardTranslation: 'amintire, suvenir', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Din ce este construit Palatul de Cristal?',
        options: ['Din lemn și piatră', 'Din fier și sticlă', 'Din marmură albă', 'Din cărămidă roșie'],
        correctIndex: 1,
        explanationRo: 'Textul menționează: «un edificio enorme hecho de hierro y cristal».',
      },
      {
        questionRo: 'Ce animale văd Ana și bunicul lângă lac?',
        options: ['Lebede și câini', 'Pești mari', 'Rațe și două broaște țestoase mici', 'Pisici și porumbei'],
        correctIndex: 2,
        explanationRo: '«Hay muchos patos y dos tortugas pequeñas».',
      },
      {
        questionRo: 'Ce aromă are înghețata pe care o cumpără?',
        options: ['Ciocolată', 'Căpșuni', 'Vanilie', 'Lămâie'],
        correctIndex: 3,
        explanationRo: '«Compran un helado de limón en un quiosco».',
      },
    ],
  },

  // A2 — #3
  {
    id: 'la-paella-del-domingo',
    level: 'A2',
    titleEs: 'La paella del domingo',
    titleRo: 'Paella de duminică',
    summaryRo: 'Doi veri încearcă să gătească paella după rețeta bunicii din Valencia și învață secretul orezului perfect.',
    coverTheme: 'market',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Paella%2C_el_popular_arroz_valenciano.jpg/1280px-Paella%2C_el_popular_arroz_valenciano.jpg',
    readTimeMin: 4,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'La receta secreta',
        textEs:
          'El domingo pasado, Clara y su primo Hugo decidieron preparar una paella valenciana para toda la familia. Buscaron la libreta amarilla de la abuela y leyeron la lista de ingredientes: arroz redondo, judías verdes, pollo, aceite de oliva y un poco de azafrán. Todo parecía muy sencillo al principio.',
        translationRo:
          'Duminica trecută, Clara și vărul ei, Hugo, au hotărât să pregătească o paella valenciană pentru toată familia. Au căutat carnețelul galben al bunicii și au citit lista de ingrediente: orez rotund, fasole verde, pui, ulei de măsline și puțin șofran. Totul părea foarte simplu la început.',
      },
      {
        pageNumber: 2,
        headingEs: 'Un pequeño desastre',
        textEs:
          'Hugo puso el fuego demasiado alto y olvidó vigilar el reloj mientras contestaba un mensaje. De pronto, la cocina olía a humo y Clara gritó: —¡Cuidado, se va a quemar el arroz! Rápidamente bajaron el fuego, añadieron un vaso de caldo caliente y respiraron aliviados.',
        translationRo:
          'Hugo a dat focul prea tare și a uitat să verifice ceasul în timp ce răspundea la un mesaj. Deodată, bucătăria mirosea a fum și Clara a strigat: —Atenție, o să se ardă orezul! Au dat repede focul mai mic, au adăugat un pahar de supă fierbinte și au răsuflat ușurați.',
      },
      {
        pageNumber: 3,
        headingEs: 'El famoso socarrat',
        textEs:
          'Cuando la abuela llegó a la mesa, probó una cucharada y sonrió sorprendida. La capa del fondo estaba dorada y crujiente. —¡Habéis conseguido el socarrat perfecto! —dijo orgullosa. Clara y Hugo se miraron en silencio y decidieron no contar el susto del principio.',
        translationRo:
          'Când bunica a ajuns la masă, a gustat o lingură și a zâmbit surprinsă. Stratul de pe fund era auriu și crocant. —Ați obținut socarrat-ul perfect! —a spus ea mândră. Clara și Hugo s-au privit în tăcere și au decis să nu povestească sperietura de la început.',
      },
    ],
    vocab: {
      primo: { translation: 'văr', standardTranslation: 'văr', partOfSpeech: 'substantiv' },
      libreta: { translation: 'carnețel', standardTranslation: 'carnețel, caiet', partOfSpeech: 'substantiv' },
      arroz: { translation: 'orez', standardTranslation: 'orez', partOfSpeech: 'substantiv' },
      azafrán: { translation: 'șofran', standardTranslation: 'șofran', partOfSpeech: 'substantiv' },
      sencillo: { translation: 'simplu', standardTranslation: 'simplu, ușor', partOfSpeech: 'adjectiv' },
      olvidó: { translation: 'a uitat', standardTranslation: 'a uita', partOfSpeech: 'verb', baseForm: 'olvidar' },
      olía: { translation: 'mirosea', standardTranslation: 'a mirosi', partOfSpeech: 'verb', baseForm: 'oler' },
      humo: { translation: 'fum', standardTranslation: 'fum', partOfSpeech: 'substantiv' },
      quemar: { translation: 'a arde', standardTranslation: 'a arde', partOfSpeech: 'verb' },
      caldo: { translation: 'supă / zeamă', standardTranslation: 'supă, zeamă', partOfSpeech: 'substantiv' },
      aliviados: { translation: 'ușurați', standardTranslation: 'ușurat, liniștit', partOfSpeech: 'adjectiv', baseForm: 'aliviado' },
      crujiente: { translation: 'crocant', standardTranslation: 'crocant', partOfSpeech: 'adjectiv' },
      orgullosa: { translation: 'mândră', standardTranslation: 'mândru', partOfSpeech: 'adjectiv' },
      susto: { translation: 'sperietură', standardTranslation: 'sperietură', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'De ce s-a umplut bucătăria de miros de fum?',
        options: [
          'Au uitat să pună ulei',
          'Hugo a dat focul prea tare și a răspuns la un mesaj',
          'Nu au folosit șofran',
          'S-a stricat aragazul',
        ],
        correctIndex: 1,
        explanationRo: '«Hugo puso el fuego demasiado alto y olvidó vigilar el reloj mientras contestaba un mensaje».',
      },
      {
        questionRo: 'Ce au adăugat repede în tigaie ca să salveze orezul?',
        options: ['Apă rece', 'Un pahar de supă fierbinte', 'Suc de lămâie', 'Smântână'],
        correctIndex: 1,
        explanationRo: '«Añadieron un vaso de caldo caliente».',
      },
      {
        questionRo: 'Cum a reacționat bunica când a gustat paella?',
        options: [
          'S-a supărat că e prea sărată',
          'A crezut că au comandat-o',
          'A fost încântată că au obținut socarrat-ul perfect',
          'A cerut sare și piper',
        ],
        correctIndex: 2,
        explanationRo: 'Bunica a spus mândră: «¡Habéis conseguido el socarrat perfecto!».',
      },
    ],
  },

  // A2 — #4
  {
    id: 'churros-en-la-nieve',
    level: 'A2',
    titleEs: 'Churros en la mañana fría',
    titleRo: 'Churros într-o dimineață rece',
    summaryRo: 'O pană de curent la micul dejun transformă o dimineață geroasă din Madrid într-o amintire caldă cu ciocolată.',
    coverTheme: 'cafe',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Churros_with_dark_chocolate_dip.jpg/1280px-Churros_with_dark_chocolate_dip.jpg',
    readTimeMin: 4,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Sin luz en el barrio',
        textEs:
          'Aquella mañana de enero hacía muchísimo frío en Madrid. Cuando Marcos encendió la cafetera, todas las luces del piso se apagaron de golpe. Salió al balcón con su bufanda gris y vio que todo el barrio estaba a oscuras y cubierto de una fina capa de nieve.',
        translationRo:
          'În acea dimineață de ianuarie era foarte frig în Madrid. Când Marcos a pornit cafetiera, toate luminile din apartament s-au stins brusc. A ieșit pe balcon cu fularul lui gri și a văzut că tot cartierul era în întuneric și acoperit de un strat subțire de zăpadă.',
      },
      {
        pageNumber: 2,
        headingEs: 'La chocolatería abierta',
        textEs:
          'Casi todas las tiendas estaban cerradas, pero en una esquina brillaban dos velas pequeñas. Era la vieja chocolatería del señor Tomás, que trabajaba con cocina de gas. El aroma dulce del chocolate espeso llegaba hasta la acera y guiaba a los vecinos frioleros.',
        translationRo:
          'Aproape toate magazinele erau închise, dar la un colț străluceau două lumânări mici. Era vechea ciocolaterie a domnului Tomás, care gătea la aragaz pe gaz. Aroma dulce a ciocolatei groase ajungea până pe trotuar și îi ghida pe vecinii friguroși.',
      },
      {
        pageNumber: 3,
        headingEs: 'Conversaciones a la luz de las velas',
        textEs:
          'Dentro, nadie miraba el móvil porque había poca batería. Todos compartían mesas y hablaban mientras mojaban churros recién hechos en tazas enormes de chocolate caliente. Cuando volvió la electricidad, Marcos deseó en secreto que el apagón durara diez minutos más.',
        translationRo:
          'Înăuntru, nimeni nu se uita la telefon pentru că mai era puțină baterie. Toți împărțeau mesele și povesteau în timp ce înmuiau churros proaspăt făcuți în căni uriașe cu ciocolată caldă. Când a revenit curentul, Marcos și-a dorit în secret ca pana să mai dureze zece minute.',
      },
    ],
    vocab: {
      encendió: { translation: 'a aprins / a pornit', standardTranslation: 'a aprinde, a porni', partOfSpeech: 'verb', baseForm: 'encender' },
      apagaron: { translation: 's-au stins', standardTranslation: 'a stinge', partOfSpeech: 'verb', baseForm: 'apagar' },
      bufanda: { translation: 'fular', standardTranslation: 'fular, eșarfă', partOfSpeech: 'substantiv' },
      nieve: { translation: 'zăpadă', standardTranslation: 'zăpadă', partOfSpeech: 'substantiv' },
      velas: { translation: 'lumânări', standardTranslation: 'lumânare', partOfSpeech: 'substantiv', baseForm: 'vela' },
      espeso: { translation: 'gros / dens', standardTranslation: 'gros, dens', partOfSpeech: 'adjectiv' },
      acera: { translation: 'trotuar', standardTranslation: 'trotuar', partOfSpeech: 'substantiv' },
      vecinos: { translation: 'vecini', standardTranslation: 'vecin', partOfSpeech: 'substantiv', baseForm: 'vecino' },
      mojaban: { translation: 'înmuiau', standardTranslation: 'a înmuia, a uda', partOfSpeech: 'verb', baseForm: 'mojar' },
      apagón: { translation: 'pană de curent', standardTranslation: 'pană de curent', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Ce s-a întâmplat când Marcos a pornit cafetiera?',
        options: [
          'S-a vărsat cafeaua',
          'S-au stins toate luminile din apartament și cartier',
          'A sunat telefonul',
          'A intrat un câine',
        ],
        correctIndex: 1,
        explanationRo: '«Todas las luces del piso se apagaron de golpe» și tot cartierul era în întuneric.',
      },
      {
        questionRo: 'Cum putea funcționa ciocolateria domnului Tomás fără curent?',
        options: [
          'Avea panouri solare',
          'Folosea bucătărie pe gaz',
          'Avea generator uriaș',
          'Vindea doar produse reci',
        ],
        correctIndex: 1,
        explanationRo: '«Trabajaba con cocina de gas».',
      },
      {
        questionRo: 'De ce nu se uita nimeni la telefon înăuntru?',
        options: [
          'Era interzis',
          'Nu era semnal Wi-Fi',
          'Avea toată lumea baterie puțină și oamenii preferau să vorbească',
          'Telefoanele erau stricate',
        ],
        correctIndex: 2,
        explanationRo: '«Nadie miraba el móvil porque había poca batería».',
      },
    ],
  },

  // B1 — #5
  {
    id: 'el-faro-de-finisterre',
    level: 'B1',
    titleEs: 'El faro del fin del mundo',
    titleRo: 'Farul de la capătul lumii',
    summaryRo: 'Pe stâncile vântoase ale Galiciei, Elena află de ce vechiul far continuă să fie un simbol pentru călători.',
    coverTheme: 'travel',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Faro%2C_Chipiona%2C_Espa%C3%B1a%2C_2015-12-08%2C_DD_16-18_HDR.JPG/1280px-Faro%2C_Chipiona%2C_Espa%C3%B1a%2C_2015-12-08%2C_DD_16-18_HDR.JPG',
    readTimeMin: 4,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Donde acaba la tierra',
        textEs:
          'Durante siglos, los viajeros creyeron que en el cabo de Finisterre terminaba el mundo conocido. Cuando Elena llegó tras tres días caminando bajo la lluvia gallega, el viento atlántico le despeinó el pelo y el olor salado del océano la dejó sin palabras.',
        translationRo:
          'Timp de secole, călătorii au crezut că la capul Finisterre se termina lumea cunoscută. Când Elena a ajuns după trei zile de mers prin ploaia galiciană, vântul atlantic i-a răvășit părul, iar mirosul sărat al oceanului a lăsat-o fără cuvinte.',
      },
      {
        pageNumber: 2,
        headingEs: 'La historia del farero',
        textEs:
          'Cerca de la torre blanca conoció a Ramón, un pescador jubilado que pasaba las tardes mirando las olas. —Mi padre cuidó este faro durante cuarenta años —le contó—. Aunque hoy todo funciona con sistemas automáticos, la luz sigue ayudando a los barcos cuando la niebla lo cubre todo.',
        translationRo:
          'Lângă turnul alb l-a cunoscut pe Ramón, un pescar pensionar care își petrecea după-amiezile privind valurile. —Tatăl meu a îngrijit acest far timp de patruzeci de ani —i-a povestit el—. Deși astăzi totul funcționează cu sisteme automate, lumina continuă să ajute bărcile când ceața acoperă totul.',
      },
      {
        pageNumber: 3,
        headingEs: 'El primer paso del regreso',
        textEs:
          'Mientras el sol desaparecía entre las nubes doradas, Elena entendió algo valioso. Había viajado hasta allí buscando un final, pero frente al horizonte infinito sintió que acababa de encontrar un comienzo. Anotó la fecha en su diario y sonrió hacia el mar.',
        translationRo:
          'În timp ce soarele dispărea printre norii aurii, Elena a înțeles ceva valoros. Călătorise până acolo căutând un final, dar în fața orizontului infinit a simțit că tocmai găsise un început. A notat data în jurnal și a zâmbit spre mare.',
      },
    ],
    vocab: {
      cabo: { translation: 'cap (geografic)', standardTranslation: 'cap, promontoriu', partOfSpeech: 'substantiv' },
      despeinó: { translation: 'i-a răvășit părul', standardTranslation: 'a ciufuli, a răvăși', partOfSpeech: 'verb', baseForm: 'despeinar' },
      salado: { translation: 'sărat', standardTranslation: 'sărat', partOfSpeech: 'adjectiv' },
      jubilado: { translation: 'pensionar', standardTranslation: 'pensionar, retras', partOfSpeech: 'adjectiv' },
      olas: { translation: 'valuri', standardTranslation: 'val', partOfSpeech: 'substantiv', baseForm: 'ola' },
      faro: { translation: 'far', standardTranslation: 'far', partOfSpeech: 'substantiv' },
      niebla: { translation: 'ceață', standardTranslation: 'ceață', partOfSpeech: 'substantiv' },
      valioso: { translation: 'valoros', standardTranslation: 'valoros, prețios', partOfSpeech: 'adjectiv' },
      horizonte: { translation: 'orizont', standardTranslation: 'orizont', partOfSpeech: 'substantiv' },
      comienzo: { translation: 'început', standardTranslation: 'început', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Ce au crezut călătorii timp de secole despre capul Finisterre?',
        options: [
          'Că acolo începe deșertul',
          'Că acolo se termină lumea cunoscută',
          'Că nu există vânt',
          'Că este o insulă mică',
        ],
        correctIndex: 1,
        explanationRo: '«Durante siglos, los viajeros creyeron que en el cabo de Finisterre terminaba el mundo conocido».',
      },
      {
        questionRo: 'Cine a îngrijit farul timp de patruzeci de ani?',
        options: ['Elena', 'Tatăl lui Ramón', 'Un navigator străin', 'Un profesor'],
        correctIndex: 1,
        explanationRo: 'Ramón povestește: «Mi padre cuidó este faro durante cuarenta años».',
      },
      {
        questionRo: 'Ce realizează Elena la apus?',
        options: [
          'Că a pierdut trenul',
          'Că nu-i place oceanul',
          'Că a găsit un început, nu un final',
          'Că trebuie să se întoarcă alergând',
        ],
        correctIndex: 2,
        explanationRo: 'Elena simte că în locul unui final a descoperit un nou început.',
      },
    ],
  },

  // B1 — #6
  {
    id: 'la-carta-en-la-botella',
    level: 'B1',
    titleEs: 'La carta en la botella',
    titleRo: 'Scrisoarea din sticlă',
    summaryRo: 'Pe un golf liniștit de pe Costa Brava, doi frați descoperă un mesaj scris cu zece ani în urmă.',
    coverTheme: 'mystery',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Cala_Llambards_-_panoramio_%281%29.jpg/1280px-Cala_Llambards_-_panoramio_%281%29.jpg',
    readTimeMin: 4,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Un brillo entre las rocas',
        textEs:
          'Al amanecer, cuando todavía no había turistas en la cala, Tomás y su hermana Lucía recogían conchas junto al agua cristalina. Entre dos piedras planas brillaba una botella verde cerrada con un tapón de corcho antiguo. Dentro había un papel enrollado y atado con un hilo rojo.',
        translationRo:
          'În zori, când încă nu erau turiști în golfuleț, Tomás și sora lui, Lucía, strângeau scoici lângă apa cristalină. Între două pietre plate strălucea o sticlă verde închisă cu un dop vechi de plută. Înăuntru se afla o hârtie rulată și legată cu o ață roșie.',
      },
      {
        pageNumber: 2,
        headingEs: 'Una promesa del pasado',
        textEs:
          'Con mucho cuidado sacaron la nota y leyeron la letra azul, un poco borrosa por el tiempo: «Si encuentras esta carta, recuerda celebrar las cosas pequeñas. Hoy, en julio de 2016, prometí aprender a tocar el piano antes de cumplir treinta años. —Nuria».',
        translationRo:
          'Cu mare grijă au scos bilețelul și au citit scrisul albastru, puțin șters de timp: «Dacă găsești această scrisoare, amintește-ți să sărbătorești lucrurile mici. Astăzi, în iulie 2016, am promis să învăț să cânt la pian înainte să împlinesc treizeci de ani. —Nuria».',
      },
      {
        pageNumber: 3,
        headingEs: 'Otra nota para el futuro',
        textEs:
          'Lucía guardó el mensaje original en su cuaderno, porque creyó que el mar había devuelto una señal muy especial. Luego escribió su propia promesa en una hoja limpia y añadió la fecha actual: esperaba que algún día Nuria supiera que su botella había cruzado el tiempo.',
        translationRo:
          'Lucía a păstrat mesajul original în caietul ei, fiindcă a crezut că marea îi trimisese un semn deosebit. Apoi și-a scris propria promisiune pe o foaie curată și a adăugat data de azi: spera ca într-o zi Nuria să afle că sticla ei a traversat timpul.',
      },
    ],
    vocab: {
      amanecer: { translation: 'zori / răsărit', standardTranslation: 'zori, răsărit', partOfSpeech: 'substantiv' },
      cala: { translation: 'golfuleț', standardTranslation: 'golf mic, golfuleț', partOfSpeech: 'substantiv' },
      conchas: { translation: 'scoici', standardTranslation: 'scoică', partOfSpeech: 'substantiv', baseForm: 'concha' },
      corcho: { translation: 'plută', standardTranslation: 'plută, dop de plută', partOfSpeech: 'substantiv' },
      enrollado: { translation: 'rulat', standardTranslation: 'rulat, înfășurat', partOfSpeech: 'adjectiv' },
      borrosa: { translation: 'ștearsă / neclară', standardTranslation: 'șters, neclar', partOfSpeech: 'adjectiv' },
      prometí: { translation: 'am promis', standardTranslation: 'a promite', partOfSpeech: 'verb', baseForm: 'prometer' },
      cuaderno: { translation: 'caiet', standardTranslation: 'caiet', partOfSpeech: 'substantiv' },
      devuelto: { translation: 'returnat / întors', standardTranslation: 'a returna, a înapoia', partOfSpeech: 'verb', baseForm: 'devolver' },
      señal: { translation: 'semn', standardTranslation: 'semn, semnal', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Cum era închisă sticla verde găsită între pietre?',
        options: ['Cu un capac de metal', 'Cu un dop vechi de plută', 'Nu avea capac', 'Cu ceară neagră'],
        correctIndex: 1,
        explanationRo: '«Cerrada con un tapón de corcho antiguo».',
      },
      {
        questionRo: 'Ce promisiune a scris Nuria în 2016?',
        options: [
          'Să construiască o barcă',
          'Să învețe să cânte la pian înainte de 30 de ani',
          'Să călătorească în Asia',
          'Să scrie un roman',
        ],
        correctIndex: 1,
        explanationRo: '«Prometí aprender a tocar el piano antes de cumplir treinta años».',
      },
      {
        questionRo: 'Ce face Lucía după ce citește scrisoarea?',
        options: [
          'O aruncă în coș',
          'O lasă exact unde era',
          'Păstrează mesajul și își scrie propria promisiune',
          'Pleacă imediat acasă',
        ],
        correctIndex: 2,
        explanationRo: 'Lucía păstrează mesajul în caiet și scrie o nouă promisiune pentru viitor.',
      },
    ],
  },

  // B2 — #7
  {
    id: 'la-plaza-de-la-lluvia',
    level: 'B2',
    titleEs: 'La plaza bajo la lluvia',
    titleRo: 'Piața sub ploaie',
    summaryRo: 'O seară ploioasă în Plaza Mayor din Salamanca îi aduce față în față pe doi arhitecți care au lucrat la același concurs.',
    coverTheme: 'music',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/4570-Plaza_Mayor_de_Salamanca._%2819859546092%29.jpg/1280px-4570-Plaza_Mayor_de_Salamanca._%2819859546092%29.jpg',
    readTimeMin: 5,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Piedra dorada y reflejos',
        textEs:
          'Cuando comenzó a llover sobre la Plaza Mayor de Salamanca, la piedra dorada adquirió un brillo casi cinematográfico. Bajo los soportales se refugiaron estudiantes, músicos callejeros y dos arquitectos que, sin saberlo, habían enviado propuestas rivales al mismo concurso cultural.',
        translationRo:
          'Când a început să plouă peste Plaza Mayor din Salamanca, piatra aurie a căpătat o strălucire aproape cinematografică. Sub arcade s-au adăpostit studenți, muzicieni stradali și doi arhitecți care, fără să știe, trimiseseră propuneri rivale la același concurs cultural.',
      },
      {
        pageNumber: 2,
        headingEs: 'Un malentendido productivo',
        textEs:
          'Paula desplegó su cuaderno húmedo para comprobar una medida y Álvaro, intrigado por el trazo firme del dibujo, se acercó a comentar la luz de la fachada. En cuestión de minutos pasaron de una charla cortés a un debate apasionado sobre cómo preservar la historia sin convertir la ciudad en un museo inmóvil.',
        translationRo:
          'Paula și-a deschis caietul umed pentru a verifica o dimensiune, iar Álvaro, intrigat de linia sigură a desenului, s-a apropiat să comenteze lumina fațadei. În câteva minute au trecut de la o discuție politicoasă la o dezbatere pasionată despre cum să păstreze istoria fără a transforma orașul într-un muzeu neclintit.',
      },
      {
        pageNumber: 3,
        headingEs: 'Dos miradas, un proyecto',
        textEs:
          'Al despedirse descubrieron sus nombres en las credenciales del jurado y se echaron a reír. Si no hubiera llovido aquella tarde, probablemente jamás habrían coincidido. A la semana siguiente retiraron sus borradores individuales y entregaron juntos un proyecto capaz de unir lo clásico y lo contemporáneo.',
        translationRo:
          'La despărțire și-au descoperit numele pe ecusoanele juriului și au izbucnit în râs. Dacă nu ar fi plouat în acea după-amiază, probabil nu s-ar fi întâlnit niciodată. În săptămâna următoare și-au retras schițele individuale și au depus împreună un proiect care unea clasicul cu contemporanul.',
      },
    ],
    vocab: {
      adquirió: { translation: 'a căpătat / a dobândit', standardTranslation: 'a dobândi, a căpăta', partOfSpeech: 'verb', baseForm: 'adquirir' },
      soportales: { translation: 'arcade / portice', standardTranslation: 'arcadă, portic', partOfSpeech: 'substantiv' },
      refugiaron: { translation: 's-au adăpostit', standardTranslation: 'a se adăposti', partOfSpeech: 'verb', baseForm: 'refugiar' },
      desplegó: { translation: 'a desfăcut / a deschis', standardTranslation: 'a desfășura, a deschide', partOfSpeech: 'verb', baseForm: 'desplegar' },
      trazo: { translation: 'linie / trasare', standardTranslation: 'linie, tușă', partOfSpeech: 'substantiv' },
      cortés: { translation: 'politicoasă', standardTranslation: 'politicos', partOfSpeech: 'adjectiv' },
      preservar: { translation: 'a păstra / a conserva', standardTranslation: 'a păstra, a conserva', partOfSpeech: 'verb' },
      inmóvil: { translation: 'neclintit', standardTranslation: 'imobil, neclintit', partOfSpeech: 'adjectiv' },
      borradores: { translation: 'schițe / ciorne', standardTranslation: 'ciornă, schiță', partOfSpeech: 'substantiv', baseForm: 'borrador' },
    },
    questions: [
      {
        questionRo: 'Ce legătură neașteptată exista între Paula și Álvaro?',
        options: [
          'Erau vecini de copilărie',
          'Trimiseseră propuneri rivale la același concurs cultural',
          'Lucrau la aceeași cafenea',
          'Aveau același tren spre casă',
        ],
        correctIndex: 1,
        explanationRo: '«Sin saberlo, habían enviado propuestas rivales al mismo concurso cultural».',
      },
      {
        questionRo: 'Despre ce dezbat cei doi sub arcadele pieței?',
        options: [
          'Despre cele mai bune restaurante',
          'Despre cum să păstreze istoria fără a opri orașul în timp',
          'Despre prețul materialelor de pictură',
          'Despre vremea din săptămâna următoare',
        ],
        correctIndex: 1,
        explanationRo: 'Au dezbătut cum să păstreze istoria fără a transforma orașul într-un muzeu imobil.',
      },
      {
        questionRo: 'Ce hotărăsc să facă după ce descoperă că sunt rivali?',
        options: [
          'Renunță amândoi la concurs',
          'Își depun împreună un singur proiect comun',
          'Nu își mai vorbesc',
          'Se mută în alt oraș',
        ],
        correctIndex: 1,
        explanationRo: '«Retiraron sus borradores individuales y entregaron juntos un proyecto».',
      },
    ],
  },

  // B2 — #8
  {
    id: 'el-puente-de-la-niebla',
    level: 'B2',
    titleEs: 'El puente de la niebla',
    titleRo: 'Podul din ceață',
    summaryRo: 'Doi fotografi răbdători așteaptă răsăritul deasupra râului Tajo pentru a surprinde podul medieval din Toledo.',
    coverTheme: 'travel',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d4/Puente_de_San_Mart%C3%ADn._Toledo%2C_Spain.jpg/1280px-Puente_de_San_Mart%C3%ADn._Toledo%2C_Spain.jpg',
    readTimeMin: 5,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Antes de que despierte la ciudad',
        textEs:
          'A las seis de la madrugada, cuando las murallas de Toledo todavía permanecían envueltas en silencio, dos fotógrafos desplegaron sus trípodes sobre el mirador del río Tajo. Una niebla densa subía despacio desde el agua y borraba el contorno de las torres medievales.',
        translationRo:
          'La șase dimineața, când zidurile orașului Toledo erau încă învăluite în tăcere, doi fotografi și-au instalat trepiedele pe belvederea râului Tajo. O ceață deasă urca încet dinspre apă și ștergea conturul turnurilor medievale.',
      },
      {
        pageNumber: 2,
        headingEs: 'La paciencia como oficio',
        textEs:
          '—Si la niebla no se levanta en veinte minutos, nos quedaremos sin luz —advirtió Javier ajustando el objetivo. Sin embargo, Beatriz le señaló el horizonte: un fino hilo anaranjado empezaba a filtrarse entre las nubes bajas. A su juicio, las mejores fotografías nunca se forzaban, sino que se merecían esperando.',
        translationRo:
          '—Dacă ceața nu se ridică în douăzeci de minute, rămânem fără lumină —a avertizat Javier reglând obiectivul. Însă Beatriz i-a arătat orizontul: un fir subțire portocaliu începea să se strecoare printre norii joși. În opinia ei, cele mai bune fotografii nu se forțează niciodată, ci se câștigă prin răbdare.',
      },
      {
        pageNumber: 3,
        headingEs: 'Un instante irrepetible',
        textEs:
          'De pronto, el viento abrió una ventana luminosa y el perfil entero de Toledo emergió dorado sobre el puente. Ambos dispararon casi a la vez, pero luego guardaron sus cámaras para contemplar el espectáculo sin pantallas de por medio, sabiendo que ninguna imagen superaría el recuerdo directo.',
        translationRo:
          'Deodată, vântul a deschis o fereastră luminoasă, iar întregul profil al orașului Toledo a ieșit la iveală auriu deasupra podului. Amândoi au declanșat aproape simultan, dar apoi și-au strâns aparatele pentru a privi spectacolul fără ecrane între ei, știind că nicio imagine nu va întrece amintirea directă.',
      },
    ],
    vocab: {
      murallas: { translation: 'ziduri de cetate', standardTranslation: 'zid de apărare, meterez', partOfSpeech: 'substantiv', baseForm: 'muralla' },
      envueltas: { translation: 'învăluite', standardTranslation: 'învăluit, înfășurat', partOfSpeech: 'adjectiv', baseForm: 'envuelto' },
      contorno: { translation: 'contur', standardTranslation: 'contur', partOfSpeech: 'substantiv' },
      advirtió: { translation: 'a avertizat', standardTranslation: 'a avertiza', partOfSpeech: 'verb', baseForm: 'advertir' },
      filtrarse: { translation: 'a se strecura', standardTranslation: 'a se filtra, a se strecura', partOfSpeech: 'verb' },
      juicio: { translation: 'opinie / judecată', standardTranslation: 'părere, judecată', partOfSpeech: 'substantiv' },
      emergió: { translation: 'a ieșit la iveală', standardTranslation: 'a apărea, a răsări', partOfSpeech: 'verb', baseForm: 'emerger' },
      irrepetible: { translation: 'de nerepetat', standardTranslation: 'irepetabil, unic', partOfSpeech: 'adjectiv' },
      superaría: { translation: 'ar întrece', standardTranslation: 'a depăși, a întrece', partOfSpeech: 'verb', baseForm: 'superar' },
    },
    questions: [
      {
        questionRo: 'De ce se temea Javier în timp ce așteptau răsăritul?',
        options: [
          'Că s-a descărcat bateria',
          'Că dacă nu se ridică ceața, vor rămâne fără lumină',
          'Că va începe furtuna cu grindină',
          'Că a uitat cardul de memorie',
        ],
        correctIndex: 1,
        explanationRo: '«Si la niebla no se levanta en veinte minutos, nos quedaremos sin luz».',
      },
      {
        questionRo: 'Ce crede Beatriz despre cele mai bune fotografii?',
        options: [
          'Se fac mereu la amiază',
          'Nu se forțează, ci se câștigă prin răbdare',
          'Necesită cel mai scump aparat',
          'Se editează ore întregi',
        ],
        correctIndex: 1,
        explanationRo: '«Las mejores fotografías nunca se forzaban, sino que se merecían esperando».',
      },
      {
        questionRo: 'Ce fac cei doi după ce declanșează aparatele?',
        options: [
          'Aleargă spre hotel',
          'Își strâng aparatele și privesc spectacolul direct',
          'Încarcă pozele pe internet',
          'Se ceartă pe unghiul perfect',
        ],
        correctIndex: 1,
        explanationRo: 'Au lăsat camerele pentru a admira priveliștea fără ecrane.',
      },
    ],
  },

  // C1 — #9
  {
    id: 'los-patios-de-cordoba',
    level: 'C1',
    titleEs: 'La memoria de los patios',
    titleRo: 'Memoria curților din Córdoba',
    summaryRo: 'În mai, parfumul de iasomie și zidurile văruite din Córdoba îi dezvăluie unui jurnalist o filozofie discretă a ospitalității.',
    coverTheme: 'general',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/C%C3%B3rdoba_-_Palacio_de_Viana_-_01.jpg/1280px-C%C3%B3rdoba_-_Palacio_de_Viana_-_01.jpg',
    readTimeMin: 5,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Arquitectura del frescor',
        textEs:
          'Al traspasar el zaguán encalado en el casco antiguo de Córdoba, el calor implacable de mayo se disipa como por arte de magia. Más allá de la profusión de geranios y macetas azules, cada patio constituye una lección magistral de bioclimatismo heredada de siglos de convivencia mediterránea.',
        translationRo:
          'Trecând pragul vestibulului văruit din centrul vechi al Córdobei, căldura nemiloasă a lunii mai se risipește ca prin farmec. Dincolo de abundența de mușcate și ghivece albastre, fiecare curte interioară constituie o lecție magistrală de bioclimatism moștenită din secole de conviețuire mediteraneeană.',
      },
      {
        pageNumber: 2,
        headingEs: 'El orgullo silencioso',
        textEs:
          'Doña Carmen riega las paredes al alba y a medianoche con una cadencia casi ritual. Cuando el cronista le pregunta si no resulta agotador abrir su hogar a centenares de desconocidos, ella responde con serenidad: —La belleza que se guarda bajo llave acaba por marchitarse; compartirla es la única manera de que perdure.',
        translationRo:
          'Doña Carmen udă pereții în zori și la miezul nopții cu o cadență aproape ritualică. Când cronicarul o întreabă dacă nu este obositor să își deschidă casa pentru sute de necunoscuți, ea răspunde cu seninătate: —Frumusețea ținută sub cheie sfârșește prin a se ofili; a o împărtăși este singura cale de a dăinui.',
      },
      {
        pageNumber: 3,
        headingEs: 'Crónica de un umbral abierto',
        textEs:
          'Esa misma noche, mientras el aroma del jazmín se filtra por las contraventanas, el periodista descarta el titular sensacionalista que había planeado. Comprende que la verdadera singularidad de los patios no estriba en su fotogenia, sino en el generoso pacto entre lo íntimo y lo comunitario.',
        translationRo:
          'În aceeași seară, în timp ce parfumul iasomiei se strecoară printre obloane, jurnalistul renunță la titlul senzaționalist pe care îl plănuise. Înțelege că adevărata unicitate a curților nu constă în fotogenia lor, ci în pactul generos dintre intim și comunitar.',
      },
    ],
    vocab: {
      zaguán: { translation: 'vestibul / tindă', standardTranslation: 'vestibul, hol de intrare', partOfSpeech: 'substantiv' },
      encalado: { translation: 'văruit', standardTranslation: 'văruit, dat cu var', partOfSpeech: 'adjectiv' },
      implacable: { translation: 'nemilos / neîndurător', standardTranslation: 'implacabil, nemilos', partOfSpeech: 'adjectiv' },
      disipa: { translation: 'se risipește', standardTranslation: 'a se risipi, a disipa', partOfSpeech: 'verb', baseForm: 'disipar' },
      macetas: { translation: 'ghivece', standardTranslation: 'ghiveci', partOfSpeech: 'substantiv', baseForm: 'maceta' },
      marchitarse: { translation: 'a se ofili', standardTranslation: 'a se ofili', partOfSpeech: 'verb' },
      perdure: { translation: 'să dăinuiască', standardTranslation: 'a dăinui, a dura', partOfSpeech: 'verb', baseForm: 'perdurar' },
      contraventanas: { translation: 'obloane', standardTranslation: 'oblon', partOfSpeech: 'substantiv', baseForm: 'contraventana' },
      estriba: { translation: 'constă în', standardTranslation: 'a consta în, a se baza pe', partOfSpeech: 'verb', baseForm: 'estribar' },
      umbral: { translation: 'prag', standardTranslation: 'prag', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Ce funcție practică au curțile interioare descrise în text?',
        options: [
          'Sunt folosite doar pentru petreceri',
          'Reprezintă o soluție inteligentă de răcorire naturală (bioclimatism)',
          'Sunt parcări acoperite',
          'Nu au niciun rol practic',
        ],
        correctIndex: 1,
        explanationRo: '«Cada patio constituye una lección magistral de bioclimatismo».',
      },
      {
        questionRo: 'De ce acceptă doña Carmen să își deschidă casa vizitatorilor?',
        options: [
          'Pentru că o obligă legea',
          'Crede că frumusețea ținută sub cheie se ofilește și trebuie împărtășită',
          'Vinde plante rare',
          'Locuiește într-un muzeu',
        ],
        correctIndex: 1,
        explanationRo: '«La belleza que se guarda bajo llave acaba por marchitarse; compartirla es la única manera de que perdure».',
      },
      {
        questionRo: 'Cum își schimbă jurnalistul abordarea articolului?',
        options: [
          'Renunță să mai scrie',
          'Păstrează titlul inițial',
          'Renunță la titlul senzaționalist și surprinde legătura dintre intim și comunitar',
          'Scrie doar despre arhitectura modernă',
        ],
        correctIndex: 2,
        explanationRo: 'Textul subliniază pactul generos dintre spațiul intim și cel comunitar.',
      },
    ],
  },

  // C1 — #10
  {
    id: 'el-atelier-del-viento',
    level: 'C1',
    titleEs: 'El atelier del viento',
    titleRo: 'Atelierul vântului',
    summaryRo: 'Privind Alhambra la apus de pe colina Albaicín, o restauratoare descoperă că imperfecțiunile dau viață unei opere.',
    coverTheme: 'music',
    imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Partal_pavilion_bassin_detail_1_edit.jpg/1280px-Partal_pavilion_bassin_detail_1_edit.jpg',
    readTimeMin: 5,
    pages: [
      {
        pageNumber: 1,
        headingEs: 'Luz rasante sobre Granada',
        textEs:
          'Desde el mirador de San Nicolás, la silueta rojiza de la Alhambra parecía suspenderse sobre el verdor sereno de los cipreses. Inés, restauradora de cerámica histórica, observaba cómo la luz oblicua del atardecer revelaba relieves y fisuras que el mediodía suele volver invisibles.',
        translationRo:
          'De pe belvederea San Nicolás, silueta roșiatică a Alhambrei părea suspendată deasupra verdelui senin al chiparoșilor. Inés, restauratoare de ceramică istorică, observa cum lumina oblică a amurgului dezvăluia reliefuri și fisuri pe care amiaza le face de obicei invizibile.',
      },
      {
        pageNumber: 2,
        headingEs: 'La paradoja de la perfección',
        textEs:
          'Durante años había perseguido la ilusión de devolver a cada azulejo su brillo original, borrando toda huella del tiempo. Sin embargo, al contemplar las torres milenarias frente a la Sierra Nevada, cayó en la cuenta de que pretender suprimir la pátina equivaldría a negar la biografía misma del edificio.',
        translationRo:
          'Ani de-a rândul urmărise iluzia de a reda fiecărei plăci de faianță strălucirea originală, ștergând orice urmă a timpului. Însă, contemplând turnurile milenare în fața munților Sierra Nevada, și-a dat seama că a încerca să elimine patina timpului ar echivala cu negarea biografiei înseși a clădirii.',
      },
      {
        pageNumber: 3,
        headingEs: 'Conversar con los siglos',
        textEs:
          'Cuando el murmullo de las guitarras se fundió con el frescor descendente de la sierra, Inés decidió modificar su criterio de intervención. Ya no aspiraba a ocultar la grieta, sino a sostenerla con discreción para que la piedra siguiera dialogando con quienes la miraran dentro de otros cien años.',
        translationRo:
          'Când murmurul chitărilor s-a contopit cu răcoarea care cobora din munți, Inés a hotărât să își schimbe criteriul de intervenție. Nu mai aspira să ascundă fisura, ci să o susțină cu discreție, pentru ca piatra să continue să dialogheze cu cei care o vor privi peste încă o sută de ani.',
      },
    ],
    vocab: {
      mirador: { translation: 'belvedere', standardTranslation: 'belvedere, punct de observație', partOfSpeech: 'substantiv' },
      cipreses: { translation: 'chiparoși', standardTranslation: 'chiparos', partOfSpeech: 'substantiv', baseForm: 'ciprés' },
      oblicua: { translation: 'oblică', standardTranslation: 'oblic', partOfSpeech: 'adjectiv' },
      fisuras: { translation: 'fisuri / crăpături', standardTranslation: 'fisură, crăpătură', partOfSpeech: 'substantiv', baseForm: 'fisura' },
      azulejo: { translation: 'placă de ceramică / faianță', standardTranslation: 'placă de faianță pictată', partOfSpeech: 'substantiv' },
      huella: { translation: 'urmă', standardTranslation: 'urmă, amprentă', partOfSpeech: 'substantiv' },
      pátina: { translation: 'patina timpului', standardTranslation: 'patină', partOfSpeech: 'substantiv' },
      suprimir: { translation: 'a suprima / a elimina', standardTranslation: 'a elimina, a suprima', partOfSpeech: 'verb' },
      grieta: { translation: 'crăpătură / fisură', standardTranslation: 'crăpătură, fisură', partOfSpeech: 'substantiv' },
      discreción: { translation: 'discreție', standardTranslation: 'discreție', partOfSpeech: 'substantiv' },
    },
    questions: [
      {
        questionRo: 'Ce observa Inés privind Alhambra în lumina amurgului?',
        options: [
          'Că era complet întunecată',
          'Că lumina oblică dezvăluia reliefuri și fisuri ascunse la prânz',
          'Că turnurile erau albe',
          'Că nu erau oameni pe colină',
        ],
        correctIndex: 1,
        explanationRo: '«La luz oblicua del atardecer revelaba relieves y fisuras que el mediodía suele volver invisibles».',
      },
      {
        questionRo: 'Ce concluzie trage restauratoarea despre patina timpului?',
        options: [
          'Trebuie ștearsă complet',
          'A o șterge ar însemna să negi însăși biografia clădirii',
          'Este un defect industrial',
          'Apare doar pe ceramică modernă',
        ],
        correctIndex: 1,
        explanationRo: '«Pretender suprimir la pátina equivaldría a negar la biografía misma del edificio».',
      },
      {
        questionRo: 'Cum decide Inés să își schimbe munca de restaurare?',
        options: [
          'Să folosească vopsea nouă peste tot',
          'Să abandoneze profesia',
          'Să nu ascundă fisura, ci să o susțină discret',
          'Să lucreze doar la lumina prânzului',
        ],
        correctIndex: 2,
        explanationRo: '«Ya no aspiraba a ocultar la grieta, sino a sostenerla con discreción».',
      },
    ],
  },
];
