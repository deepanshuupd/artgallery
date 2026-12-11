/**
 * Background for devotional and regional pieces: who the deity or saint is,
 * why they are worshipped, and the Kumaoni craft around them. Shown under
 * Sneha's own "Behind this piece" note, keyed by product slug.
 *
 * Editorial rules: state beliefs as beliefs ("devotees believe"), keep dates and
 * places to what the listed sources record, and never invent shop history.
 * Sources checked on 8 December 2026.
 */

export type HeritageSource = { title: string; publisher: string; href: string };
export type CraftKey = "aipan" | "pichora" | "bandhanwar";
export type HeritageGuide = {
  /** Short line above the heading, e.g. "The saint of Kainchi Dham". */
  eyebrow: string;
  title: string;
  paragraphs: string[];
  facts?: { label: string; value: string }[];
  crafts?: CraftKey[];
  questions: { question: string; answer: string }[];
  /** Other product slugs worth reading next; resolved to live listings on the page. */
  related?: string[];
  guide?: { href: string; label: string };
  sources: HeritageSource[];
};

const wiki = (title: string, page: string): HeritageSource => ({ title, publisher: "Wikipedia", href: `https://en.wikipedia.org/wiki/${page}` });
const aipanSource: HeritageSource = { title: "Uttarakhand Aipan: history and craft", publisher: "Development Commissioner (Handicrafts), Government of India", href: "https://handicrafts.nic.in/crafts/All_Crafts/Craft_Categories/Miscellaneous/Folk_Painting/Uttarakhand_Aipan/UttarakhandAipanWebPage.html" };

export const craftNotes: Record<CraftKey, { title: string; text: string; link?: { href: string; label: string } }> = {
  aipan: {
    title: "About the Aipan work",
    text: "Aipan is the ritual folk art of Kumaon. Women traditionally draw it with rice paste, called biswar, on a ground of geru red ochre, on floors, doorsteps and walls before festivals, weddings and pujas. Its dots, lines and lotus forms mark a place as ready for worship. Uttarakhand Aipan is a registered Geographical Indication. Our pieces carry the same red-and-white vocabulary, hand-painted in acrylic so they last on a wall, in Sneha’s studio in Pithoragarh.",
    link: { href: "/aipan-art", label: "Read our guide to Aipan art" },
  },
  pichora: {
    title: "About the Pichora background",
    text: "The Pichora, or rangwali pichhaura, is the ceremonial odhni of Kumaoni women: saffron-yellow cloth marked in deep red, with a swastik and Aipan-like motifs at its centre. A bride wears it at her wedding, and married women wear it for pujas and family celebrations. A Pichora-inspired back brings that colour and meaning into the frame.",
  },
  bandhanwar: {
    title: "Why a bandhanwar hangs over the door",
    text: "A bandhanwar, or toran, strung across the main door is one of the oldest ways an Indian home welcomes guests and good fortune. For festivals and weddings it was traditionally made fresh from mango or ashoka leaves and marigolds. A handmade bandhanwar keeps that welcome up all year.",
  },
};

const neemKaroliBaba: HeritageGuide = {
  eyebrow: "The saint of Kainchi Dham",
  title: "Who was Neem Karoli Baba?",
  paragraphs: [
    "Neem Karoli Baba, whom his devotees call Maharaj-ji, was a Hindu saint and a lifelong devotee of Hanuman. He was born Lakshman Narayan Sharma around 1900 in Akbarpur, in Firozabad district of Uttar Pradesh, and took his best-known name from Neeb Karori, a village in Farrukhabad district where he spent much of his early life as a sadhu.",
    "He travelled across north India and founded ashrams and Hanuman temples, but the place most closely tied to him is Kainchi Dham near Bhowali in Nainital district, in the same Kumaon hills where this piece is painted. Its Hanuman temple was consecrated on 15 June 1964, and every year on that date the Kainchi Dham mela draws devotees from across India for his blessing and prasad.",
    "His teaching was simple: love everyone, serve everyone, remember God. Through his American disciple Ram Dass, whose books Be Here Now and Miracle of Love describe him, he became known far beyond India. He left his body on 11 September 1973 in Vrindavan.",
  ],
  facts: [
    { label: "Ashram", value: "Kainchi Dham, Nainital district, Uttarakhand" },
    { label: "Devotion", value: "Hanuman" },
    { label: "Foundation day", value: "15 June, every year" },
    { label: "Also called", value: "Maharaj-ji, Neeb Karori Baba" },
  ],
  crafts: ["aipan"],
  questions: [
    { question: "Why do devotees keep a picture of Neem Karoli Baba at home?", answer: "Many devotees keep his image in the pooja room or near the entrance as a daily reminder of his teaching to love, serve and remember God. Because he worshipped Hanuman, many pray to both together and recite the Hanuman Chalisa before his picture." },
    { question: "Where is Kainchi Dham?", answer: "Kainchi Dham is on the Nainital–Almora road, about 17 km from Nainital and 9 km from Bhowali, on the bank of the Shipra stream. Its name means scissors in Hindi, after the two sharp hairpin bends in the road that form a scissor shape." },
    { question: "Where should I hang this Neem Karoli Baba wall hanging?", answer: "A pooja room, a meditation corner or a wall facing the entrance all suit it. Hang it at eye level away from direct sunlight and damp, and wipe it with a dry, soft cloth so the painted Aipan and mirror work stay bright." },
    { question: "Is it a good gift?", answer: "It is a thoughtful gift for a housewarming, for anyone who has visited Kainchi Dham, or for a devotee living away from Uttarakhand. Tell Sneha on WhatsApp if you would like it packed as a gift." },
  ],
  related: ["hanuman-chalisa-chanting-box-with-10-devotional-bhajans", "golu-devta-aipan-frame"],
  sources: [wiki("Neem Karoli Baba", "Neem_Karoli_Baba"), wiki("Kainchi Dham", "Kainchi_Dham"), wiki("Ram Dass", "Ram_Dass")],
};

const shriRamLamp: HeritageGuide = {
  eyebrow: "Ayodhya’s Ram Mandir, in Aipan",
  title: "Shri Ram, Ayodhya and the lamp",
  paragraphs: [
    "Shri Ram, the seventh avatar of Vishnu, is the hero of the Ramayana: the prince of Ayodhya remembered as Maryada Purushottam, the ideal of duty, truth and right conduct.",
    "Diwali itself remembers him. When Ram returned to Ayodhya after fourteen years of exile and his victory over Ravana, the city lit rows of lamps to welcome him home. Lighting a diya before his image keeps that welcome going in every home.",
    "The Ram Mandir in Ayodhya, built at Ram Janmabhoomi, held the Pran Pratishtha of Ram Lalla on 22 January 2024. This tea light holder borrows the temple’s outline and surrounds it with Aipan’s red and white lines, so the glow of the flame falls on a Kumaoni pattern.",
  ],
  facts: [
    { label: "Temple", value: "Shri Ram Janmabhoomi Mandir, Ayodhya" },
    { label: "Pran Pratishtha", value: "22 January 2024" },
    { label: "Festivals", value: "Diwali, Ram Navami, Dussehra" },
  ],
  crafts: ["aipan"],
  questions: [
    { question: "When can I use this Shree Ram tea light holder?", answer: "It suits Diwali and Deepotsav, Ram Navami and Dussehra, and the everyday evening diya in a pooja room. Off season it stands on a shelf as Ram Mandir decor." },
    { question: "How do I use it safely?", answer: "Use a tea light in its metal cup, keep the holder on a flat, heat-safe surface away from curtains, and never leave a lit flame unattended. A battery LED tea light gives the same glow with no flame." },
    { question: "Why is Ram called Maryada Purushottam?", answer: "The title means the best of men who keeps to right conduct. In the Ramayana, Ram keeps his word to his father, accepts exile and rules with fairness, so he is held up as the model of duty." },
  ],
  related: ["ram-lalla-dashboard-idol", "ram-naam-frame", "silver-ram-darbar-frame-tulsii-combo-pack"],
  sources: [wiki("Rama", "Rama"), wiki("Ram Mandir, Ayodhya", "Ram_Mandir"), wiki("Diwali", "Diwali")],
};

