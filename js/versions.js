// The three most used versions of every language, like Spanish from Mexico, Spain and Argentina. The first one is the
// plain language, exactly as its file in lang/ has it. The others list only what is different there.
// Each version: id | continents where it belongs | voices to look for | another version it builds on, or a language file of its own,
// then the words and the phrases that change, as "number text", with "~romanization" where the language has one.
// A two letter id is a country, named by the browser in the player's language. Other ids are places in CITY.
'use strict';
const CITY = {
  'ar-001': 0, Delhi: ['Delhi', 'दिल्ली'], Mumbai: ['Mumbai', 'मुंबई'], Patna: ['Patna', 'पटना'], Sylhet: ['Sylhet', 'সিলেট'], Jakarta: ['Jakarta', 'Jakarta'], Karachi: ['Karachi', 'کراچی'], Lucknow: ['Lucknow', 'لکھنؤ'], Hyderabad: ['Hyderabad', 'حیدرآباد'],
  Moscow: ['Moscow', 'Москва'], Petersburg: ['Saint Petersburg', 'Санкт-Петербург'], Tokyo: ['Tokyo', '東京'], Osaka: ['Osaka', '大阪'], Fukuoka: ['Fukuoka', '福岡'], Pune: ['Pune', 'पुणे'], Kolhapur: ['Kolhapur', 'कोल्हापूर'],
  Hanoi: ['Hanoi', 'Hà Nội'], Saigon: ['Ho Chi Minh City', 'Thành phố Hồ Chí Minh'], Hue: ['Hue', 'Huế'], Vijayawada: ['Vijayawada', 'విజయవాడ'], Telangana: ['Telangana', 'తెలంగాణ'], Tirupati: ['Tirupati', 'తిరుపతి'], Naples: ['Naples', 'Napoli'],
  Seoul: ['Seoul', '서울'], Busan: ['Busan', '부산'], Istanbul: ['Istanbul', 'İstanbul'], Trabzon: ['Trabzon', 'Trabzon'], Warsaw: ['Warsaw', 'Warszawa'], Silesia: ['Silesia', 'Śląsk'], Zakopane: ['Zakopane', 'Zakopane'], Athens: ['Athens', 'Αθήνα'], Crete: ['Crete', 'Κρήτη'],
  Skane: ['Scania', 'Skåne'], Kyiv: ['Kyiv', 'Київ'], Lviv: ['Lviv', 'Львів'], TelAviv: ['Tel Aviv', 'תל אביב'], Jerusalem: ['Jerusalem', 'ירושלים'], Bangkok: ['Bangkok', 'กรุงเทพฯ'], ChiangMai: ['Chiang Mai', 'เชียงใหม่'], Isan: ['Isan', 'อีสาน'], Manila: ['Manila', 'Maynila'], Batangas: ['Batangas', 'Batangas'],
};
const VERSIONS = {
  en: [['US|na|en-US'],
    ['GB|eu|en-GB', `74 aeroplane|132 lift`, `20 Where is the toilet?|36 I would like to book a table for two people.|41 What do you like to do at the weekend?|59 Do you have a booking?|75 Do you play football?|80 When does the film start?`],
    ['AU|au|en-AU', `74 aeroplane|132 lift`, `0 G'day!|2 How are you going?|9 No worries.|20 Where is the toilet?|36 I would like to book a table for two people.|40 No worries, we will wait for you.|41 What do you like to do on the weekend?|59 Do you have a booking?`]],
  es: [['ES|eu|es-ES'],
    ['MX|na sa|es-MX es-US', `31 carro|63 lentes|65 bolsa|73 camión|122 boleto|132 elevador|133 regadera|134 tina`, `24 Quiero comprar un boleto.|31 ¿Cómo está el clima hoy?|35 Sigue derecho y luego gira a la izquierda.|39 Perdí el camión, así que llegaré tarde.|59 ¿Tiene una reservación?|77 ¿Me permite su pasaporte?|83 Toma mi chamarra.|86 ¿Dónde está el mostrador de documentación?|88 Por favor, muéstreme su pasaporte y su boleto.|92 La regadera de mi habitación no funciona.`],
    ['AR|sa|es-AR es-UY', `11 banana|31 auto|63 anteojos|73 colectivo|108 valija|122 pasaje`, `4 ¿Cómo te llamás?|7 ¡Chau!|12 ¿De dónde sos?|14 ¿Hablás inglés?|17 Acá tenés.|21 Está por allá.|24 Quiero comprar un boleto.|27 ¿Me podés ayudar?|31 ¿Cómo está el tiempo hoy?|35 Seguí derecho y después doblá a la izquierda.|37 ¿Qué me recomendás?|39 Perdí el colectivo, así que voy a llegar tarde.|46 Ponete el chaleco salvavidas antes de salir.|49 Abrochate el cinturón y apagá el teléfono.|51 ¿Cuántas valijas puedo llevar en el avión?|57 ¿Qué talle necesitás?|58 Necesito un talle más grande.|61 ¿Buscás un libro?|63 ¿Querés ir a nadar?|65 ¿Cuántas manzanas querés?|73 ¿De qué trabajás?|75 ¿Jugás al fútbol?|83 Tomá mi campera.|87 Mi valija no llegó.|88 Por favor, muéstreme su pasaporte y su pasaje.|90 Reservé una habitación para dos noches.`]],
  fr: [['FR|eu|fr-FR'],
    ['CA|na|fr-CA', `31 auto|61 souliers|73 autobus`, `0 Allô !|9 Bienvenue.|20 Où est la toilette ?|39 J'ai raté mon autobus, donc je serai en retard.|41 Qu'aimez-vous faire la fin de semaine ?|75 Tu joues au soccer ?|83 Prends mon manteau.`],
    ['CI|af|fr-CI fr-SN', `73 gbaka|81 maquis`, `2 On dit quoi ?|3 Ça va bien, merci.|10 Yako.|39 J'ai raté mon gbaka, donc je serai en retard.`]],
  pt: [['BR|sa|pt-BR'],
    ['PT|eu|pt-PT', `13 cão|28 bebé|33 telemóvel|72 comboio|73 autocarro|122 bilhete|125 máquina fotográfica|128 portátil|137 sanita|143 pequeno-almoço`, `2 Como está?|4 Como se chama?|5 Chamo-me Sam.|6 Prazer em conhecê-lo.|7 Adeus!|10 Peço desculpa.|11 Não percebo.|12 De onde é?|14 Fala inglês?|20 Onde fica a casa de banho?|24 Quero comprar um bilhete.|25 Aonde vai?|27 Pode ajudar-me?|32 Hoje está a chover.|33 Estou a aprender esta língua há dois meses.|34 Como chego à estação de comboios?|37 O que recomenda?|39 Perdi o autocarro, por isso vou chegar atrasado.|40 Não se preocupe, vamos esperar por si.|41 O que gosta de fazer ao fim de semana?|47 Quanto tempo demora a chegar à ilha?|49 Aperte o cinto e desligue o telemóvel.|52 Como se chama o seu cão?|53 Chama-se Max.|54 Parabéns!|55 O que se passa?|57 De que tamanho precisa?|59 Tem uma reserva?|61 Está à procura de um livro?|65 Quantas maçãs quer?|75 Joga futebol?|76 Sim, todos os sábados.|78 Não encontro as minhas chaves.|80 A que horas começa o filme?|83 Leve o meu casaco.|86 Onde fica o balcão de check-in?|87 A minha mala não chegou.|88 Por favor, mostre-me o seu passaporte e o seu bilhete.|89 De que porta sai o meu voo?|91 O pequeno-almoço é das sete às dez da manhã.|92 O chuveiro do meu quarto não funciona.|93 Podia dar-me outra toalha, por favor?`],
    ['AO|af|pt-AO pt-PT|PT', `73 machimbombo`, `39 Perdi o machimbombo, por isso vou chegar atrasado.`]],
  de: [['DE|eu|de-DE'],
    ['AT|eu|de-AT', `66 Sessel|79 Spital|80 Geschäft`, `0 Servus!|2 Wie geht's dir?|7 Auf Wiederschauen!`],
    ['CH|eu|de-CH', `51 weiss|55 Fuss|76 Velo|77 Strasse|79 Spital`, `0 Grüezi!|4 Wie heisst du?|5 Ich heisse Sam.|8 Merci vielmals.|24 Ich möchte ein Billett kaufen.|52 Wie heisst dein Hund?|53 Er heisst Max.|57 Welche Grösse brauchen Sie?|58 Ich brauche eine grössere Grösse.|75 Spielst du Fussball?`]],
  it: [['IT|eu|it-IT'],
    ['Naples|eu|it-IT', `26 guaglione|27 guagliona`, `0 Uè!|2 Comme staje?|8 Grazie assaje.|43 Ce vedimmo dimane!`],
    ['CH|eu|it-CH', `33 natel|73 bus`, `39 Ho perso il bus, quindi arriverò in ritardo.|49 Allaccia la cintura e spegni il natel.`]],
  zh: [['CN|as|zh-CN cmn-CN'], ['TW|as|zh-TW cmn-TW'], ['yue|as|zh-HK yue-HK|=yue']],
  ar: [['ar-001|as af|ar-SA ar-001 ar-AE'], ['EG|af|ar-EG|=arz'],
    ['LB|as|ar-LB ar-SY ar-JO', `0 مي~mayy|8 رز~rizz|9 جبنة~jibne|25 مرة~mara|26 صبي~ṣabi|33 تلفون~talifōn|69 شباك~shibbāk|71 مصاري~maṣāri|73 باص~bāṣ|76 بسكليت~biskilēt|86 هوا~hawa|92 حكيم~ḥakīm`,
      `2 كيفك؟~Kīfak?|3 منيح، شكرا.~Mnīḥ, shukran.|4 شو اسمك؟~Shū ismak?|6 تشرفنا.~Tsharrafna.|11 ما فهمت.~Mā fhimt.|12 من وين إنت؟~Min wēn inta?|14 بتحكي إنجليزي؟~Btiḥki inglīzi?|15 إيه، شوي.~Ēh, shway.|16 بدي قهوة، لو سمحت.~Baddi ʾahwe, law samaḥt.|18 قديش حقها؟~ʾAddēsh ḥaʾʾa?|20 وين الحمام؟~Wēn il-ḥammām?|21 هونيك.~Hunīk.|22 قديش الساعة؟~ʾAddēsh is-sēʿa?|24 بدي أشتري تذكرة.~Baddi ishtri tazkara.|25 لوين رايح؟~La-wēn rāyiḥ?|26 أنا رايح عالفندق.~Ana rāyiḥ ʿal-finduʾ.|27 فيك تساعدني؟~Fīk tsēʿidni?|28 إيه، أكيد.~Ēh, akīd.|29 أنا جوعان.~Ana jūʿān.|30 الأكل كتير طيب.~Il-akl ktīr ṭayyib.|31 كيف الطقس اليوم؟~Kīf iṭ-ṭaʾs il-yōm?|32 عم تشتي اليوم.~ʿAm tshatti l-yōm.|37 بشو بتنصحني؟~B-shū btinṣaḥni?|40 ما تعتل هم، منستناك.~Mā tiʿtal hamm, mnistannāk.|43 بشوفك بكرا!~Bshūfak bukra!|52 شو اسم كلبك؟~Shū ism kalbak?|55 شو بك؟~Shū bak?|56 راسي عم يوجعني.~Rāsi ʿam yūjaʿni.|63 بدك تروح تسبح؟~Baddak trūḥ tisbaḥ?|64 لا، المي كتير باردة.~Laʾ, il-mayy ktīr bērde.|65 كم تفاحة بدك؟~Kam tuffāḥa baddak?|70 إيه، إلي. شكرا!~Ēh, ili. Shukran!|73 شو بتشتغل؟~Shū btishtighil?|75 بتلعب فوتبول؟~Btilʿab fūtbōl?|76 إيه، كل سبت.~Ēh, kil sabt.|78 مش عم لاقي مفاتيحي.~Mish ʿam lēʾi mafātīḥi.|79 هني عالطاولة.~Hinne ʿaṭ-ṭāwle.|82 كتير برد اليوم.~Ktīr bard il-yōm.|83 خود جاكيتي.~Khōd jakēti.`]],
  hi: [['Delhi|as|hi-IN'],
    ['Mumbai|as|hi-IN', ``, `3 अपुन ठीक है, थैंक्यू।~Apun ṭhīk hai, thaĩkyū.|11 मेरे को समझ नहीं आया।~Mere ko samajh nahī̃ āyā.|16 मेरे को एक कॉफ़ी चाहिए।~Mere ko ek kŏfī chāhie.|20 टॉयलेट किधर है?~Ṭŏyleṭ kidhar hai?|21 उधर है।~Udhar hai.|24 मेरे को एक टिकट ख़रीदने का है।~Mere ko ek ṭikaṭ kharīdne kā hai.|25 आप किधर जा रहे हैं?~Āp kidhar jā rahe haĩ?|29 मेरे को भूख लगी है।~Mere ko bhūkh lagī hai.|30 खाना एकदम मस्त है।~Khānā ekdam mast hai.|56 मेरा सिर दुख रहा है।~Merā sir dukh rahā hai.`],
    ['Patna|as|hi-IN', ``, `0 प्रणाम!~Praṇām!|3 हम ठीक हैं, धन्यवाद।~Ham ṭhīk haĩ, dhanyavād.|11 हमको समझ नहीं आया।~Hamko samajh nahī̃ āyā.|13 हम कनाडा से हैं।~Ham Kanāḍā se haĩ.|16 हमको एक कॉफ़ी चाहिए।~Hamko ek kŏfī chāhie.|24 हमको एक टिकट ख़रीदना है।~Hamko ek ṭikaṭ kharīdnā hai.|26 हम होटल जा रहे हैं।~Ham hoṭal jā rahe haĩ.|29 हमको भूख लगी है।~Hamko bhūkh lagī hai.|34 हम रेलवे स्टेशन कैसे जाएँ?~Ham relve sṭeshan kaise jāẽ?`]],
  bn: [['IN|as|bn-IN'],
    ['BD|as|bn-BD', `0 পানি~pani|10 গোশত~goshto`, `0 আসসালামু আলাইকুম!~Assalamu alaikum!|7 আল্লাহ হাফেজ!~Allah hafez!|29 আমার ক্ষুধা লেগেছে।~Amar khudha legechhe.|64 না, পানি খুব ঠান্ডা।~Na, pani khub ṭhanḍa.`],
    ['Sylhet|as|bn-BD|BD', `0 ফানি~fani`, `2 আফনে কিলা আছইন?~Afne kila asoin?|3 আমি ভালা আছি, ধন্যবাদ।~Ami bhala asi, dhonnobad.|4 আফনার নাম কিতা?~Afnar nam kita?|25 আফনে কই যাইরা?~Afne koi jaira?|55 কিতা অইছে?~Kita oise?|64 না, ফানি খুব ঠান্ডা।~Na, fani khub ṭhanḍa.`]],
  id: [['ID|as|id-ID'],
    ['MY|as|ms-MY', `2 epal|16 lembu|24 lelaki|26 budak lelaki|27 budak perempuan|29 kawan|31 kereta|43 lapan|61 kasut|63 cermin mata|65 beg|66 kerusi|68 katil|69 tingkap|71 wang|72 kereta api|73 bas|74 kapal terbang|75 bot|76 basikal|79 hospital|80 kedai|85 salji|92 doktor|94 polis|95 pelajar|96 sauh|99 sotong kurita|100 ketam|102 jerung|105 cengkerang|107 ribut|108 beg pakaian|109 tempat duduk|110 juruterbang|112 payung terjun|115 helang|116 kilat|117 belon|119 fon kepala`,
      `3 Khabar baik, terima kasih.|4 Siapa nama awak?|6 Gembira berjumpa awak.|11 Saya tidak faham.|12 Awak dari mana?|14 Awak boleh bercakap bahasa Inggeris?|16 Saya mahu secawan kopi.|17 Nah, silakan.|20 Di mana tandas?|22 Pukul berapa sekarang?|23 Sekarang pukul tiga.|24 Saya mahu membeli tiket.|25 Awak mahu ke mana?|27 Boleh awak tolong saya?|28 Ya, sudah tentu.|30 Makanan ini sangat sedap.|34 Bagaimana hendak ke stesen kereta api?|35 Jalan terus, kemudian belok kiri.|36 Saya mahu menempah meja untuk dua orang.|37 Apa yang awak cadangkan?|39 Saya terlepas bas, jadi saya akan lambat.|40 Jangan risau, kami akan tunggu awak.|41 Apa yang awak suka buat pada hujung minggu?|43 Jumpa esok!|46 Tolong pakai jaket keselamatan sebelum kita bertolak.|47 Berapa lama untuk sampai ke pulau itu?|48 Penerbangan saya lewat kerana cuaca buruk.|49 Tolong pakai tali pinggang keledar dan matikan telefon anda.|50 Saya mahu tempat duduk di tepi tingkap.|51 Berapa beg pakaian yang boleh saya bawa naik kapal terbang?|52 Siapa nama anjing awak?|54 Selamat hari jadi!|55 Kenapa?|57 Awak perlukan saiz apa?|58 Saya perlukan saiz yang lebih besar.|59 Adakah awak ada tempahan?|61 Adakah awak mencari buku?|62 Ya, saya mencari buku tentang haiwan.|63 Awak mahu pergi berenang?|64 Tidak, airnya terlalu sejuk.|65 Awak mahu berapa biji epal?|66 Tiga biji sahaja.|67 Sudah sedia untuk memesan?|68 Ya, saya mahu sup.|69 Adakah ini payung awak?|70 Ya, ini saya punya. Terima kasih!|71 Siapa dalam gambar ini?|72 Ini kakak saya.|73 Apa pekerjaan awak?|75 Awak main bola sepak?|77 Boleh saya lihat pasport awak?|78 Saya tidak jumpa kunci saya.|80 Pukul berapa filem itu bermula?|81 Filem itu bermula pukul lapan.|82 Hari ini sangat sejuk.|83 Ambil jaket saya.|84 Tempat duduk ini kosong?|85 Tidak, sudah ada orang.`],
    ['Jakarta|as|id-ID', `71 duit`, `0 Hai!|3 Gue baik, makasih.|4 Nama lo siapa?|8 Makasih banyak.|10 Sori, ya.|11 Gue nggak ngerti.|12 Lo dari mana?|25 Lo mau ke mana?|29 Gue laper.|30 Makanannya enak banget.|37 Enaknya apa, ya?|40 Santai aja, kita tungguin kok.|64 Nggak, airnya dingin banget.|78 Gue nggak nemu kunci gue.|82 Hari ini dingin banget.`]],
  ur: [['Karachi|as|ur-PK'],
    ['Lucknow|as|ur-IN', `63 چشمہ~chashma|79 اسپتال~aspatāl`, `0 آداب!~Ādāb!|6 آپ سے مل کر بڑی مسرت ہوئی۔~Āp se mil kar baṛī masarrat huī.|8 بہت نوازش۔~Bahut navāzish.`],
    ['Hyderabad|as|ur-IN', ``, `11 میرے کو سمجھ نہیں آیا۔~Mere ko samajh nahī̃ āyā.|15 ہو، تھوڑی سی۔~Hau, thoṛī sī.|24 میرے کو ایک ٹکٹ خریدنا ہے۔~Mere ko ek ṭikaṭ kharīdnā hai.|28 ہو، ضرور۔~Hau, zarūr.|29 میرے کو بھوک لگی ہے۔~Mere ko bhūk lagī hai.|60 ہو، دو راتوں کے لیے۔~Hau, do rātõ ke lie.|64 نکو، پانی بہت ٹھنڈا ہے۔~Nakko, pānī bahut ṭhanḍā hai.`]],
  ru: [['Moscow|eu|ru-RU'], ['Petersburg|eu|ru-RU', `1 булка~bulka`], ['KZ|as|ru-KZ ru-RU', ``, `0 Салем!~Salem!|8 Рахмет, большое спасибо.~Rakhmet, bol'shoye spasibo.`]],
  ja: [['Tokyo|as|ja-JP'],
    ['Osaka|as|ja-JP', ``, `2 元気 に してる？~Genki ni shiteru?|3 元気 やで、 おおきに。~Genki yade, ōkini.|4 名前 は 何 て 言う ん？~Namae wa nan te iu n?|5 私 の 名前 は サム や。~Watashi no namae wa Samu ya.|8 おおきに！~Ōkini!|10 ごめん な。~Gomen na.|11 わからへん。~Wakarahen.|12 どこ から 来た ん？~Doko kara kita n?|18 なんぼ です か？~Nanbo desu ka?|19 十 ドル や。~Jū doru ya.|20 トイレ は どこ や？~Toire wa doko ya?|21 あそこ や。~Asoko ya.|22 今 何時 や？~Ima nanji ya?|25 どこ 行く ん？~Doko iku n?|29 お腹 空いた わ。~Onaka suita wa.|30 料理 は めっちゃ うまい で。~Ryōri wa metcha umai de.|40 心配 せんで ええ、 待ってる で。~Shinpai sende ee, matteru de.|43 ほな、 また 明日！~Hona, mata ashita!|55 どない した ん？~Donai shita n?|64 あかん、 水 が 冷たすぎる わ。~Akan, mizu ga tsumetasugiru wa.|70 せや、 私 の や。 おおきに！~Seya, watashi no ya. Ōkini!|78 鍵 が 見つからへん。~Kagi ga mitsukarahen.|82 今日 は めっちゃ 寒い な。~Kyō wa metcha samui na.`],
    ['Fukuoka|as|ja-JP', ``, `2 元気 しとう？~Genki shitō?|3 元気 ばい、 ありがとう。~Genki bai, arigatō.|11 わからん。~Wakaran.|12 どこ から 来た と？~Doko kara kita to?|19 十 ドル ばい。~Jū doru bai.|21 あそこ たい。~Asoko tai.|25 どこ 行く と？~Doko iku to?|29 お腹 空いた ばい。~Onaka suita bai.|30 料理 は ばり うまか。~Ryōri wa bari umaka.|38 今日 は 魚 が 新鮮 ばい。~Kyō wa sakana ga shinsen bai.|40 心配 せんで よか、 待っとう ばい。~Shinpai sende yoka, mattō bai.|55 どげん した と？~Dogen shita to?|64 いかん、 水 が 冷たすぎる ばい。~Ikan, mizu ga tsumetasugiru bai.|78 鍵 が 見つからん。~Kagi ga mitsukaran.|82 今日 は ばり 寒か。~Kyō wa bari samuka.`]],
  pcm: [['NG|af|en-NG'],
    ['GH|af|en-GH en-NG', `73 trotro|81 chop bar`, `0 Chale, hello!|11 I no barb.|29 I dey hungry.|30 The food dey bee.|39 I miss my trotro, so I go late.`],
    ['CM|af|en-CM en-NG', ``, `0 Ashia!|2 How na?|12 You comot for wusai?|15 Yes, small.|20 Wusai toilet dey?|25 You di go wusai?|26 I di go hotel.|29 Hungry di catch me.|30 The chop fine plenty.|32 Rain di fall today.|40 No worry, we go wait you.`]],
  mr: [['Pune|as|mr-IN'],
    ['Mumbai|as|mr-IN', ``, `8 थँक्यू!~Thĕnkyū!|20 टॉयलेट कुठे आहे?~Ṭŏyleṭ kuṭhe āhe?|30 जेवण एकदम मस्त आहे.~Jevaṇ ekdam mast āhe.`],
    ['Kolhapur|as|mr-IN', ``, `0 राम राम!~Rām Rām!|8 लय आभारी!~Lay ābhārī!|20 शौचालय कुठं आहे?~Shauchālay kuṭha āhe?|30 जेवण लय भारी आहे.~Jevaṇ lay bhārī āhe.|55 काय झालं?~Kāy jhāla?|82 आज लय थंडी आहे.~Āj lay thaṇḍī āhe.`]],
  vi: [['Hanoi|as|vi-VN'],
    ['Saigon|as|vi-VN', `2 trái táo|11 trái chuối|31 xe hơi|62 nón|63 mắt kính|64 cây dù|72 xe lửa|117 bong bóng`, `4 Bạn tên gì?|5 Tôi tên Sam.|28 Dạ, tất nhiên.|30 Đồ ăn ngon lắm.|34 Làm sao để đến ga xe lửa?|35 Đi thẳng rồi quẹo trái.|39 Tôi lỡ xe buýt nên tôi sẽ tới trễ.|55 Bạn bị sao vậy?|56 Tôi bị nhức đầu.|65 Bạn muốn mấy trái táo?|66 Cho tôi ba trái.|68 Dạ, cho tôi món súp.|69 Cây dù này của bạn phải không?|70 Dạ, của tôi. Cảm ơn!|75 Bạn có chơi đá banh không?|78 Tôi kiếm không ra chìa khóa.|82 Hôm nay lạnh quá trời.`],
    ['Hue|as|vi-VN', ``, `2 Bạn khỏe không rứa?|4 Bạn tên chi?|11 Tôi không hiểu chi hết.|12 Bạn từ mô tới?|20 Nhà vệ sinh ở mô?|21 Ở đằng nớ.|25 Bạn đi mô rứa?|34 Làm răng để đến ga tàu?|52 Con chó của bạn tên chi?|55 Bạn bị răng rứa?`]],
  te: [['Vijayawada|as|te-IN'],
    ['Telangana|as|te-IN', `0 నీళ్ళు~nīḷḷu`, `2 మీరు ఎట్లున్నరు?~Mīru eṭlunnaru?|3 నేను మంచిగున్న, ధన్యవాదాలు.~Nēnu manchigunna, dhanyavādālu.|4 మీ పేరు ఏంది?~Mī pēru ēndi?|20 బాత్రూమ్ యాడ ఉంది?~Bātrūm yāḍa undi?|25 మీరు యాడికి పోతున్నరు?~Mīru yāḍiki pōtunnaru?|26 నేను హోటల్‌కు పోతున్న.~Nēnu hōṭalku pōtunna.|30 తిండి మస్తుగుంది.~Tiṇḍi mastugundi.|34 రైల్వే స్టేషన్‌కు ఎట్ల పోవాలి?~Railvē sṭēṣhanku eṭla pōvāli?`],
    ['Tirupati|as|te-IN', `0 నీళ్ళు~nīḷḷu`, `2 మీరు బాగుండారా?~Mīru bāguṇḍārā?|3 నేను బాగుండా, ధన్యవాదాలు.~Nēnu bāguṇḍā, dhanyavādālu.|25 మీరు యాడికి పోతాండారు?~Mīru yāḍiki pōtāṇḍāru?|26 నేను హోటల్‌కు పోతాండా.~Nēnu hōṭalku pōtāṇḍā.`]],
  sw: [['TZ|af|sw-TZ'],
    ['KE|af|sw-KE', `73 matatu`, `0 Sasa!|3 Niko poa, asante.|39 Nimekosa matatu yangu, kwa hiyo nitachelewa.`],
    ['CD|af|sw-CD sw-KE sw-TZ', `31 motokari|71 feza|74 ndeke|76 kinga`, `0 Jambo!|2 Habari gani?|3 Niko muzuri, aksanti.|8 Aksanti sana.|30 Chakula iko muzuri sana.`]],
  ha: [['NG|af|ha-NG'], ['NE|af|ha-NE ha-NG', `78 lakkol`, `0 Barka!|8 Na gode ƙwarai.`], ['GH|af|ha-GH ha-NG', `73 tro-tro`, `39 Tro-tro ta wuce ni, saboda haka zan makara.`]],
  ko: [['Seoul|as|ko-KR'],
    ['Busan|as|ko-KR', ``, `2 잘 지내나?~Jal jinaena?|4 이름이 뭐꼬?~Ireumi mwokko?|18 얼마고?~Eolmago?|20 화장실이 어데고?~Hwajangsiri eodego?|25 어데 가노?~Eode gano?|30 음식이 억수로 맛있다.~Eumsigi eoksuro masitda.|31 오늘 날씨 어떻노?~Oneul nalssi eotteono?|55 와 카노?~Wa kano?|82 오늘 억수로 춥다.~Oneul eoksuro chupda.`],
    ['KP|as|ko-KP ko-KR', ``, `0 안녕하십니까?~Annyeonghasimnikka?|9 일없습니다.~Ireopseumnida.|18 얼마입니까?~Eolmaimnikka?|20 위생실이 어디입니까?~Wisaengsiri eodiimnikka?`]],
  tr: [['Istanbul|as|tr-TR'],
    ['CY|as|tr-CY tr-TR', ``, `2 Napan?|3 Eyiyim, teşekkür ederim.|25 Nereye giden?|55 Noldu?`],
    ['Trabzon|as|tr-TR', `26 uşak`, `2 Nasılsun?|4 Adun ne?|25 Nereye gideysun?`]],
  pl: [['Warsaw|eu|pl-PL'],
    ['Silesia|eu|pl-PL', `24 chop|26 synek|27 dziołcha|76 koło`, `7 Pyrsk!`],
    ['Zakopane|eu|pl-PL', `24 chłop`, `0 Hej!|7 Ostańcie z Bogiem!|8 Bóg zapłać!`]],
  nl: [['NL|eu|nl-NL'],
    ['BE|eu|nl-BE', `33 gsm`, `0 Dag!|8 Merci.|17 Alstublieft.|30 Het eten is heel lekker.`],
    ['SR|sa|nl-SR nl-NL', ``, `2 Fa waka?|3 Mi de, dank je.`]],
  el: [['Athens|eu|el-GR'],
    ['CY|as|el-CY el-GR', `0 νερόν~nerón|71 ριάλια~riália`, `2 Ίνταμπου κάμνετε;~Íntampou kámnete?|18 Πόσον κάμνει;~Póson kámnei?|82 Κάμνει πολλή κρυάδα σήμερα.~Kámnei pollí kryáda símera.`],
    ['Crete|eu|el-GR', `26 κοπέλι~kopéli|27 κοπελιά~kopeliá`, `2 Ίντα κάνετε;~Ínta kánete?|55 Ίντα έχετε;~Ínta échete?|73 Ίντα δουλειά κάνετε;~Ínta douleiá kánete?`]],
  sv: [['SE|eu|sv-SE'],
    ['FI|eu|sv-FI', ``, `0 Hejssan!|7 Moi moi!|30 Maten är jättegod.`],
    ['Skane|eu|sv-SE', `26 påg|27 tös`, `2 Hur e de?|3 De e bra, tack.|15 Ja, lidet.`]],
  uk: [['Kyiv|eu|uk-UA'],
    ['Lviv|eu|uk-UA', `31 авто~avto|76 ровер~rover`, `7 Бувайте!~Buvaite!|8 Красно дякую.~Krasno diakuiu.`],
    ['CA|na|uk-CA uk-UA', `31 кара~kara|80 стор~stor`, ``]],
  he: [['IL|as|he-IL'],
    ['TelAviv|as|he-IL', ``, `0 אהלן!~Áhlan!|2 מה קורה?~Ma koré?|3 סבבה, תודה.~Sabába, todá.|7 יאללה, ביי!~Yálla, bai!|30 האוכל אש!~Ha'óchel esh!|40 הכול טוב, נחכה לך.~Hakól tov, nechaké lechá.`],
    ['Jerusalem|as|he-IL', ``, `0 שלום עליכם!~Shalóm aléichem!|3 ברוך השם, טוב.~Barúch hashém, tov.|8 תודה רבה, ישר כוח.~Todá rabá, yashár kóach.|43 נתראה מחר, בעזרת השם!~Nitra'é machár, be'ezrát hashém!`]],
  th: [['Bangkok|as|th-TH'],
    ['ChiangMai|as|th-TH', ``, `0 สวัสดีเจ้า!~Sà-wàt-dii jâo!|2 สบายดี ก่อ?~Sà-baai-dii kɔ̀ɔ?|8 ขอบคุณ จ้าดนัก~Khɔ̀ɔp-khun jâat-nák.|11 ฉัน บ่ เข้าใจ~Chǎn bɔ̀ khâo-jai.|18 ราคา เต้าใด?~Raa-khaa tâo-dai?|20 ห้องน้ำ อยู่ ตี้ไหน?~Hɔ̂ng-nám yùu tîi-nǎi?|30 อาหาร ลำ ขนาด~Aa-hǎan lam khà-nàat.`],
    ['Isan|as|th-TH', ``, `2 เจ้า สบายดี บ่?~Jâo sà-baai-dii bɔ̀ɔ?|8 ขอบคุณ หลาย ๆ~Khɔ̀ɔp-khun lǎai-lǎai.|11 ข้อย บ่ เข้าใจ~Khɔ̀i bɔ̀ khâo-jai.|18 ราคา ท่อใด?~Raa-khaa thɔ̂ɔ-dai?|25 เจ้า สิ ไป ไส?~Jâo sì pai sǎi?|26 ข้อย สิ ไป โรงแรม~Khɔ̀i sì pai roong-raem.|29 ข้อย หิวข้าว~Khɔ̀i hǐu-khâao.|30 อาหาร แซบ หลาย~Aa-hǎan sâep lǎai.`]],
  fil: [['Manila|as|fil-PH tl-PH'],
    ['Batangas|as|fil-PH tl-PH', ``, `2 Kumusta ka ga?|25 Saan ka ga pupunta?|30 Ala eh, ang sarap ng pagkain!|55 Ano ga ang problema?|82 Ala eh, napakalamig ngayon.`],
    ['US|na|fil-PH tl-PH', ``, `1 Good morning po!|8 Thank you talaga.|10 Sorry, ha.|28 Oo, sure.|43 See you bukas!`]],
};
// Which version of a language the player learns: the one they picked, or the one that fits the continent they are on.
const verList = l => (VERSIONS[l] || []).map(([head, w, p]) => { const [id, conts, voice, x = ''] = head.split('|'); return { id, conts: conts.split(' '), voice: voice.split(' '), code: x[0] === '=' ? x.slice(1) : l, from: x[0] === '=' ? '' : x, w, p }; });
function verOf(l, cont) { const all = verList(l), own = all.filter(v => v.code === l); return own.find(v => v.id === S?.ver?.[l]) || own.find(v => v.conts.includes(cont)) || own[0]; }
function verName(l, v) {
  const ui = uiLang(), of = (type, x) => { try { const n = new Intl.DisplayNames([ui], { type }).of(x); return n && n !== x ? n : ''; } catch { return ''; } };
  if (v.code !== l && v.id === v.code) return langName(v.code); if (/^[A-Z]{2}$/.test(v.id)) return of('region', v.id) || v.id;
  if (!CITY[v.id]) return of('language', v.id) || LANGS[l].own; return ui === 'en' || ui !== l && !/^[\p{Script=Latin}\s]+$/u.test(CITY[v.id][1]) ? CITY[v.id][0] : CITY[v.id][1];
}
const changes = s => (s || '').split('|').filter(Boolean).map(x => { const [, i, text, r] = x.match(/^(\d+) ([^~]+)(?:~(.+))?$/); return [+i, text, r]; });
// The words and phrases of a language, with the changes of one version.
function versionText(l, id) {
  const v = verList(l).find(x => x.id === id), T = v && v.from ? { ...versionText(l, v.from) } : { ...DATA[l] }; if (!v) return T;
  for (const [k, r, s] of [['w', 'r', v.w], ['p', 'pr', v.p]]) for (const [i, text, rom] of changes(s)) { if (T[k] === DATA[l][k] || !T[k].mine) { T[k] = Object.assign([...T[k]], { mine: 1 }); if (T[r]) T[r] = [...T[r]]; } T[k][i] = text; if (T[r] && rom) T[r][i] = rom; }
  const own = DATA[l].alt?.[id]; return Levels.version(Object.assign(T, { voice: v.voice }, own, own?.cv ? { cv: { ...T.cv, ...own.cv } } : {}), l, id);
}
// A few words that show what is special about a version, for the list where players pick one.
const verTaste = v => { const w = changes(v.w).map(x => x[1]); return (w.length > 1 ? w.slice(0, 3) : [...w, ...changes(v.p).map(x => x[1].replace(/ /g, v.w === undefined || LANGS[v.code].join === undefined ? ' ' : ''))].slice(0, 2)).join(', '); };
