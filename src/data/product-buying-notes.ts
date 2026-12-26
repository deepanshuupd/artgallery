/**
 * A short note on each piece, keyed by product slug: what you notice when you look at the
 * real thing, why Sneha made it (where she has said so), and what to settle before ordering.
 *
 * Editorial rules
 * - Write from the product's own photographs, listing and saved story. Never invent a memory,
 *   a customer or a habit ("people often..."), and never name or paste another shop.
 * - Sizes, materials and what is included come from the listing. If it doesn't say, say so.
 * - Quote customers only from customer-notes.ts, word for word, and don't guess which piece
 *   they bought.
 * - Use another name for a thing (toran, Goljyu, saunf) once, where a person would say it.
 *   No lists of search terms, no "perfect for", no stock praise.
 * - Let the length follow what there is to say. Two lines are fine.
 * - Who a deity is and what a craft means belong in product-heritage.ts.
 */
export type BuyingNote = { title: string; paragraphs: string[] };

export const productBuyingNotes: Record<string, BuyingNote> = {
  // Frames and wall decor
  "golu-devta-aipan-frame": {
    title: "Goljyu in a 14-inch frame",
    paragraphs: [
      "Golu Devta sits on his white horse in a small dark circle, and ring after ring of white Aipan runs outwards from him until it meets the orange of the Pichora print. One of our photographs shows the frame held up against the houses on the hillside, which gives you a fair idea of its size.",
      "It has glass in front and needs a proper wall. If yours is a rented room or a small mandir, the 8-inch Golu Devta on a wooden stand needs no nail.",
    ],
  },
  "golu-devta-aipan-art-decor": {
    title: "Made small for return gifts",
    paragraphs: [
      "This one began with a practical problem: finding a return gift for a wedding or family function that is small, means something and is easy to carry home. So this Golu Devta ji piece is 8 inches, with a wooden stand.",
      "The white flowers and comb-like strokes around him are Aipan on red. Nothing has to be nailed up, so it can go on a shelf, a desk or in the mandir. For a function, tell Sneha the count and the date together.",
    ],
  },
  "ganesh-aipan-wall-hanging": {
    title: "Triangles filled with fine white lines",
    paragraphs: [
      "Most of this Ganesha is line work: a wide band of triangles filled with thin white strokes, then a ring of curls, then comb-like points at the rim.",
      "There is a hook at the back for the wall. The little easel in the picture is a wooden stand, which you can ask for. The details mention mirror work, but the piece photographed here has none, so check with Sneha which one you will get. At 2 mm the board is thin and light, so keep it away from rain and damp walls.",
    ],
  },
  "handmade-ganesh-aipan-wall-decor": {
    title: "The Ganesha with a ring of mirrors",
    paragraphs: [
      "We have two round 12-inch Ganeshas, and this is how to tell them apart: this one has small round mirrors set in a circle near the edge, and big leaf-shaped petals around the centre. In daylight the mirrors pick up the sky.",
      "The listing doesn’t say how it is fixed to a wall, so check that with Sneha if you don’t plan to stand it on an easel as we did for the photo.",
    ],
  },
  "maa-durga-aipan-frame": {
    title: "Maa Durga, before and after framing",
    paragraphs: [
      "The third photograph shows the round piece on the worktable before it went into its frame. You can see the white Aipan border properly there: a band of triangles outside, a rope-like ring inside, and Maa with her lion in the middle.",
      "Framed, it sits on an orange Pichora-style background with a plain black border. You choose the front. Glass is clearer; a fibre sheet is lighter and safer if the frame has to travel. Say which one when you order.",
    ],
  },
  "maa-durga-aipan-art-decor": {
    title: "White fans all the way round",
    paragraphs: [
      "Each white fan around Maa Durga has its own little compartment, with a curling vine and a line of dots outside. That border is the quickest way to tell this piece from our Mata Rani one, which has flowers and triangles instead.",
      "It is 8 inches across and comes with its wooden stand, so you can bring it out for Navratri and put it away again, or leave it in the mandir all year.",
    ],
  },
  "mata-rani-aipan-art-decor": {
    title: "Mata Rani, for a shelf or a chowki",
    paragraphs: [
      "Sneha wanted something for gifting that people could easily carry, and the small devotional pieces came out of that. This is the Mata Rani one: 8 inches, on a wooden stand, with white flowers tucked between triangles along the rim.",
      "If it is for guests at a jagran, order early. These are made by hand and a large number takes time.",
    ],
  },
  "handmade-om-aipan-wall-frame": {
    title: "Our biggest Om",
    paragraphs: [
      "Sixteen inches each way, behind glass, in a black frame. The painted circle is all red and white, and there is a wide cream border and a thin gold line around it, so it looks calmer than the pieces with a Pichora background.",
      "Cut a 16-inch square of newspaper and hold it to the wall before you decide. It is bigger than it looks on a phone.",
    ],
  },
  "om-aipan-wall-decor": {
    title: "Two Oms under Design 1",
    paragraphs: [
      "There are two photographs here and they are not the same artwork. The first has patterned teardrop shapes, a ring of white flowers and no mirrors. The second has open lotus shapes and a full ring of round mirrors along the edge.",
      "Send Sneha a screenshot of the one you want, so there is no mix-up. Both are photographed on a small easel outdoors; ask whether a stand comes with yours.",
    ],
  },
  "om-aipan-wall-decor-90366ff1": {
    title: "Design 2 has flowers around the Om",
    paragraphs: [
      "Here the Om sits inside a ring of white flowers, and beyond them are two rows of pointed petals.",
      "It is a light 12-inch board, painted in acrylic colours. Keep it out of the rain, and use a dry cloth on it, not a wet one.",
    ],
  },
  "handmade-aipan-wall-decor-with-pichora-background": {
    title: "Red on orange, like the Pichora itself",
    paragraphs: [
      "The background is the orange-yellow and red of a Kumaoni bride’s Pichora, dots and border included. The Om and its Aipan sit on top of it in red and white. It is a strong mix of colours, and it looks best on a plain wall.",
      "It is 12 × 12 inches, behind glass, and ready to hang. One customer who ordered an Aipan frame from us wrote back, “Specially mummy aur didi ko frame bahut sundar laga.”",
    ],
  },
  "handmade-aipan-spiritual-decor": {
    title: "Pick one, or line up three",
    paragraphs: [
      "Om, Swastik and Ganesha, each 6 inches, each with a circle of little mirrors around the centre. In the first photograph all three stand in a row on the table.",
      "The price is for one piece. When you order, name the design. The small easels are in the pictures but not in the listing, so ask if you need one.",
    ],
  },
  "traditional-aipan-art-wall-hanging": {
    title: "Lakshmi’s footprints, on an 8-inch round",
    paragraphs: [
      "At the centre are a pair of footprints, the way they are drawn at Kumaoni doorways for Diwali. Around them are white petals and a few round mirrors.",
      "We made this one with return gifts in mind, as something guests can put up on their own walls. It can be made in other sizes. For a wedding or an office order, send the number, the size, your date and your city in one message, and Sneha can quote properly.",
    ],
  },
  "neem-karoli-baba-ji-aipan-art-wall-hanging": {
    title: "Baba ji in his checked blanket",
    paragraphs: [
      "In the picture at the centre he has a checked blanket around his shoulders. Around it are twelve inches of red and white Aipan and a ring of small round mirrors.",
      "His name is also written Neeb Karori Baba. For a desk instead of a wall, there is an 8-inch version that shows him with the red temple at Kainchi behind.",
    ],
  },
  "neem-karoli-baba-ji-aipan-art-decor": {
    title: "With the Kainchi temple behind him",
    paragraphs: [
      "The picture in this one has Baba ji in front of the red temple among the trees, with जय नीम करौली बाबा written below. White flowers in pointed petals go around it.",
      "It was made small on purpose, so it could be carried and given. The stand is included. It is an easy one to give someone who went to Kainchi Dham with you.",
    ],
  },
  "ram-naam-frame": {
    title: "राम, written in circles",
    paragraphs: [
      "There is no picture in this frame, only the name. It starts at the centre and goes round in rings, white on red, until it runs off the edges. The dark frame has a woven, basket-like texture.",
      "At 6 × 8 inches it is about as big as a photo frame. The front is fibre, not glass, so there is nothing to shatter on the way.",
    ],
  },
  "traditional-pahadi-jwellery-display-frame": {
    title: "Three windows of Kumaoni jewellery",
    paragraphs: [
      "The tall frame has three turquoise panels with red Aipan bands between them. One holds a nath and a mangtika, one a mala with gold drops, and one a pair of red paunchi. The second frame in the picture has a guloband in the middle.",
      "The pieces are not the same in both, so settle with Sneha exactly which ornaments will be in yours, and ask for the outer size before you choose the wall.",
    ],
  },

  // Chowkis, doors and mirrors
  "aipan": {
    title: "Maa Lakshmi’s charan in the middle",
    paragraphs: [
      "Two white footprints sit inside a six-pointed star, with a ring of petals around them and a border of flowers and yellow dots. In the last photograph the chowki is in use, with a brass Ram Darbar standing on it.",
      "It is made in more than one size, so measure the base of your idols and confirm the size and price before you order. Lace can be added along the edge. Give it at least a week, and longer if it is for Diwali.",
    ],
  },
  "aipan-chowki": {
    title: "Apni chowki, in your size",
    paragraphs: [
      "The design here is a white Swastik inside a wheel of leafy petals, with yellow fans between striped white triangles along the border. It stands on short legs and the sides are plain red.",
      "It is listed at 16 × 16 inches and can be made in other sizes. Put your idols, diya and kalash together on the floor, measure around them, and send Sneha that number. Allow a week for the work, then the courier. Wipe off oil and water the same day.",
    ],
  },
  "handcrafted-aipan-mirror": {
    title: "A small mirror with a wide Aipan border",
    paragraphs: [
      "The mirror is 6 inches and the board around it is 9.5, so the painting gets as much room as the glass. A band of tiny white leaves runs right beside the mirror, and pointed petals with flowers inside them go around the outside.",
      "The glass is small, so it suits an entrance more than a dressing table. Customisation is available if you want another size.",
    ],
  },
  "lotus-bandarwar": {
    title: "Blue lotuses, शुभ on one side and लाभ on the other",
    paragraphs: [
      "Four blue lotuses run across the jute with round beaded motifs between them. At the two ends are little kalash shapes that read शुभ and लाभ. The second picture is the real toran on our table; the first shows how it sits on a door.",
      "It is 40 inches long. Run a tape across the top of your door before you order. If the door is narrower, it can go on the wall just above.",
    ],
  },
  "shree-lakshmi-ganesh-bandarwar": {
    title: "Lakshmi ji and Ganesh ji at the two ends",
    paragraphs: [
      "Between the two figures are five blue and gold peacock-feather shapes with a round blue bead hanging from each. The close-up shows how much work is in it: small mirrors, shells and rows of pearl-white beads.",
      "The figures are at the far ends of a 40-inch strip, so on a narrow door they may not fit. Measure first. Keep the hanging beads clear of diyas and agarbatti.",
    ],
  },
  "shrinathji-bandarwar": {
    title: "Shrinathji at the centre of the door",
    paragraphs: [
      "He is in a gold circle in the middle, with green leaves on both sides and pink, pale blue and maroon flowers at the ends. Find the centre of your door and fix that point first; the rest falls into place.",
      "It is 40 inches long on a jute base. If Shrinathji is the family’s ishta dev, our potli bags have him too.",
    ],
  },
  "subh-labh-bandarwar": {
    title: "Pink lotuses and small mirrors",
    paragraphs: [
      "Four round motifs, half pink lotus and half gold, sit between शुभ and लाभ. Tiny mirrors fill the jute behind them.",
      "Go by the photographs of the toran on the table, not the one on the door. The real piece has tassels at its two ends only. The strip is 40 inches long and 4 inches wide.",
    ],
  },

  // Pooja pieces
  "aipan-art-steel-pooja-thali": {
    title: "A thali you can actually use",
    paragraphs: [
      "The idea was to make something useful and not only good to look at. So the Aipan went on an ordinary heavy steel thali, 8 inches wide, with Ganesha in yellow at the centre and pointed white rays running out to the rim.",
      "It is a good size for a diya, roli, chawal and a few flowers. Sneha also had Kanya Pujan in mind, as a gift for the little girls who come home during Navratri. Keep food off the painted side and put the prasad in a katori.",
    ],
  },
  "karwa-chauth-pooja-set": {
    title: "So you don’t have to hunt for each thing",
    paragraphs: [
      "Thali, lota, channi and diya, painted to match. That was the reason for making it: one set, without going from shop to shop. The photographs show three finishes. One has red beads hanging from the thali, one has white, and one is plain with a yellow border.",
      "Tell Sneha which finish you like. The diya is part of the set even though it isn’t in the pictures. The karwa, sweets and other samagri are not included. Each set is made after you order, so keep a week in hand, plus courier time.",
    ],
  },
  "roli-chawal": {
    title: "Two tiny bottles, red and white",
    paragraphs: [
      "One bottle has roli, the other has rice, and both fit in the palm of a hand. Little bottles like these go into our Rakhi hampers too.",
      "You need at least two pairs to order. If you are posting a rakhi to your brother, put a pair in with it and he has what he needs for the tika.",
    ],
  },
  "ram-lalla-dashboard-idol": {
    title: "Black, with a gold bow",
    paragraphs: [
      "Ram Lalla stands inside a carved arch, all in black, with the bow, arrow and tilak picked out in gold. जय श्री राम is written along the base. If you look at the photographs of our other products, you will spot one standing on the shelf behind them.",
      "It is resin, so it is light. In a car, fix it down firmly and keep it low enough that you can see the road. The listing doesn’t give the height, so ask for it if your space is tight.",
    ],
  },
  "silver-ram-darbar-frame-tulsii-combo-pack": {
    title: "Two small things that go together",
    paragraphs: [
      "The Ram Darbar is a raised, silver-coloured panel inside a clear frame. The Tulsi is smaller than you may expect: the whole plant, with its green leaves and a Swastik on the pot, sits across four fingers.",
      "‘Silver’ here is the colour and finish. Both are light enough for a desk or the front of a car, and they are packed together.",
    ],
  },
  "3-layer-lotus-brass-diya": {
    title: "Pink or yellow petals, brass in the middle",
    paragraphs: [
      "The petals open in three layers and are coloured, one pink and one yellow in our photograph. The bowl that holds the ghee or oil is brass.",
      "Say which colour you want, and ask if both are in stock. Let it cool fully before you wipe it, and use a soft dry cloth so the colour stays.",
    ],
  },
  "shree-ram-aipan-tea-light-holder-ram-mandir-inspired-decor": {
    title: "Wait until it gets dark",
    paragraphs: [
      "Unlit, it is a small orange temple in a red ring, with जय श्री राम cut into it and Aipan on the base. Then you light the tealight, and the whole temple appears on the wall behind, much bigger. All three of our photographs were taken in the dark for that reason.",
      "Put it a little in front of a plain, light wall. The holder is 5 inches. Ask whether a tealight comes with it, and don’t leave the flame alone in a room.",
    ],
  },
  "hanuman-chalisa-chanting-box-with-10-devotional-bhajans": {
    title: "It opens like a little box",
    paragraphs: [
      "Under the lid there is gold lettering that begins जय श्री राम, with a cord and a bead lying across it. Below, श्री राम जय राम जय जय राम glows orange when the light is on.",
      "The switch, the three buttons and the charging point are all at the back. It plays the Hanuman Chalisa and ten bhajans, and it charges with a Type-C cable.",
    ],
  },
  "mantra-chant-counter": {
    title: "For counting jaap without a mala",
    paragraphs: [
      "It goes on the finger with an adjustable strap. There is one big button to count, a small one to reset, and a screen that shows the number. That is all it does.",
      "It comes in white, pink, red and black, and the smallest order is ten. That makes sense for a satsang group or a kirtan at home. If you mind which colours you get, tell Sneha before she packs them.",
    ],
  },
  "set-of-2-om-mandir-bells": {
    title: "An Om for a handle",
    paragraphs: [
      "The Om at the top is what you hold. Below it is a small gold-coloured bell with a silver band. At 2 inches it is a small bell, for a home mandir.",
      "They are sold in pairs only. For return gifts, tell Sneha how many pairs and by when.",
    ],
  },
  "srinath-ji-potli-bags": {
    title: "Shrinathji and four cows",
    paragraphs: [
      "The potli closes with a drawstring at the top and opens out round below. Shrinathji is in the middle with two cows on either side, a flower border and a pointed gold edge. We have photographed it in yellow, peach, mint green, bright pink and red.",
      "It holds prasad, dry fruit or a small gift. The price is for the bag, and the measurements aren’t listed, so ask for them if you have something particular to put inside.",
    ],
  },

  // Keychains
  "handmade-pahadi-keychain-pahadi-chhora": {
    title: "The one who is winking",
    paragraphs: [
      "Red topi, blue waistcoat, one eye closed. His name is painted under him: Pahadi Chhora, a boy from the hills.",
      "He is painted by hand on a 2.5-inch piece of MDF, so no two are exactly alike and the colour of his clothes can change. He is a good one to send to a brother who has gone to the city for work. A dry cloth is enough to clean him.",
    ],
  },
  "pahadi-ladka-keychain": {
    title: "Hands folded, topi on",
    paragraphs: [
      "This boy is saying namaste. He has a red topi, a blue waistcoat over yellow sleeves and a very small smile, and he is the quieter of our two boys. The other one, Pahadi Chhora, winks.",
      "There is a girl with folded hands as well, so the two make a pair.",
    ],
  },
  "pahadi-girl-keychain": {
    title: "Red scarf, black top, orange skirt",
    paragraphs: [
      "She stands with her arms at her sides, with a red scarf over her hair, silver-coloured malas and a white band at the waist. You can hang her on a bag zip as easily as on keys.",
      "Colours change a little from batch to batch. If you want the exact one in the photograph, ask before you order.",
    ],
  },
  "pahadi-girl-mdf-keychain": {
    title: "The one with the big nath",
    paragraphs: [
      "Sneha’s name for this one is Laati. She has a big orange nath, a printed scarf tied at the side and her hands folded in front.",
      "We have another Pahadi girl, who stands straight in an orange skirt, so check the photographs before ordering. If you want both for two sisters, or a mix for an event, just write how many of each.",
    ],
  },
  "meri-pahadan-keychain-pahadi-keychain": {
    title: "First made for our own people",
    paragraphs: [
      "Meri Pahadan was something we first customised for our loved ones, and then kept making. She has an orange scarf, a long plait and a yellow nameplate below that says Meri Pahadan, ‘my girl from the hills’.",
      "It is 2.5 inches with a gloss finish. It could be for your wife or your sister, or a friend from the hills.",
    ],
  },
  "pahadi-couple-keychain": {
    title: "He waves, she smiles",
    paragraphs: [
      "She is in a red-dotted orange scarf and he is in a topi with one arm out, waving. When Kanishak’s parcel arrived in August 2026, the message to us was “Best quality and finishing”.",
      "The boy in Kanishak’s photo has a yellow kurta and orange waistcoat; in our pictures his kurta is blue and the waistcoat yellow. Colours do change from batch to batch. Each one is 2.5 inches and comes in a clear sleeve. For the version with words, see the I love Uttarakhand couple.",
    ],
  },
  "i-uttarakhand-couple-keychain": {
    title: "A couple standing on a blue cloud",
    paragraphs: [
      "The cloud says I Love Uttarakhand. She has a yellow top and an orange scarf; he is in dark blue, waving at somebody. Each piece is painted by hand and then glossed, so you may notice a slightly different smile on yours.",
      "If you want something changed, the smallest order for that is 20 pieces, which works out for a college batch or a trek group.",
    ],
  },
  "lord-hanuman-keychain": {
    title: "Hanuman ji in orange, black and red",
    paragraphs: [
      "It is a square piece with Hanuman ji’s face in bold orange on black and red, with a white tilak on his forehead.",
      "Sneha made it with gifting in mind: something small that a person will use every day. For a large number the price comes down, so give her the count first.",
    ],
  },
  "guardian-bell-keychain": {
    title: "A bell for the bike, a nazar for the rest",
    paragraphs: [
      "The bell is patterned metal, with a blue evil eye beside it on the same ring. The first photograph is Antique Gold, which has a greenish look, and the second is Antique Copper, which is a darker brown. Go by the pictures and not the names.",
      "Tell Sneha which finish you want. If a bell knocking against the bike would bother you, put it on a bag.",
    ],
  },

  // Magnets
  "gloss-fridge-magnet": {
    title: "Three from our side of Uttarakhand",
    paragraphs: [
      "Om Parvat and Adi Kailash are both in Pithoragarh district, where KumaonRang is from, and the Chholiya drummer, drum and stick in the air, belongs to Kumaoni weddings. The two mountains are round magnets. The drummer’s has a shaped edge.",
      "Each is 3 inches with a 30 mm magnet, and holds on a steel almirah as well as a fridge. Order by name. After an Adi Kailash yatra, one makes a small gift for someone at home.",
    ],
  },
  "i-uttarakhand-fridge-magnet": {
    title: "The same couple, for the fridge",
    paragraphs: [
      "You may recognise them from our keychain: the two of them on a blue cloud that says I Love Uttarakhand, his hand in the air. This one goes on the fridge or a steel almirah.",
      "The listing doesn’t give a size. Ask if you need one, or take the keychain as well and give the two together.",
    ],
  },
  "pahadi-happy-couple-fridge-magnet": {
    title: "We owe you a photograph of this one",
    paragraphs: [
      "There is no picture on this page yet, and we would rather say so than let you guess. It is a Pahadi couple on MDF with a glossy finish and a magnet at the back.",
      "Message Sneha and she can send a photo and the size of the one she has. If you would like to see something first, the I love Uttarakhand magnet has a couple on it too.",
    ],
  },
  "personalized-arcylic-fridge-magnet-with-stand": {
    title: "Your photo on the desk, or on the fridge",
    paragraphs: [
      "The picture sits between clear acrylic, held at the four corners, and the stand is a simple clear cross at the back. The sample in the photograph is a painting and not a photo, so drawings work too.",
      "It is 3 × 4 inches, the same shape as an ordinary phone photo. A screenshot or a full-screen picture is longer, so the top or bottom will be cut. Sneha will confirm the crop with you before you order.",
    ],
  },
  "personalized-arcylic-fridge-magnet-without-stand": {
    title: "Crazy Friends, Roomies, Family, Batch 2021–2025",
    paragraphs: [
      "Those are headings from the magnets in our photographs. You can have your picture alone or with a line like that above it, upright or sideways.",
      "Each is 3 × 4 inches and holds to the fridge by magnet. Before you send a group photo, zoom in and check the faces at the edges, because they are the first to go when it is cropped.",
    ],
  },

  // Photo frames
  "customised-a4-photo-frame": {
    title: "One photo, or a whole collage",
    paragraphs: [
      "The frame we photographed has a collage in it: several small pictures behind and one large cut-out in front. If you want something like that, send all the photos together on WhatsApp and say which one should be the big one.",
      "It is A4, and the frame comes in black, white, light brown or dark brown. The best print comes from the original file, sent as a document so that WhatsApp doesn’t shrink it.",
    ],
  },
  "customized-black-photo-frame": {
    title: "Four inches, for one good picture",
    paragraphs: [
      "Ours has a trekker in the snow with a line of text above. It is a sample, and yours will have your own photo.",
      "The picture is square, so choose one with some space around the person. It is a small frame for a table. For a wall or a group photo, take the A4.",
    ],
  },

  // Weddings
  "barati-badge": {
    title: "A baraati in a Kumaoni topi and dark glasses",
    paragraphs: [
      "बाराती is written across the top, and below it is a boy in a patterned Kumaoni topi, a blue waistcoat and sunglasses. The idea was to give the baraat a little Pahadi swag.",
      "You get five badges, each 48 mm across with a pin at the back. There is a matching one for the women in the baraat. Count your baraatis and order in fives.",
    ],
  },
  "barati-badge-female-design": {
    title: "For the women in the baraat",
    paragraphs: [
      "Same maroon, same बाराती, but this one is a woman in a red-bordered orange dupatta, maang tika and sunglasses. A set has five.",
      "It has a safety pin at the back. On a silk saree, pin it at the shoulder pleats, where the cloth is folded and thicker.",
    ],
  },
  "bride-squad-badge-brooch": {
    title: "Pink, white and a small crown",
    paragraphs: [
      "The bride is on the left with her bouquet, Bride Squad is in pink and black beside her, and there is a crown on top. Unlike our बाराती badges, the background is white, so it shows up on dark clothes.",
      "Each badge is packed in its own clear sleeve, which makes it easy to drop one into every girl’s mehendi bag. Five in a set, 48 mm, pin at the back.",
    ],
  },
  "dulhe-ke-jijaji-weeding-badge": {
    title: "How can we forget jijaji?",
    paragraphs: [
      "That was how this badge started. Every wedding has its teasing, and jijaji deserves a little spotlight too. So he gets a title, दूल्हे के जीजाजी, along with a topi and dark glasses.",
      "It is sold singly, so you can buy just the one. The second photograph shows it beside the दूल्हे की बहन badge, and the two together are the obvious pair to give a couple.",
    ],
  },
  "dulhe-ki-bhn-weeding-badge": {
    title: "For the groom’s sister",
    paragraphs: [
      "She isn’t just attending the wedding, as Sneha puts it. The badge says दूल्हे की बहन in white on maroon, over a girl with an orange dupatta, a nath and sunglasses.",
      "One badge, sold on its own. If the groom has more than one sister, order one for each.",
    ],
  },
  "dulhe-ki-cute-bhanji-wedding-badge": {
    title: "The smallest baraati gets one too",
    paragraphs: [
      "दूल्हे की क्यूट भांजी, it says, with a grinning girl in two plaits, a maang tika and sunglasses. In the photographs it nearly covers a palm, so on a small child it will look big.",
      "Let an adult pin it on. If you want a different title, for a bhanja or a chachi, that is made to order and costs a little more. Ask Sneha.",
    ],
  },
  "wedding-brooch-collection": {
    title: "A moustache for the baraat, pearls for the ladkiwale",
    paragraphs: [
      "The बाराती brooch is a red safa with a black moustache swinging below it on two chains. The Ladkiwale one is a magenta oval edged with stones, with two strings of pearl beads.",
      "They are cut from MDF and light on the clothes. The smallest order is two. When you message Sneha, give her two numbers, one for each side of the wedding.",
    ],
  },
  "customised-chocolate-cover-for-gifting-set-of-25": {
    title: "KitKat inside, the two of you outside",
    paragraphs: [
      "The sample has a pale pink wrapper with dark flowers in the corners, a thank-you line and the couple’s picture. Yours can have your own names, photo and message.",
      "The chocolate is included. Sets are 25, 50, 100 or 200. Have the photo and the exact spelling of both names ready, and order 15 to 20 days before the wedding. In the hot months, ask how they will travel.",
    ],
  },
  "dry-fruit-potli-set-of-25": {
    title: "Net outside, gold inside, tied with jute string",
    paragraphs: [
      "The dry fruit is wrapped in gold foil, gathered in white net and tied with a thin jute string, and a small card with the couple’s names hangs from it.",
      "Sets are 25, 50, 100 or 200. Ask which dry fruits go in and how much is in each, because the listing doesn’t say. Order 15 to 20 days ahead so the cards can be printed and every potli tied.",
    ],
  },
  "sauf-cones-set-of-25": {
    title: "Three layers in a clear cone",
    paragraphs: [
      "Colourful saunf at the tip, white mishri in the middle, green saunf on top, and a gold ribbon to close it. Laid out in a circle they look like a chakri, which is how we photographed them.",
      "The last picture shows cones with name stickers. If you want those, send the names when you order. Sets are 25, 50, 100 or 200, and 15 to 20 days’ notice is needed before a wedding.",
    ],
  },

  // Hampers and gifts
  "blush-bloom-gift-box": {
    title: "What you see when the lid opens",
    paragraphs: [
      "A white teddy looks out from the corner. Beside it are a pendant on a card, jhumka-style earrings, a blue flower clutcher, a bracelet in its own case, a lipstick, a perfume, a Dairy Milk, and a dozen bangles with a dark teal scrunchie on top.",
      "It is the fullest of our boxes, and it can be customised. If she wears more silver than gold, or never wears lipstick, tell Sneha. Your message goes on the card, so write it yourself.",
    ],
  },
  "curated-hamper": {
    title: "Start small and change what you like",
    paragraphs: [
      "The same white box, with different things inside: a lilac one, a pink one, a sea-green one and a black one. Each has a pendant, earrings, a bracelet in a clear case, a flower clutcher and a satin scrunchie, with a string of lights around the lid.",
      "This is the one to pick if you want to choose the contents. Tell Sneha your budget and her favourite colour and go from there. The price moves with what you add or remove, and Sneha will confirm the total before you order.",
    ],
  },
  "elegant-glow-gift-box": {
    title: "A checked fabric-look box that she can keep",
    paragraphs: [
      "The box is the difference here. It is a checked one with a lift-up lid, and she can keep her bangles in it afterwards. Inside are two scrunchies, two flower clutchers, a pendant, earrings, a bracelet, a lipstick, a Crispello and a stack of coloured bangles.",
      "Earrings and colours differ from box to box. The finger counter in the first photograph isn’t on the list. If there is a colour she never wears, say so, and send her bangle size along with the order.",
    ],
  },
  "grace-gift-bag": {
    title: "No wrapping needed",
    paragraphs: [
      "The bag is clear with a black edge and a big maroon bow, so everything can be seen from outside: the bangles on one side, the pendant and jhumkas in front, and the bracelet in its case behind.",
      "It also has two scrunchies, a lipstick and a string of lights. Before ordering, find out her bangle size. If you can’t ask her, measure one she already wears.",
    ],
  },
  "the-happiness-box": {
    title: "The teddy is a keychain",
    paragraphs: [
      "The small white bear with a brown ribbon is a keychain, so it can go on her bag. With it in the box are a pendant, a pair of earrings, a flower clutcher and a satin scrunchie, sitting on yellow paper shreds with lights.",
      "There are no bangles or lipstick in this one, so you don’t need to know a size or a shade. That makes it the simplest box to send to a friend.",
    ],
  },
  "pichwai-jar-gift-combo": {
    title: "A white cow on red",
    paragraphs: [
      "Two red jars, each with a white cow in the Pichwai style, a white rim and a lid with a clear, crystal-like knob. They come in a see-through bag with a handle.",
      "Only this design is available. The listing doesn’t say whether they are meant for food, so check that before you fill them with mishri or elaichi.",
    ],
  },
  "premium-ittar": {
    title: "Four boxes, four colours",
    paragraphs: [
      "Ante Hayati is in the orange box, Shanaya in blue, Magnetic in gold and Maruf Pink in pink. The boxes say roll-on, so there is no spray.",
      "Each bottle is 5 ml and has no alcohol. A smell is hard to describe on a page, so tell Sneha what the person usually wears and ask which one is closest. The price is for one bottle.",
    ],
  },
  "rakhii-hamper": {
    title: "For a brother who is far away",
    paragraphs: [
      "If you can’t be there, send Sneha your message, and it goes into the box as a note and straight to your brother’s address. The box has a couple rakhi, ittar, a scented candle, roli, chawal and a string of lights.",
      "The rakhi and the candle change from box to box, so ask for a picture of what is available this year. Order early. Couriers get slow in the week before Raksha Bandhan.",
    ],
  },
  "heart-harmony-couple-mug-hamper": {
    title: "Even the handle is a heart",
    paragraphs: [
      "The two pink mugs are heart-shaped when you look in from the top, and so is the handle. The third photograph shows them as they arrive, lying in shredded paper in a box with a string of lights.",
      "They are ceramic, so wash them by hand. Capacity and microwave use aren’t in the listing, so ask if either matters to you.",
    ],
  },

  // Personalised, wearable and festive
  "customised-aipan-nameplate": {
    title: "Your name, seven bells and a Pahadi couple",
    paragraphs: [
      "The name is painted in white on red. Around it are a line of six-sided mirrors and an Aipan border in yellow and white, and seven small bells hang below. A Pahadi couple stands at the side, and he has one hand out as if he is calling you in.",
      "Only the name changes. Type it exactly as you want it painted, and ask if you want English letters, because the one shown is in Hindi. Put the plate where rain can’t reach. One nameplate customer wrote to us, “Way better then expected”.",
    ],
  },
  "handmade-aipan-canvas-bag": {
    title: "Red circle, off-white cloth, rope handles",
    paragraphs: [
      "Every bag in the photographs has a different design in the circle: leaves, loops, a star, fine rings. The border changes too. Send a screenshot of the one you want, because ‘the red one’ is all of them.",
      "It is 10 × 11 inches, enough for a purse, a bottle and some vegetables. Most laptops won’t go in. Wash it in cool or lukewarm water and don’t brush the design.",
    ],
  },
  "traditional-pahadi-topi": {
    title: "Black topi, Aipan band, one bright strip",
    paragraphs: [
      "The cap is black cotton. A red and white Aipan band goes around it, and a bright checked strip crosses it at an angle with a small gold emblem. The band is different on each one we photographed: triangles, fans, leaves, arches.",
      "It is one size, meant for men. If you need the same band on ten heads for a baraat, ask first, because designs run out.",
    ],
  },
  "handmade-rakhi": {
    title: "दाज्यू, भैजी, ददा, भैया or just ब्रो",
    paragraphs: [
      "Our rakhis say what you actually call him. दाज्यू is the Kumaoni word for elder brother, and भैजी is the Garhwali one. There are also ददा, भैया, भाई, BHAI in English letters, and ब्रो.",
      "The word sits on a small MDF piece, mostly red and white, with pearl beads on both sides. Tell Sneha the word when you order. It is light and flat, so it goes easily into an envelope. Add a pair of roli-chawal bottles if you are posting it.",
    ],
  },

  // Candles
  "big-t-light-candle": {
    title: "A magenta flower with a pink centre",
    paragraphs: [
      "The petals are deep magenta and the middle is pale pink, set on a white base.",
      "It smells of rose. It is the bigger of our two flower tea lights. Burn it on a plate, away from curtains.",
    ],
  },
  "tea-light-candle": {
    title: "A white flower on lavender wax",
    paragraphs: [
      "Purple soya wax in a small clear cup, with a cream-white flower on top. It is scented with lavender, to match the colour.",
      "Keep it on something that can take the heat, and put it out before you sleep.",
    ],
  },
  "handmade-flower-scented-candle": {
    title: "From sky blue to almost navy",
    paragraphs: [
      "These flowers come out in different blues, all with a white centre. They can also come tied in net with a ribbon and our thank-you sticker.",
      "If you like that packing for a birthday or a function, ask for it. Other colours may be possible. The fragrance isn’t written in the listing, so ask about that too.",
    ],
  },
};