const ramLalla: HeritageGuide = {
  eyebrow: "Ram as a child",
  title: "Who is Ram Lalla?",
  paragraphs: [
    "Ram Lalla means Ram the child: Shri Ram in his infant form, worshipped at his birthplace in Ayodhya. Devotees speak to Ram Lalla with a parent’s tenderness, which makes this one of the most loved forms of Ram.",
    "On 22 January 2024 a new Ram Lalla idol was consecrated in the Ram Mandir. Carved in black stone by the Mysuru sculptor Arun Yogiraj, the 51-inch figure shows Ram as a five-year-old boy holding a bow and arrow.",
    "Keeping a small Ram Lalla on the dashboard or desk is a prayer for a safe journey and a steady day. The idol travels with you the way the name of Ram does.",
  ],
  facts: [
    { label: "Temple", value: "Ram Mandir, Ayodhya" },
    { label: "Consecrated", value: "22 January 2024" },
    { label: "Main idol by", value: "Arun Yogiraj, Mysuru" },
  ],
  questions: [
    { question: "Where can I keep this Ram Lalla idol?", answer: "On a car dashboard, an office desk or in a home temple. On a dashboard, place it where it does not block your view or an airbag panel. Ask Sneha on WhatsApp how it fixes in place before ordering." },
    { question: "Is it a good gift?", answer: "Yes. It suits a new car, a housewarming, a first job or anyone who visited Ayodhya after the Pran Pratishtha." },
  ],
  related: ["shree-ram-aipan-tea-light-holder-ram-mandir-inspired-decor", "ram-naam-frame"],
  sources: [wiki("Ram Mandir, Ayodhya", "Ram_Mandir"), wiki("Arun Yogiraj", "Arun_Yogiraj")],
};

const ramNaam: HeritageGuide = {
  eyebrow: "The name as a prayer",
  title: "Why Ram naam matters to devotees",
  paragraphs: [
    "In the Bhakti tradition, the name of Ram is itself a prayer. In the Ramcharitmanas, Tulsidas goes as far as to say the name is greater than Ram himself, a thought many households still repeat as “Ram se bada Ram ka naam”.",
    "Ram naam jap, repeating the name on a mala, and Ram naam lekhan, writing it again and again in notebooks, are daily practices for many devotees. Hanuman, Ram’s greatest devotee, is often pictured with the name of Ram written across his heart.",
    "A Ram Naam frame puts that practice on the wall, so the name is the first thing you see when you walk into the room.",
  ],
  questions: [
    { question: "Where should I hang a Ram Naam frame?", answer: "A pooja room, a living room facing the entrance, or a study or office wall. Hang it at eye level, where it can be seen and read." },
    { question: "Is a Ram Naam frame a good housewarming gift?", answer: "Yes. It is a simple, devotional gift for a griha pravesh, a new office or a family elder, and suits any wall without needing a home temple." },
  ],
  related: ["silver-ram-darbar-frame-tulsii-combo-pack", "hanuman-chalisa-chanting-box-with-10-devotional-bhajans"],
  sources: [wiki("Ramcharitmanas", "Ramcharitmanas"), wiki("Tulsidas", "Tulsidas")],
};

const ramDarbar: HeritageGuide = {
  eyebrow: "Ram’s court and the holy basil",
  title: "Ram Darbar and Tulsi",
  paragraphs: [
    "A Ram Darbar shows Shri Ram’s court after his return to Ayodhya: Ram and Sita enthroned, Lakshman beside them and Hanuman at their feet. It stands for Ram Rajya, a just and happy rule, and for a family held together by love and duty.",
    "Tulsi, holy basil, is sacred to Vishnu and so to Ram, his avatar. Many homes keep a tulsi plant in the courtyard, light a lamp beside it every evening and celebrate Tulsi Vivah after Diwali.",
    "This combo pairs a silver-finish Ram Darbar frame with a decorative tulsi, bringing both blessings into a pooja room, office or desk.",
  ],
  questions: [
    { question: "Who appears in a Ram Darbar?", answer: "Ram and Sita at the centre, Lakshman standing beside them and Hanuman kneeling in devotion. Some versions also show Bharat and Shatrughan." },
    { question: "Is the tulsi a real plant?", answer: "No, it is decorative, so it needs no water or sunlight and suits an office or a flat with no balcony." },
  ],
  related: ["ram-naam-frame", "ram-lalla-dashboard-idol"],
  sources: [wiki("Rama", "Rama"), wiki("Tulsi Vivah", "Tulsi_Vivah")],
};

const maaDurga: HeritageGuide = {
  eyebrow: "The Devi of Navratri",
  title: "Who is Maa Durga?",
  paragraphs: [
    "Durga is the warrior form of the Goddess. In the Devi Mahatmya, part of the Markandeya Purana, the gods combine their powers to create her, and she defeats the buffalo demon Mahishasura. She is worshipped as Mahishasuramardini, and her victory is celebrated over the nine nights of Navratri.",
    "In Kumaon the Devi is never far away: Haat Kalika at Gangolihat in Pithoragarh district, Naina Devi in Nainital and Purnagiri near Tanakpur draw devotees all year. Aipan has its own forms for her worship, such as the Nav Durga Chowki, whose nine dots stand for her nine forms, and the Durga Thapa painted for Navratri.",
    "This frame places Maa Durga at the centre of circular Aipan work with a Pichora-inspired back, joining two Kumaoni traditions in one devotional piece.",
  ],
  facts: [
    { label: "Festivals", value: "Chaitra and Sharad Navratri, Durga Ashtami, Dussehra" },
    { label: "Nine forms", value: "Navadurga" },
  ],
  crafts: ["aipan", "pichora"],
  questions: [
    { question: "What are the nine forms of Maa Durga?", answer: "Shailaputri, Brahmacharini, Chandraghanta, Kushmanda, Skandamata, Katyayani, Kalaratri, Mahagauri and Siddhidatri, one for each night of Navratri." },
    { question: "Where should I place a Maa Durga frame?", answer: "In a pooja room or home temple, or on a wall facing the entrance. During Navratri many families light a diya before it each evening." },
    { question: "Is it a good Navratri gift?", answer: "Yes. It suits Navratri and Durga Puja, a housewarming, or a married daughter’s home, where the Pichora back carries its own meaning." },
  ],
  related: ["golu-devta-aipan-frame", "handmade-aipan-wall-decor-with-pichora-background"],
  guide: { href: "/aipan-art", label: "See the Aipan designs made for Devi puja" },
  sources: [wiki("Durga", "Durga"), wiki("Navadurga", "Navadurga"), aipanSource],
};

const goluDevta: HeritageGuide = {
  eyebrow: "Kumaon’s god of justice",
  title: "Who is Golu Devta?",
  paragraphs: [
    "Golu Devta, also called Goljyu or Goriya, is the god of justice of Kumaon and the family deity of many Kumaoni homes. He is considered a form of Gaur Bhairav, and Champawat is remembered as his place of origin.",
    "Devotees write their petitions, called arji, on paper and tie them at his temples with red thread, and offer a brass bell once a prayer has been answered. At Chitai near Almora, hundreds of bells hang along the temple paths.",
    "For families living far from Kumaon, a Golu Devta frame keeps the kul devta at home. This one is painted in Aipan with a Pichora-inspired back.",
  ],
  facts: [
    { label: "Main temples", value: "Chitai (Almora), Ghorakhal (Bhowali), Champawat" },
    { label: "Offering", value: "Brass bells, written petitions" },
  ],
  crafts: ["aipan", "pichora"],
  questions: [
    { question: "Where should I keep a Golu Devta frame?", answer: "In the pooja room or home temple, where the family prays together. Many Kumaoni families living outside Uttarakhand keep it as their link to the kul devta." },
  ],
  related: ["maa-durga-aipan-frame", "neem-karoli-baba-ji-aipan-art-wall-hanging"],
  guide: { href: "/golu-devta", label: "Read our full guide to Golu Devta" },
  sources: [wiki("Golu Devata", "Golu_Devata"), { title: "Goludev of Chitai", publisher: "Sahapedia", href: "https://www.sahapedia.org/goludev-of-chitai" }],
};

const shrinathjiParagraphs = [
  "Shrinathji is Krishna as a seven-year-old child, lifting Govardhan hill with his raised left hand to shelter the people of Braj from Indra’s storm. He is the principal deity of the Pushtimarg, the path of devotion founded by Vallabhacharya.",
  "His image was first worshipped at Govardhan. In the late 17th century it was carried to Mewar for safety, and his haveli temple at Nathdwara, near Udaipur in Rajasthan, has been its home ever since. Pichwai paintings, the cloth hangings behind the deity, grew up around that temple, and the dark figure with one arm raised is how most people recognise him.",
];
const shrinathjiFacts = [
  { label: "Temple", value: "Shrinathji Haveli, Nathdwara, Rajasthan" },
  { label: "Form", value: "Krishna lifting Govardhan" },
  { label: "Tradition", value: "Pushtimarg, Vallabh sampradaya" },
];
const shrinathjiSources = [wiki("Shrinathji", "Shrinathji"), wiki("Nathdwara", "Nathdwara"), wiki("Pichwai", "Pichwai")];

const shrinathjiBandhanwar: HeritageGuide = {
  eyebrow: "Krishna of Nathdwara",
  title: "Who is Shrinathji?",
  paragraphs: [...shrinathjiParagraphs, "This bandhanwar sets Shrinathji at the centre of leaf patterns and golden detail, so the first thing a guest sees at your door is the Lord of Nathdwara."],
  facts: shrinathjiFacts,
  crafts: ["bandhanwar"],
  questions: [
    { question: "When is a Shrinathji bandhanwar hung?", answer: "Many families put it up for Janmashtami, Annakut and Govardhan Puja, Diwali or a griha pravesh. It can stay over the main door or the pooja room door all year." },
    { question: "Why does Shrinathji raise one hand?", answer: "He is shown lifting Govardhan hill on his left hand to shelter the people of Braj from Indra’s rains, the story remembered at Govardhan Puja the day after Diwali." },
  ],
  related: ["srinath-ji-potli-bags", "subh-labh-bandarwar", "shree-lakshmi-ganesh-bandarwar"],
  sources: shrinathjiSources,
};

const shrinathjiPotli: HeritageGuide = {
  eyebrow: "Krishna of Nathdwara",
  title: "Who is Shrinathji?",
  paragraphs: [...shrinathjiParagraphs, "A Shrinathji potli carries that devotion into gifting: a small cloth bag for prasad, dry fruit or shagun that guests keep long after the function."],
  facts: shrinathjiFacts,
  questions: [
    { question: "When are Shrinathji potli bags given?", answer: "They make return gifts for Janmashtami, a satsang or bhajan sandhya, weddings, a griha pravesh or a baby’s naming ceremony. Fill them with prasad, mishri, dry fruit or a shagun envelope." },
    { question: "Can I order them in bulk?", answer: "Yes. Message Sneha on WhatsApp with the quantity and date and she will confirm availability and timing." },
  ],
  related: ["shrinathji-bandarwar", "dry-fruit-potli-set-of-25"],
  guide: { href: "/bulk-orders", label: "Plan wedding & bulk gifts" },
  sources: shrinathjiSources,
};

const ganesha: HeritageGuide = {
  eyebrow: "Vighnaharta",
  title: "Why Ganesha is worshipped first",
  paragraphs: [
    "Ganesha, son of Shiva and Parvati, is Vighnaharta, the remover of obstacles, and the lord of beginnings, wisdom and learning. That is why almost every puja, wedding card and new venture begins with his name: “Shri Ganeshaya Namah”.",
    "His festival, Ganesh Chaturthi, falls in Bhadrapad, and at Diwali he is worshipped beside Lakshmi so that wealth comes with wisdom. Placed at an entrance or in a pooja room, his image is a blessing for everyone who walks in.",
  ],
  facts: [
    { label: "Festivals", value: "Ganesh Chaturthi, Diwali" },
    { label: "Known as", value: "Vighnaharta, Ganpati, Vinayak" },
  ],
  crafts: ["aipan"],
  questions: [
    { question: "Where should a Ganesha wall piece be hung?", answer: "Facing the main entrance, in a pooja room or in a new office. Many families put one up for a griha pravesh so that Ganesha is the first to bless the home." },
    { question: "Is a Ganesha Aipan piece a good housewarming gift?", answer: "Yes. Since every beginning starts with Ganesha, it is one of the most fitting gifts for a griha pravesh, a new shop or a wedding." },
  ],
  related: ["shree-lakshmi-ganesh-bandarwar", "subh-labh-bandarwar", "handmade-aipan-spiritual-decor"],
  sources: [wiki("Ganesha", "Ganesha"), aipanSource],
};

const lakshmiGanesh: HeritageGuide = {
  eyebrow: "The Diwali doorway",
  title: "Lakshmi and Ganesha at the door",
  paragraphs: [
    "On Diwali night, Lakshmi, goddess of wealth and good fortune, is worshipped together with Ganesha, the remover of obstacles, so that prosperity arrives with wisdom. Homes are cleaned and lit because Lakshmi is believed to visit the homes that are ready to welcome her.",
    "In Kumaon, Aipan artists paint Lakshmi’s footprints from the doorstep into the house, leading her to the Lakshmi Chowki prepared for the puja. A Lakshmi Ganesh bandhanwar does the same job above the door.",
  ],
  facts: [{ label: "Festivals", value: "Diwali, Dhanteras, griha pravesh, weddings" }],
  crafts: ["bandhanwar"],
  questions: [
    { question: "Why are Lakshmi and Ganesha worshipped together?", answer: "Ganesha is always worshipped first, as the remover of obstacles. Worshipping him with Lakshmi asks for wealth that comes with wisdom and is used well." },
    { question: "When should I put up a Lakshmi Ganesh bandhanwar?", answer: "Before Dhanteras and Diwali, for a griha pravesh, or for a wedding at home. It can stay up through the year as a sign of welcome." },
  ],
  related: ["subh-labh-bandarwar", "ganesh-aipan-wall-hanging", "lotus-bandarwar"],
  guide: { href: "/aipan-art", label: "See the Lakshmi Chowki in Aipan" },
  sources: [wiki("Lakshmi", "Lakshmi"), wiki("Diwali", "Diwali"), aipanSource],
};

const shubhLabh: HeritageGuide = {
  eyebrow: "A wish for good fortune",
  title: "What Shubh Labh means",
  paragraphs: [
    "Shubh means auspicious and Labh means gain. Written as a pair, often with a swastik between them, the words wish a home or business good fortune that is earned in the right way. In popular tradition, Shubh and Labh are the sons of Ganesha, and Riddhi and Siddhi his consorts.",
    "Traders write Shubh Labh in new account books for Diwali’s chopda pujan, and families paint it or hang it at the entrance so that the wish greets every visitor.",
  ],
  facts: [{ label: "Festivals", value: "Diwali, Dhanteras, new shop openings" }],
  crafts: ["bandhanwar"],
  questions: [
    { question: "Where should a Shubh Labh bandhanwar go?", answer: "Over the main door of a home, or the entrance of a shop or office. Many businesses put a new one up at Diwali, when the year’s accounts begin." },
    { question: "Is it a good gift for a shop opening?", answer: "Yes. Shubh Labh is the traditional wish for a new business, so it suits a shop or office inauguration as well as a griha pravesh." },
  ],
  related: ["shree-lakshmi-ganesh-bandarwar", "lotus-bandarwar", "shrinathji-bandarwar"],
  sources: [wiki("Ganesha", "Ganesha"), wiki("Diwali", "Diwali")],
};

const om: HeritageGuide = {
  eyebrow: "The first sound",
  title: "The meaning of Om",
  paragraphs: [
    "Om is the sacred sound that begins and ends Hindu prayers and mantras, and is honoured in Buddhist and Jain practice too. The Mandukya Upanishad reads its three sounds, A, U and M, as waking, dreaming and deep sleep, with the silence after them as pure awareness.",
    "In Aipan, a sacred mark is honoured by surrounding it with rings of lines, dots and petals. These Om pieces follow that structure, so the symbol sits at the centre of a hand-painted Kumaoni mandala.",
  ],
  crafts: ["aipan"],
  questions: [
    { question: "Where should an Om wall piece be hung?", answer: "In a meditation or yoga corner, a pooja room, or a living room wall that needs a calm centre. Hang it at eye level so the symbol is easy to rest your attention on." },
    { question: "Is an Om Aipan frame a good gift?", answer: "Yes. It is spiritual without being tied to one deity, so it suits a housewarming, a yoga teacher or a friend outside Uttarakhand who would like a piece of Kumaoni art." },
  ],
  related: ["handmade-aipan-spiritual-decor", "ganesh-aipan-wall-hanging"],
  sources: [wiki("Om", "Om"), aipanSource],
};

const hanumanChalisa: HeritageGuide = {
  eyebrow: "Forty verses of devotion",
  title: "About the Hanuman Chalisa",
  paragraphs: [
    "The Hanuman Chalisa is a hymn of forty chaupais to Hanuman, opened and closed with dohas, written in Awadhi by the 16th-century poet-saint Tulsidas, who also wrote the Ramcharitmanas.",
    "Devotees recite it for courage and protection, especially on Tuesdays and Saturdays. In the Kumaon hills its best-known devotee was Neem Karoli Baba, who built Hanuman temples across north India, including at Kainchi Dham.",
  ],
  facts: [
    { label: "Written by", value: "Tulsidas" },
    { label: "Language", value: "Awadhi" },
    { label: "Recited on", value: "Tuesdays, Saturdays, Hanuman Jayanti" },
  ],
  questions: [
    { question: "When is the Hanuman Chalisa recited?", answer: "Many devotees recite it every morning or evening, and especially on Tuesdays and Saturdays and on Hanuman Jayanti. A chanting box keeps it playing softly in a pooja room or shop." },
  ],
  related: ["neem-karoli-baba-ji-aipan-art-wall-hanging", "ram-naam-frame"],
  sources: [wiki("Hanuman Chalisa", "Hanuman_Chalisa"), wiki("Tulsidas", "Tulsidas")],
};

const pichoraWall: HeritageGuide = {
  eyebrow: "Two Kumaoni traditions",
  title: "Aipan on a Pichora ground",
  paragraphs: [
    "Two things say Kumaon at first sight: the red-and-white Aipan on a doorstep, and the saffron-and-red Pichora a woman wears at her wedding. This piece puts them together, with Aipan in front of a Pichora-inspired background.",
    "Because both belong to celebrations, weddings, pujas and naming ceremonies, it makes a piece of home for a Kumaoni family anywhere, and an introduction to the hills for everyone else.",
  ],
  crafts: ["aipan", "pichora"],
  questions: [
    { question: "Is this a good gift for a Kumaoni wedding?", answer: "Yes. The Pichora is worn by the bride, so a Pichora-backed Aipan piece suits a wedding, a new couple’s home or a daughter moving away from Uttarakhand." },
  ],
  related: ["maa-durga-aipan-frame", "golu-devta-aipan-frame"],
  sources: [aipanSource],
};

const spiritualDecor: HeritageGuide = {
  eyebrow: "Three auspicious signs",
  title: "Om, Swastik and Ganesha",
  paragraphs: [
    "Each design in this set carries a blessing. Om is the sacred sound that begins every prayer. The swastik, from the Sanskrit svasti, “well-being”, is a sign of good fortune drawn on doorways, account books and puja thalis, and appears at the centre of many Aipan chowkis. Ganesha, the remover of obstacles, is worshipped before every new beginning.",
    "Small enough for a door frame, a pooja shelf or a desk, these pieces suit a home that wants all three blessings in a little Aipan.",
  ],
  crafts: ["aipan"],
  questions: [
    { question: "Where do people place a swastik at home?", answer: "On or beside the main door, in the pooja room and on the cash box or account books. It is drawn for griha pravesh and Diwali as a wish for well-being." },
  ],
  related: ["handmade-om-aipan-wall-frame", "ganesh-aipan-wall-hanging"],
  sources: [wiki("Swastika", "Swastika"), wiki("Om", "Om"), aipanSource],
};

/** Keyed by product slug, so a renamed listing keeps its background. */
/* ---- Second batch: tabletop decor, puja essentials, Kumaoni culture and gifting ---- */

const standNote = "It comes with a wooden display stand, so it can sit in a home temple, on a desk or on a shelf, and it is small enough to give as a return gift.";

const neemKaroliBabaDecor: HeritageGuide = {
  ...neemKaroliBaba,
  questions: [
    neemKaroliBaba.questions[0],
    neemKaroliBaba.questions[1],
    { question: "Where should I keep this Neem Karoli Baba decor piece?", answer: "A home temple, a study desk or a quiet shelf where you sit each morning all suit it. Keep it away from damp and direct sun, and dust it with a dry, soft cloth." },
    { question: "Can I order it as a return gift?", answer: "Yes. Devotees often order several for a satsang, a Kainchi Dham mela gathering or a housewarming. Share your quantity and date with Sneha on WhatsApp so she can confirm timing." },
  ],
  related: ["neem-karoli-baba-ji-aipan-art-wall-hanging", "lord-hanuman-keychain", "hanuman-chalisa-chanting-box-with-10-devotional-bhajans"],
};

const devi = (eyebrow: string, title: string, lead: string, related: string[]): HeritageGuide => ({
  ...maaDurga,
  eyebrow,
  title,
  paragraphs: [lead, maaDurga.paragraphs[0], maaDurga.paragraphs[1], `This piece places her at the centre of a red-and-white Aipan mandala. ${standNote}`],
  crafts: ["aipan"],
  questions: [
    maaDurga.questions[0],
    { question: "Where should I place it?", answer: "In a home temple or on a clean shelf facing the room. During Navratri many families light a diya before the Devi each evening." },
    { question: "Is it a good Navratri or Kanya Pujan gift?", answer: "Yes. Its size suits return gifts for Navratri, Kanya Pujan, a jagran or a housewarming. Share your quantity and date with Sneha to confirm timing." },
  ],
  related,
});
const maaDurgaDecor = devi("The Devi of Navratri", "Who is Maa Durga?", "Maa Durga is the Goddess as protector: she rides a lion, carries the weapons the gods gave her, and is worshipped across India, above all in the nine nights of Navratri.", ["maa-durga-aipan-frame", "mata-rani-aipan-art-decor", "aipan-art-steel-pooja-thali"]);
const mataRaniDecor = devi("Jai Mata Di", "Who is Mata Rani?", "Mata Rani, the Mother Queen, is the loving name devotees in north India give the Devi, most often Maa Durga and her shrine forms such as Vaishno Devi. Jagrans, Navratri bhajans and the greeting Jai Mata Di all call her by it.", ["maa-durga-aipan-art-decor", "maa-durga-aipan-frame", "aipan-art-steel-pooja-thali"]);

const goluDevtaDecor: HeritageGuide = {
  ...goluDevta,
  paragraphs: [goluDevta.paragraphs[0], goluDevta.paragraphs[1], `He is usually shown as he is here, riding a white horse. ${standNote}`],
  crafts: ["aipan"],
  questions: [
    { question: "Why is Golu Devta shown on a white horse?", answer: "Folk songs of Kumaon describe him riding a white horse as he travels to deliver justice, and temple images and paintings across the region show him this way." },
    { question: "Where should I keep it?", answer: "In the home temple, where the family prays together. Families living outside Uttarakhand often keep the kul devta close in this way." },
  ],
  related: ["golu-devta-aipan-frame", "set-of-2-om-mandir-bells", "neem-karoli-baba-ji-aipan-art-wall-hanging"],
};

const hanuman: HeritageGuide = {
  eyebrow: "Sankat Mochan",
  title: "Who is Hanuman?",
  paragraphs: [
    "Hanuman is the great devotee of Shri Ram in the Ramayana. He is traditionally believed to be the spiritual son of Vayu, the wind god, and is counted among the chiranjivi, the immortals who remain on earth.",
    "His feats are the ones children grow up hearing: the leap across the sea to Lanka to find Sita, and carrying a whole mountain back so that the Sanjeevani herb could save Lakshmana. Devotees pray to him for strength, courage and protection from fear, and call him Sankat Mochan, the remover of troubles.",
    "Many families worship him on Tuesdays and Saturdays and recite the Hanuman Chalisa. A small Hanuman keychain is an easy way to carry that remembrance on your keys or bag every day.",
  ],
  facts: [
    { label: "Devotion", value: "Shri Ram" },
    { label: "Days of worship", value: "Tuesday and Saturday" },
    { label: "Hymn", value: "Hanuman Chalisa" },
  ],
  questions: [
    { question: "Why do people carry a Hanuman image with them?", answer: "Devotees believe Hanuman protects those who remember him from fear and harm, so many keep his image on keys, in the car or in a wallet." },
    { question: "Can I order Hanuman keychains in bulk?", answer: "Yes. They suit Hanuman Jayanti, a Sundarkand path, a bhandara or return gifts. Sneha offers bulk pricing that depends on quantity." },
  ],
  related: ["hanuman-chalisa-chanting-box-with-10-devotional-bhajans", "neem-karoli-baba-ji-aipan-art-wall-hanging", "guardian-bell-keychain"],
  sources: [wiki("Hanuman", "Hanuman"), wiki("Hanuman Chalisa", "Hanuman_Chalisa")],
};

const poojaThali: HeritageGuide = {
  eyebrow: "The plate that holds the puja",
  title: "Why the pooja thali matters",
  paragraphs: [
    "The pooja thali carries everything a puja needs: the diya, roli and akshat (unbroken rice), flowers, incense and prasad. It is the plate offered in aarti, and in many homes the same thali is used for years and kept only for worship.",
    "During Navratri, families perform Kanya Pujan on Ashtami or Navami: young girls are welcomed as forms of the Devi, their feet are washed, and they are fed and given gifts. A thali of their own is a lasting gift they can take home.",
    "This 8-inch steel thali carries hand-painted Kumaoni Aipan, the same red-and-white art that is drawn on floors and doorsteps before every puja in Kumaon.",
  ],
  crafts: ["aipan"],
  questions: [
    { question: "What goes on a pooja thali?", answer: "Usually a diya, roli or kumkum, akshat, a few flowers, incense, a small bell and prasad. For Raksha Bandhan the rakhi is added; for Karwa Chauth, the karwa and channi." },
    { question: "How do I care for the painted thali?", answer: "Wipe it gently and avoid scrubbing the painted Aipan or soaking it for long, so the artwork stays bright." },
  ],
  related: ["roli-chawal", "karwa-chauth-pooja-set", "maa-durga-aipan-art-decor"],
  sources: [wiki("Kanya Puja", "Kanya_Puja"), aipanSource],
};

const karwaChauth: HeritageGuide = {
  eyebrow: "The fast for the moon",
  title: "What is Karwa Chauth?",
  paragraphs: [
    "Karwa Chauth is the fast kept by married women in north and west India and Nepal, falling in October or November on the fourth day of the waning moon in the month of Kartika. Its name comes from the karwa, the small pot used in the puja, and chauth, the fourth day.",
    "Women fast from before sunrise until the moon rises, often after a pre-dawn meal of sargi. In the evening they gather for the katha, and when the moon appears they look at it through a channi (sieve), offer water to it from the karwa or lota, and then see their husband’s face before breaking the fast.",
    "This set brings together the thali, lota, channi and diya that the evening puja needs, prepared to order so that it reaches you in time.",
  ],
  facts: [
    { label: "When", value: "Kartika Krishna Chaturthi, October or November" },
    { label: "Set includes", value: "Thali, lota, channi and diya" },
  ],
  questions: [
    { question: "Why is the moon seen through a sieve on Karwa Chauth?", answer: "It is part of the ritual that ends the fast: the woman looks at the moon through the channi, offers it water, and then looks at her husband. Families explain its meaning in different ways, but the order of the ritual is widely shared." },
    { question: "How early should I order?", answer: "At least a week before Karwa Chauth. Each set takes about 3–4 days to prepare after the order, before it is sent." },
  ],
  related: ["aipan-art-steel-pooja-thali", "roli-chawal", "3-layer-lotus-brass-diya"],
  sources: [wiki("Karva Chauth", "Karva_Chauth")],
};

const aipanArt: HeritageGuide = {
  eyebrow: "The ritual art of Kumaon",
  title: "What is Aipan?",
  paragraphs: [
    "Aipan is the folk art Kumaoni women have drawn for generations to make a place ready for worship. The ground is coated with geru, a red ochre clay, and the designs are drawn on it in biswar, a paste of soaked rice, using the fingertips.",
    "Each festival and ceremony has its own forms. Lakshmi’s footprints lead from the doorway to the pooja room on Diwali; chowkis, or seats, are drawn for particular deities; and dots, lines, lotuses and swastiks fill the borders. Because it was drawn fresh on floors and doorsteps, the art lived in daily ritual rather than on walls.",
    "Uttarakhand Aipan is now a registered Geographical Indication. Sneha paints the same red-and-white vocabulary by hand in acrylic in her Pithoragarh studio, so the art can last on a wall, a bag or a mirror.",
  ],
  facts: [
    { label: "Region", value: "Kumaon, Uttarakhand" },
    { label: "Traditional colours", value: "Geru red and rice-paste white" },
    { label: "Status", value: "Geographical Indication" },
  ],
  questions: [
    { question: "Is Aipan the same as rangoli?", answer: "They are related floor arts, but Aipan is specific to Kumaon. It traditionally uses only red geru and white rice paste and has its own fixed forms for each ritual." },
    { question: "Can I order Aipan pieces in bulk?", answer: "Yes. Aipan wall hangings are often ordered as wedding return gifts and corporate gifts, and custom sizes are possible. Pricing depends on quantity and customisation." },
  ],
  related: ["handmade-aipan-spiritual-decor", "handcrafted-aipan-mirror", "handmade-aipan-canvas-bag"],
  guide: { href: "/aipan-art", label: "Read our guide to Aipan art" },
  sources: [aipanSource],
};
const aipanEveryday: HeritageGuide = {
  ...aipanArt,
  eyebrow: "Kumaoni Aipan, for every day",
  paragraphs: [aipanArt.paragraphs[0], aipanArt.paragraphs[1], "This piece takes that ritual art off the floor and into daily life. Sneha paints the red-and-white motifs by hand in her Pithoragarh studio, so no two are exactly alike."],
  related: ["traditional-aipan-art-wall-hanging", "customised-aipan-nameplate", "aipan-art-steel-pooja-thali"],
};
const aipanNameplate: HeritageGuide = {
  ...aipanArt,
  eyebrow: "Aipan at the threshold",
  title: "Why Aipan belongs at the door",
  paragraphs: [
    "In Kumaon, the doorstep is where Aipan begins. Before a festival, a wedding or a griha pravesh, women coat the threshold in red geru and draw rice-paste borders and Lakshmi’s footprints so that the home is ready to welcome the gods and guests.",
    aipanArt.paragraphs[0],
    "This nameplate keeps that welcome at your entrance all year: Aipan borders, mirror work and small bells around your family’s name. Only the name changes; the artwork stays as shown.",
  ],
  questions: [
    { question: "Can I change the design?", answer: "Only the name can be customised. The Aipan design and couple cutout stay as shown. Share the exact spelling with Sneha before ordering." },
    aipanArt.questions[0],
  ],
  related: ["traditional-aipan-art-wall-hanging", "lotus-bandarwar", "subh-labh-bandarwar"],
};

const pahadSources = [wiki("Uttarakhand", "Uttarakhand"), wiki("Kumaoni people", "Kumaoni_people")];
const pahad: HeritageGuide = {
  eyebrow: "Devbhoomi, the land of the gods",
  title: "A little piece of the pahad",
  paragraphs: [
    "Uttarakhand became the 27th state of India on 9 November 2000. Its hills fall into two regions, Kumaon and Garhwal, and it is called Devbhoomi, the land of the gods, for the temples and pilgrimages that fill it.",
    "Kumaoni dress is how the pahad is recognised far from home: men in the Pahadi topi, and women in the nath and the pichhaura, the red-and-saffron odhni worn for weddings and religious occasions. These small pieces carry those figures, painted on MDF in Sneha’s studio in Pithoragarh.",
    "For anyone working or studying away from Uttarakhand, they are an everyday reminder of home; for visitors, a souvenir that is actually from the hills.",
  ],
  facts: [
    { label: "State since", value: "9 November 2000" },
    { label: "Regions", value: "Kumaon and Garhwal" },
  ],
  questions: [
    { question: "What does pahadi mean?", answer: "Pahadi simply means ‘of the hills’. In Uttarakhand it describes the people, languages, food and culture of Kumaon and Garhwal." },
    { question: "Can I order these as return gifts?", answer: "Yes. Bulk orders are accepted for weddings, Uttarakhand community events and corporate gifts. Share your quantity and date with Sneha." },
  ],
  related: ["traditional-pahadi-topi", "i-uttarakhand-fridge-magnet", "pahadi-couple-keychain"],
  sources: pahadSources,
};

const souvenirMagnet: HeritageGuide = {
  eyebrow: "Landmarks of Pithoragarh",
  title: "Om Parvat, Adi Kailash and Chholiya",
  paragraphs: [
    "Om Parvat stands on the India–Nepal border in Pithoragarh district. It takes its name from the snow on its south face, which settles in the gullies of dark rock in the shape of the Devanagari ॐ. The pattern is clearest between late June and October.",
    "Adi Kailash, also called Chota Kailash or Jolingkong, rises in the same district above the sacred Parvati Tal and Gauri Kund lakes, and the Adi Kailash yatra takes pilgrims through the Kuti and Darma valleys to see it.",
    "Chholiya is the sword dance of Kumaon. It began as the dance that leads a marriage procession and is now performed at many auspicious occasions, especially in Almora, Bageshwar, Champawat and Pithoragarh. These magnets put all three on your fridge.",
  ],
  facts: [
    { label: "District", value: "Pithoragarh, Uttarakhand" },
    { label: "Size", value: "3-inch high-gloss print" },
  ],
  questions: [
    { question: "Where is Om Parvat?", answer: "On the India–Nepal border in Pithoragarh district of Uttarakhand. Pilgrims see it on the Adi Kailash and Om Parvat yatra." },
    { question: "What is Chholiya?", answer: "A Kumaoni sword-and-shield dance performed to drums and pipes, traditionally leading a wedding procession. It is one of the best-known symbols of Kumaoni culture." },
  ],
  related: ["i-uttarakhand-fridge-magnet", "pahadi-happy-couple-fridge-magnet", "traditional-pahadi-topi"],
  sources: [wiki("Om Parvat", "Om_Parvat"), wiki("Adi Kailash", "Adi_Kailash"), wiki("Chholiya", "Chholiya")],
};

const pahadiTopi: HeritageGuide = {
  ...pahad,
  eyebrow: "Worn with pride in the pahad",
  title: "The Pahadi topi",
  paragraphs: [
    "In Kumaon and Garhwal the topi is part of how men dress for anything that matters: a wedding, a puja, a festival or a village gathering. Grooms and elders wear it, and it has become a familiar sign of Pahadi identity at cultural events.",
    pahad.paragraphs[0],
    "This cotton topi has a universal fit and Kumaoni-inspired detailing. It suits weddings, cultural programmes and photographs, and it travels well as a gift from Uttarakhand.",
  ],
  questions: [
    { question: "Can I order topis for a wedding or event?", answer: "Yes. Bulk orders are accepted. Colours and designs vary with availability, so confirm the design, quantity and timing with Sneha before ordering." },
    pahad.questions[0],
  ],
  related: ["barati-badge", "traditional-pahadi-jwellery-display-frame", "gloss-fridge-magnet"],
  sources: [wiki("Chholiya", "Chholiya"), ...pahadSources],
};

const pahadiJewellery: HeritageGuide = {
  eyebrow: "Heirlooms of Kumaon",
  title: "Traditional Pahadi jewellery",
  paragraphs: [
    "Kumaoni and Garhwali women’s jewellery is handed down from mother to daughter and brought out for weddings and festivals. The nath, a large nose ring, is the best known; a bride’s nath is often a family heirloom. The galobandh is a choker of small gold pieces set on a dark cloth band, and the pauchi is a broad wrist ornament.",
    "Mangtika on the forehead, the pahadi mala and silver anklets complete the look, worn with the red-and-saffron pichhaura.",
    "This frame gives those pieces a home on the wall instead of in a locker, set against an Aipan-inspired background. Homestays, cafés and cultural centres also use it to show visitors what Kumaoni jewellery looks like.",
  ],
  crafts: ["aipan", "pichora"],
  questions: [
    { question: "Which pieces can I display in it?", answer: "Pauchi, mangtika, nath, galobandh, pahadi mala and similar pieces. Share the pieces you want to display with Sneha to check the fit before ordering." },
    { question: "Who orders this frame?", answer: "Families who want to display heirloom jewellery, and homestays, resorts, boutiques, museums and cafés that want a piece of Uttarakhand culture on the wall." },
  ],
  related: ["traditional-pahadi-topi", "handmade-aipan-wall-decor-with-pichora-background", "pahadi-girl-keychain"],
  sources: pahadSources,
};

const baraat: HeritageGuide = {
  eyebrow: "Baraatis and ladkiwale",
  title: "The Kumaoni baraat",
  paragraphs: [
    "A Kumaoni wedding is announced by its procession. Chholiya dancers, with swords, shields and the beat of the dhol and damau, traditionally lead the baraat to the bride’s home, and the men walk in Pahadi topis while the women wear the pichhaura.",
    "At a big wedding the two sides, the baraatis who come with the groom and the ladkiwale who receive them, mix quickly. A badge is a playful way to show which side you are on, and it makes the group photographs.",
    "These badges are printed with Hindi lettering and Pahadi illustrations, and can be customised for your family.",
  ],
  facts: [
    { label: "Size", value: "48 mm badges" },
    { label: "Customisation", value: "Available on request" },
  ],
  questions: [
    { question: "What is Chholiya?", answer: "A Kumaoni sword dance that began as the dance leading a marriage procession and is now performed at many auspicious occasions." },
    { question: "How many should I order?", answer: "Count everyone in the baraat or the bride’s party and add a few spare. Share the number and your wedding date with Sneha so she can confirm timing." },
  ],
  related: ["traditional-pahadi-topi", "wedding-brooch-collection", "barati-badge-female-design"],
  sources: [wiki("Chholiya", "Chholiya"), wiki("Kumaoni people", "Kumaoni_people")],
};

const rakshaBandhan: HeritageGuide = {
  eyebrow: "The thread of protection",
  title: "What is Raksha Bandhan?",
  paragraphs: [
    "Raksha Bandhan, ‘the bond of protection’, falls on the full moon at the end of the Hindu month of Shravana, usually in August. Sisters tie a rakhi, a sacred thread or amulet, on their brothers’ wrists and pray for their wellbeing; brothers give a gift in return and promise to stand by them.",
    "Before the rakhi is tied, the sister applies a tilak of roli with a few grains of akshat, unbroken rice, on her brother’s forehead, performs a small aarti and offers sweets. Roli and akshat appear on almost every pooja thali for the same reason: they mark the moment as auspicious.",
    "Sneha’s rakhis are handmade on MDF, and the roli-chawal pack and Rakhi hamper complete the thali.",
  ],
  facts: [
    { label: "When", value: "Shravana Purnima, usually August" },
    { label: "Thali", value: "Rakhi, roli, akshat, diya and sweets" },
  ],
  questions: [
    { question: "Why are rice grains used with roli?", answer: "Akshat means unbroken. Whole rice grains are offered to wish completeness and prosperity, and they hold the roli tilak in place." },
    { question: "When should I order rakhis by post?", answer: "Order at least two weeks before Raksha Bandhan if the rakhi has to travel, and tell Sneha the date you need it by." },
  ],
  related: ["handmade-rakhi", "roli-chawal", "rakhii-hamper"],
  sources: [wiki("Raksha Bandhan", "Raksha_Bandhan")],
};

const templeBells: HeritageGuide = {
  eyebrow: "The sound before prayer",
  title: "Why temples ring a bell",
  paragraphs: [
    "The ghanta, or temple bell, is used in Hindu, Jain and Buddhist worship. Devotees ring it as they enter a temple, and it rings through the aarti, to fix the mind on prayer and announce the offering.",
    "In Kumaon bells mean something more. At Golu Devta’s temples, families offer a bell once a prayer has been answered, and at Chitai near Almora hundreds of them hang along the paths.",
    "This set of two 2-inch metal bells carries the Om symbol, for a home temple, a pooja room door or a festive gift.",
  ],
  facts: [{ label: "Set", value: "2 bells, 2 inches, Om design" }],
  questions: [
    { question: "Where should I hang Om bells at home?", answer: "On either side of the home temple, or at the pooja room door so they ring when someone enters." },
    { question: "Can I order them as return gifts?", answer: "Yes, for housewarmings, Diwali and pujas. They are sold in sets of two, and bulk orders are accepted." },
  ],
  related: ["golu-devta-aipan-art-decor", "3-layer-lotus-brass-diya", "lotus-bandarwar"],
  sources: [wiki("Ghanta", "Ghanta"), { title: "Goludev of Chitai", publisher: "Sahapedia", href: "https://www.sahapedia.org/goludev-of-chitai" }],
};

const lotusSources = [wiki("Nelumbo nucifera", "Nelumbo_nucifera")];
const lotusDiya: HeritageGuide = {
  eyebrow: "Light on a lotus",
  title: "The diya and the lotus",
  paragraphs: [
    "A diya is an oil lamp of clay, brass or silver, with a cotton wick in oil or ghee. It is lit in Hindu, Sikh, Buddhist and Jain worship, and stands for the victory of light over darkness, above all at Diwali, which marks Shri Ram’s return to Ayodhya.",
    "The lotus is India’s national flower and the seat of Goddess Lakshmi, who is shown standing or sitting on one. A lotus-shaped diya brings the two together, which is why it is so often lit for Lakshmi puja on Diwali.",
    "This three-layer brass lotus diya suits daily pooja, Diwali and housewarmings, and is a lasting return gift.",
  ],
  questions: [
    { question: "How do I clean a brass diya?", answer: "Wipe it with a soft dry cloth after use. For darkened brass, a little lemon and salt followed by a dry wipe restores the shine." },
    { question: "Is it a good Diwali or housewarming gift?", answer: "Yes. A diya is one of the most traditional gifts for Diwali, a griha pravesh or a wedding." },
  ],
  related: ["shree-ram-aipan-tea-light-holder-ram-mandir-inspired-decor", "set-of-2-om-mandir-bells", "lotus-bandarwar"],
  sources: [wiki("Diya (lamp)", "Diya_(lamp)"), ...lotusSources],
};

const lotusBandhanwar: HeritageGuide = {
  eyebrow: "A lotus at the door",
  title: "The lotus bandhanwar",
  paragraphs: [
    "A toran, or bandhanwar, was traditionally made by tying mango leaves and marigold garlands across the main door for festivals and weddings. The custom is old enough to appear in the Mahabharata, where torana means a festooned doorway.",
    "The lotus is India’s national flower and the seat of Goddess Lakshmi, which makes it a natural motif for a doorway that welcomes her at Diwali.",
    "This 40-inch bandhanwar has a jute base, blue lotus motifs and hanging tassels, so the welcome stays up long after fresh leaves would have dried.",
  ],
  crafts: ["bandhanwar"],
  questions: [
    { question: "When should I put up a bandhanwar?", answer: "Traditionally before Diwali, Navratri, a wedding or a griha pravesh, but many homes keep one on the main door all year." },
  ],
  related: ["shree-lakshmi-ganesh-bandarwar", "subh-labh-bandarwar", "3-layer-lotus-brass-diya"],
  sources: [wiki("Torana (art)", "Torana_(art)"), ...lotusSources],
};

const japa: HeritageGuide = {
  eyebrow: "Counting the name",
  title: "What is japa?",
  paragraphs: [
    "Japa is the repetition of a mantra or a name of God, such as Ram, Om Namah Shivaya or the Gayatri mantra. Traditionally it is counted on a japamala, a string usually of 108 beads, with one round of the mala making 108 repetitions.",
    "A digital finger counter does the same counting without a mala: one press for each chant, with a reset button to start a new round. It suits long sankalps, group jaap and anyone who chants while walking or travelling.",
    "The counter is battery-operated, with an adjustable finger strap, and is ordered in tens for satsangs and groups.",
  ],
  facts: [
    { label: "Mala", value: "Usually 108 beads" },
    { label: "Minimum order", value: "10 counters" },
  ],
  questions: [
    { question: "Why 108?", answer: "A full mala usually has 108 beads, so one round is 108 chants. Smaller malas use factors of 108, such as 54 or 27." },
  ],
  related: ["ram-naam-frame", "hanuman-chalisa-chanting-box-with-10-devotional-bhajans", "set-of-2-om-mandir-bells"],
  sources: [wiki("Japamala", "Japamala")],
};

const ittar: HeritageGuide = {
  eyebrow: "Fragrance without alcohol",
  title: "What is ittar?",
  paragraphs: [
    "Ittar, or attar, is India’s traditional perfume oil. Flowers, herbs and spices are distilled with water, and the fragrant oil is traditionally carried into a base such as sandalwood oil and left to age.",
    "Because it is oil rather than spray, ittar is alcohol-free and is worn in small dabs on the wrist or behind the ear. It is offered at shrines, worn for prayers and festivals, and given as a gift.",
    "These 5 ml bottles come in four fragrances: Ante Hayati, Shanaya, Magnetic and Maruf Pink.",
  ],
  questions: [
    { question: "How do I wear ittar?", answer: "Dab a little on the wrists, neck or behind the ears. A small amount lasts for hours." },
  ],
  related: ["the-happiness-box", "grace-gift-bag"],
  sources: [wiki("Attar", "Attar")],
};

const pichwaiJar: HeritageGuide = {
  ...shrinathjiPotli,
  eyebrow: "The art of Nathdwara",
  title: "What is Pichwai?",
  paragraphs: [
    "Pichwai, ‘that which hangs at the back’, are large devotional paintings on cloth made to hang behind the image of Shrinathji at his temple in Nathdwara, Rajasthan. They depict his leelas, with lotuses, cows, gopis and the seasons of Braj.",
    shrinathjiParagraphs[0],
    "These jars borrow the Pichwai palette and motifs for a gift: two jars in a reusable gift bag, ready for weddings, festivals and return gifts.",
  ],
  related: ["srinath-ji-potli-bags", "shrinathji-bandarwar", "dry-fruit-potli-set-of-25"],
};

const evilEye: HeritageGuide = {
  eyebrow: "Nazar and the charm",
  title: "Why people carry an evil eye",
  paragraphs: [
    "Belief in the evil eye, nazar, the harm a jealous or envious look can do, is found across India, the Middle East and the Mediterranean. Amulets against it have been found dating back about 5,000 years.",
    "The best-known protection is the nazar amulet itself, a blue eye that is believed to look back and turn the gaze away. In India, the same idea lies behind the kala tika on a child’s cheek and the lemon and chillies hung at shop doors.",
    "This keychain pairs an evil eye charm with a small metal bell, in Antique Gold or Antique Copper, for bike, car or house keys.",
  ],
  questions: [
    { question: "Is it a good gift for a rider?", answer: "Yes. Riders often hang a bell and an evil eye charm from their keys as a token of protection on the road." },
  ],
  related: ["lord-hanuman-keychain", "pahadi-couple-keychain"],
  sources: [wiki("Evil eye", "Evil_eye")],
};

export const productHeritage: Record<string, HeritageGuide> = {
  "neem-karoli-baba-ji-aipan-art-wall-hanging": neemKaroliBaba,
  "shree-ram-aipan-tea-light-holder-ram-mandir-inspired-decor": shriRamLamp,
  "ram-lalla-dashboard-idol": ramLalla,
  "ram-naam-frame": ramNaam,
  "silver-ram-darbar-frame-tulsii-combo-pack": ramDarbar,
  "maa-durga-aipan-frame": maaDurga,
  "golu-devta-aipan-frame": goluDevta,
  "shrinathji-bandarwar": shrinathjiBandhanwar,
  "srinath-ji-potli-bags": shrinathjiPotli,
  "ganesh-aipan-wall-hanging": ganesha,
  "handmade-ganesh-aipan-wall-decor": ganesha,
  "shree-lakshmi-ganesh-bandarwar": lakshmiGanesh,
  "subh-labh-bandarwar": shubhLabh,
  "handmade-om-aipan-wall-frame": om,
  "om-aipan-wall-decor": om,
  "om-aipan-wall-decor-90366ff1": om,
  "hanuman-chalisa-chanting-box-with-10-devotional-bhajans": hanumanChalisa,
  "handmade-aipan-wall-decor-with-pichora-background": pichoraWall,
  "handmade-aipan-spiritual-decor": spiritualDecor,
  "neem-karoli-baba-ji-aipan-art-decor": neemKaroliBabaDecor,
  "maa-durga-aipan-art-decor": maaDurgaDecor,
  "mata-rani-aipan-art-decor": mataRaniDecor,
  "golu-devta-aipan-art-decor": goluDevtaDecor,
  "lord-hanuman-keychain": hanuman,
  "aipan-art-steel-pooja-thali": poojaThali,
  "karwa-chauth-pooja-set": karwaChauth,
  "traditional-aipan-art-wall-hanging": aipanArt,
  "handcrafted-aipan-mirror": aipanEveryday,
  "handmade-aipan-canvas-bag": aipanEveryday,
  "customised-aipan-nameplate": aipanNameplate,
  "gloss-fridge-magnet": souvenirMagnet,
  "i-uttarakhand-fridge-magnet": pahad,
  "i-uttarakhand-couple-keychain": pahad,
  "pahadi-happy-couple-fridge-magnet": pahad,
  "pahadi-couple-keychain": pahad,
  "handmade-pahadi-keychain-pahadi-chhora": pahad,
  "pahadi-ladka-keychain": pahad,
  "pahadi-girl-keychain": pahad,
  "pahadi-girl-mdf-keychain": pahad,
  "traditional-pahadi-topi": pahadiTopi,
  "traditional-pahadi-jwellery-display-frame": pahadiJewellery,
  "barati-badge": baraat,
  "barati-badge-female-design": baraat,
  "wedding-brooch-collection": baraat,
  "handmade-rakhi": rakshaBandhan,
  "roli-chawal": rakshaBandhan,
  "rakhii-hamper": rakshaBandhan,
  "set-of-2-om-mandir-bells": templeBells,
  "3-layer-lotus-brass-diya": lotusDiya,
  "lotus-bandarwar": lotusBandhanwar,
  "mantra-chant-counter": japa,
  "premium-ittar": ittar,
  "pichwai-jar-gift-combo": pichwaiJar,
  "guardian-bell-keychain": evilEye,
};
