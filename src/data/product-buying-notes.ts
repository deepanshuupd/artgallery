/**
 * "Choosing this piece" notes, keyed by product slug: the other names shoppers use
 * for it, where it goes, who it suits and what to settle before ordering.
 *
 * Editorial rules: write every line for KumaonRang; never paste another shop's text or
 * name another shop. Sizes, materials and what is included come from the product's own
 * listing. If the listing doesn't say, tell the shopper to ask Sneha. Who a deity is and
 * what a craft means belong in product-heritage.ts, so don't repeat them here.
 */
export type BuyingNote = { title: string; paragraphs: string[]; goodFor: string[] };

export const productBuyingNotes: Record<string, BuyingNote> = {
  // Frames and wall decor
  "golu-devta-aipan-frame": {
    title: "Choosing a Golu Devta frame for your home",
    paragraphs: [
      "Families in Kumaon also call him Goljyu, Gwel Devta or Golu Maharaj, and many who have moved to the plains want his picture in the new house. This is our framed version: a 14-inch Golu Devta photo frame with the Aipan painted by hand, a Pichora-inspired back and glass in front.",
      "It is large enough to be the main piece on a pooja room wall. If you have only a shelf or a small mandir, look at the 8-inch Golu Devta Aipan decor with its own wooden stand instead. For a change to the design, message Sneha before you order.",
    ],
    goodFor: ["A pooja room or living room wall", "Griha pravesh and housewarming gifts", "Kumaoni families living away from the hills"],
  },
  "golu-devta-aipan-art-decor": {
    title: "A small Golu Devta for a shelf or mandir",
    paragraphs: [
      "This 8-inch Golu Devta piece stands on its own wooden stand, so it needs no nail in the wall. That suits a rented flat, a hostel room, an office desk or a home temple with little space.",
      "Goljyu is shown on his white horse with red and white Aipan around him. If you want something larger to hang, we also make a 14-inch Golu Devta Aipan frame with glass. For return gifts, send Sneha the number of pieces and your date.",
    ],
    goodFor: ["A home mandir, shelf or desk", "Return gifts at a puja or family function", "Anyone who prays to Goljyu away from home"],
  },
  "ganesh-aipan-wall-hanging": {
    title: "A Ganesha wall hanging for the entrance",
    paragraphs: [
      "Ganesh ji is the usual choice for the wall beside a main door, and this 12-inch Ganesha wall hanging is made with that spot in mind. It is hand-painted on MDF in acrylic colours and has a hook at the back.",
      "Prefer to stand it on a console or in the mandir? Ask Sneha for a wooden stand. Keep it out of rain and damp, and dust it with a dry cloth.",
    ],
    goodFor: ["Home entrance, pooja room or office wall", "Griha pravesh, Diwali and Ganesh Chaturthi", "A first gift for a new home or shop"],
  },
  "handmade-ganesh-aipan-wall-decor": {
    title: "Round Ganesha wall art in Aipan style",
    paragraphs: [
      "A round 12-inch Ganesha, one of two we make in this size. Lord Ganesha sits at the centre and the Aipan-inspired pattern runs around him in acrylic colour on a light 2 mm MDF base.",
      "A circle works well alone above a console table, or in the middle of a wall of smaller frames. Our other 12-inch Ganesha, the Ganesh Aipan wall hanging, has a different pattern and a hook at the back, so compare the photographs of both. Ask Sneha how this one is fixed before you plan the wall.",
    ],
    goodFor: ["Pooja room and living room walls", "Office cabins and reception areas", "Ganesh Chaturthi, Diwali and wedding gifts"],
  },
  "maa-durga-aipan-frame": {
    title: "A Maa Durga frame for the pooja room",
    paragraphs: [
      "A 12-inch Durga Maa photo frame with circular Aipan patterns around the Devi, a Pichora-inspired background and a black border. The dark frame sits easily beside other pictures in a mandir or on a living room wall.",
      "You can choose the front: glass, or a fibre sheet. Fibre is lighter and doesn’t shatter the way glass does, which helps if the frame has to travel or hang where children play. Tell Sneha which you want when you order. For a shelf, the 8-inch Maa Durga decor comes with a wooden stand.",
    ],
    goodFor: ["Navratri and Durga Puja at home", "A mandir wall or the wall facing the door", "Housewarming gifts for Devi devotees"],
  },
  "maa-durga-aipan-art-decor": {
    title: "Durga ji decor that stands on its own",
    paragraphs: [
      "An 8-inch Maa Durga piece in red and white Aipan, made on 4 mm MDF with a wooden stand included. Keep it in the home temple all year, or bring it out for Navratri.",
      "It is the same size as our Mata Rani Aipan decor. The artwork at the centre is different, so compare the photographs and pick the form your family prays to. For a hanging piece, see the 12-inch Maa Durga Aipan frame.",
    ],
    goodFor: ["Navratri and Durga Puja decor", "Navratri return gifts", "A small mandir, table or shelf"],
  },
  "mata-rani-aipan-art-decor": {
    title: "Mata Rani for the home temple",
    paragraphs: [
      "Many homes know the Devi as Mata Rani or Sherawali Mata. At 8 inches, on 4 mm MDF, this one stands by itself on a small wooden stand, with red and white Aipan all around her.",
      "It can go beside the kalash during Navratri or at a Mata ki chowki, then stay in the mandir afterwards. If you are ordering for guests at a jagran or kirtan, give Sneha the count and the date early so she can plan the work.",
    ],
    goodFor: ["Navratri, jagran and Mata ki chowki", "Return gifts for family functions", "A mandir or living room shelf"],
  },
  "handmade-om-aipan-wall-frame": {
    title: "A 16-inch Om mandala frame",
    paragraphs: [
      "The largest of our Om pieces: an Om mandala hand-painted in acrylic on MDF, set behind glass in a 16 × 16 inch black frame. It can hold a wall by itself, above a sofa, a work desk or a meditation corner.",
      "Measure the wall first. Sixteen inches is about 40 cm each way, and it looks best with some empty space around it. The glass makes it easy to wipe clean. For a lighter, unframed Om, see our two 12-inch Om Aipan wall decor designs.",
    ],
    goodFor: ["Meditation and yoga corners", "Pooja room, living room or office", "A housewarming gift that suits any family"],
  },
  "om-aipan-wall-decor": {
    title: "Om wall decor, Design 1",
    paragraphs: [
      "A 12-inch Om wall piece with Aipan artwork around the symbol, on a slim 2 mm MDF base. It is light, unframed and easy to place in a pooja room, over a study desk or in an office.",
      "Design 1 and Design 2 are the same size, so the choice comes down to the pattern. Open both sets of photographs side by side. If you want glass and a border, the 16-inch Om Aipan frame is the one to look at.",
    ],
    goodFor: ["A pooja room or study wall", "Office decor", "Diwali and housewarming gifts"],
  },
  "om-aipan-wall-decor-90366ff1": {
    title: "Om wall art, Design 2",
    paragraphs: [
      "In this second design, rings of traditional Aipan work circle the Om. It is painted in acrylic colours on 2 mm MDF and measures 12 inches, a comfortable size for the wall by a front door.",
      "Hang it at eye level, away from rain and direct sun, and dust it with a soft dry cloth. Not sure between the two? Send Sneha a photo of your wall on WhatsApp along with the design you are leaning towards.",
    ],
    goodFor: ["Home entrance and living room", "A pooja room or prayer corner", "Gifts for a new home"],
  },
  "handmade-aipan-wall-decor-with-pichora-background": {
    title: "Aipan and Pichora in one frame",
    paragraphs: [
      "If you want a single piece of wall decor that says Kumaon, this is a good place to start. The handmade Aipan art has an Om at its centre, the background takes after the Pichora, and the whole piece comes in a 12 × 12 inch glass frame that is ready to hang.",
      "The colours are strong, so it stands out on a plain white or cream wall. It also works as a wedding present for a Pahadi couple, because both crafts belong to a Kumaoni wedding.",
    ],
    goodFor: ["Living room and pooja room walls", "Wedding and griha pravesh gifts", "Homestays and cafés with a Pahadi theme"],
  },
  "handmade-aipan-spiritual-decor": {
    title: "Small Aipan decor: Om, Swastik or Ganesha",
    paragraphs: [
      "These 6-inch pieces are our small Aipan decor for places a frame won’t fit: beside a door, above a switchboard, in a very small mandir or on an office shelf. Choose Om, Swastik or Lord Ganesha.",
      "The price is for one piece, and each design is sold separately. All three look good in a row. For return gifts or corporate gifts, tell Sneha how many you need of each design, and ask whether the small stand in the photographs is included.",
    ],
    goodFor: ["Narrow walls and small mandirs", "Festive return gifts", "Corporate gifting and events"],
  },
  "traditional-aipan-art-wall-hanging": {
    title: "An Aipan wall hanging to give in numbers",
    paragraphs: [
      "We made this 8-inch Aipan wall hanging as a return gift that guests will put up at home. It is handmade, takes little wall space and introduces Uttarakhand’s folk art to someone who has never seen it.",
      "Custom sizes are available on request. For a wedding or company order, send Sneha four things: the quantity, the size, the event date and the delivery city. The price changes with quantity and customisation, so she will quote for your order.",
    ],
    goodFor: ["Wedding return gifts", "Corporate and festive gifting", "An entrance, passage or gallery wall"],
  },
  "neem-karoli-baba-ji-aipan-art-wall-hanging": {
    title: "A Neem Karoli Baba wall hanging with mirror work",
    paragraphs: [
      "Devotees write his name in several ways, Neem Karoli Baba, Neeb Karori Baba or simply Maharaj-ji, but it is the same beloved saint. This 12-inch wall hanging sets his picture within red and white Aipan-style artwork and mirror work.",
      "At 12 inches it can be seen from across a room, so it suits a mandir wall or the place where the family sits for bhajan. If you would rather keep Baba ji on a desk or shelf, our 8-inch version comes with a wooden stand.",
    ],
    goodFor: ["A mandir wall or prayer corner", "Guru Purnima and satsang gifts", "Anyone back from a visit to Kainchi Dham"],
  },
  "neem-karoli-baba-ji-aipan-art-decor": {
    title: "Neem Karoli Baba for a desk or shelf",
    paragraphs: [
      "An 8-inch Neem Karoli Baba photo piece with red and white Aipan detailing and a wooden stand. It takes about the space of a small photo frame, so it fits an office desk, a bedside table or a compact home temple.",
      "Nothing has to be fixed to the wall, which makes it an easy gift to send to someone in another city. For wall decor, compare it with our 12-inch Neem Karoli Baba wall hanging with mirror work.",
    ],
    goodFor: ["A work desk, study table or shelf", "Gifts for devotees of Maharaj-ji and Kainchi Dham", "Return gifts after a satsang or bhandara"],
  },
  "ram-naam-frame": {
    title: "A small Ram Naam frame for every day",
    paragraphs: [
      "This Ram Naam frame has राम written again and again in rings on a red background. It measures 6 × 8 inches, close to a photo frame, so it finds a place in a small mandir, a study or an office cabin. The artwork is hand-painted in acrylic colours, with a wooden frame around it and a fibre front.",
      "The fibre front keeps it light and there is no glass to break in the post. Ask Sneha whether it can both hang and stand before you decide on the spot.",
    ],
    goodFor: ["A home mandir or meditation corner", "Ram Navami, Diwali and griha pravesh", "A modest gift for parents or grandparents"],
  },
  "traditional-pahadi-jwellery-display-frame": {
    title: "Pahadi jewellery, framed for the wall",
    paragraphs: [
      "You will see these names spelt in several ways. The nose ring is a nath or nathuli, the choker a galobandh or guloband, the bracelets pauchi or paunchi, and the piece on the forehead a mangtika. This frame displays Kumaoni jewellery of this kind against an Aipan-inspired background.",
      "Before ordering, ask Sneha for the outer size, which pieces come in the frame and whether your own jewellery can go in. If it is for a hotel or homestay reception, send a photo of the wall as well.",
    ],
    goodFor: ["Homestay, resort and hotel receptions", "Boutiques, cafés and cultural centres", "Families who want traditional jewellery on show"],
  },

  // Chowkis, doors and mirrors
  "aipan": {
    title: "A Laxmi chowki for Diwali and daily pooja",
    paragraphs: [
      "Also called a Lakshmi charan chowki, this wooden pooja chowki has Maa Lakshmi’s footprints at its centre with traditional Aipan artwork around them. On Diwali it can hold the Lakshmi Ganesh idols, and it can stay in the mandir through the year.",
      "It is made in different sizes, so measure the base of your idols and the floor of your mandir, then confirm the size and price with Sneha. Lace can be added around the edge. Order at least a week ahead, and earlier than that before Diwali.",
    ],
    goodFor: ["Lakshmi Pujan on Diwali", "The home temple, all year", "A griha pravesh or first-Diwali gift"],
  },
  "aipan-chowki": {
    title: "An Aipan pooja chowki made to your size",
    paragraphs: [
      "A chowki, or bajot in some homes, is the low table that raises idols, a kalash or the pooja thali off the floor. Ours is wooden and listed at 16 × 16 inches, with other sizes made on request.",
      "To choose a size, set out what will stand on it and measure that space, leaving room for a diya at the front. Lace is optional. Each chowki takes time to prepare, so order at least a week before your pooja, plus courier time. Wipe up oil and water soon after use.",
    ],
    goodFor: ["Seating idols in a home mandir", "Satyanarayan katha, havan and family pujas", "Weddings and griha pravesh"],
  },
  "lotus-bandarwar": {
    title: "A blue lotus toran for the main door",
    paragraphs: [
      "Bandhanwar, bandarwal and toran are all names for the hanging that goes across the top of a door. This handmade one has blue lotus (kamal) motifs on a jute base with tassels below.",
      "It is 40 inches (about 102 cm) long, with a 2.5-inch band. Measure the inside of your door frame before ordering. A narrower door can take it on the wall just above. A small nail or hook at each end should be enough; ask Sneha if you are unsure. Store it flat and dry after the festival.",
    ],
    goodFor: ["Diwali, Navratri and Lakshmi Puja", "A main door or pooja room door", "Housewarming gifts"],
  },
  "shree-lakshmi-ganesh-bandarwar": {
    title: "A Laxmi Ganesh toran for Diwali",
    paragraphs: [
      "This Lakshmi Ganesh bandhanwar has Lakshmi ji and Ganesh ji at the two ends, with blue peacock-inspired patterns and golden detailing between them. The colours are blue, gold and white, a change from the usual red and orange door toran.",
      "The jute base is 40 inches long and 4 inches wide. Check that your door is wide enough for both figures to be seen. Put it up before the Lakshmi puja and keep it clear of diyas and agarbatti.",
    ],
    goodFor: ["Diwali and Dhanteras", "The main door or pooja room door", "Wedding homes and housewarmings"],
  },
  "shrinathji-bandarwar": {
    title: "A Shrinathji toran in green and gold",
    paragraphs: [
      "Shrinathji, also spelt Shreenathji or Srinathji, is at the centre of this door toran, with green leaf patterns to either side and pearl tassels below. Pink and gold accents finish the 40 × 4 inch jute base.",
      "Because the main figure is in the middle, centre it over the door before you fix the ends. It is just as suited to a pooja room doorway or the wall behind a Krishna mandir. For a gift, pair it with our Shrinathji potli.",
    ],
    goodFor: ["Homes devoted to Shrinathji and Krishna", "Janmashtami, Annakut and Diwali", "Main door and pooja room decor"],
  },
  "subh-labh-bandarwar": {
    title: "A Shubh Labh toran with pink lotuses",
    paragraphs: [
      "Shubh and Labh are placed at the two ends of this bandhanwar, with pink lotuses, mirror work and pearl tassels between them. Homes hang it at the front door. Shops and offices put it up for Diwali puja and the new account books.",
      "It measures 40 × 4 inches on a jute base. Hold a tape across your doorway to check that both ends will show clear of the frame. Dust the mirrors with a soft dry cloth and pack it flat when you take it down.",
    ],
    goodFor: ["Diwali at home or in a shop", "Griha pravesh and new offices", "A main door that needs colour"],
  },

  // Pooja pieces
  "aipan-art-steel-pooja-thali": {
    title: "An 8-inch Aipan pooja thali",
    paragraphs: [
      "This steel puja thali is decorated by hand with red and white Aipan. At 8 inches it holds a small diya, roli, chawal and a few flowers, enough for the daily aarti or a tika.",
      "Because the base is heavy steel, it is meant for regular use, not only for display. Keep the painted face for pooja items, and put prasad in a small bowl. Add a roli-chawal pack if you are making up a Rakhi or Bhai Dooj thali.",
    ],
    goodFor: ["Daily aarti and festive pujas", "Navratri Kanya Pujan gifts", "Rakhi and Bhai Dooj tika"],
  },
  "karwa-chauth-pooja-set": {
    title: "Thali, lota, channi and diya in one set",
    paragraphs: [
      "This Karwa Chauth thali set has the four things you need in your hands when the moon rises: the thali, the lota for water, the channi (or chalni) to look through, and a diya. Karva Chauth samagri, a karwa and sweets are not part of the listing, so keep those ready separately.",
      "Each set is prepared after you order and takes about 3–4 days, so allow at least a week, plus courier time.",
    ],
    goodFor: ["A first Karwa Chauth after the wedding", "A gift for a wife, sister or bahu", "Anyone who wants the basics together"],
  },
  "roli-chawal": {
    title: "Roli and akshat for tilak",
    paragraphs: [
      "Roli chawal, also called roli akshat, is what you need for a tilak: red roli for the forehead and rice to press over it. Each pair is two small bottles, one of roli and one of chawal, that sit easily on a pooja thali or in a Rakhi gift box.",
      "The minimum order is two pairs. If you are sending a rakhi to your brother, add it to our handmade MDF rakhi. For a kirtan, shagun or hamper order, tell Sneha how many pairs you need.",
    ],
    goodFor: ["Raksha Bandhan and Bhai Dooj", "Pooja thalis and shagun", "Festive and return-gift hampers"],
  },
  "ram-lalla-dashboard-idol": {
    title: "A Ram Lalla murti for the car or desk",
    paragraphs: [
      "This resin Ram Lalla idol is light enough for a car dashboard and detailed enough for a home temple. It is a small Ram Lalla murti to bring home after a trip to Ayodhya, or to give someone who has been.",
      "On a dashboard, set it low, where it doesn’t block your view of the road, and fix it firmly before you drive. Ask Sneha for the exact dimensions and how it is best secured in a car.",
    ],
    goodFor: ["A car dashboard or office desk", "New car and housewarming gifts", "Ram Navami and Diwali"],
  },
  "silver-ram-darbar-frame-tulsii-combo-pack": {
    title: "Ram Darbar and Tulsi as a gift pair",
    paragraphs: [
      "You get two pieces here: a silver-finish Ram Darbar frame and a decorative Tulsi. Both are compact, so they can share an office desk, a mandir shelf or a car dashboard.",
      "The pair saves you putting a gift together yourself, for a griha pravesh, an anniversary or relatives at Diwali. If shelf space is tight, ask Sneha for the size of each piece first. For return gifts, send her the quantity and your date.",
    ],
    goodFor: ["Housewarming and Diwali gifts", "Office desks and car dashboards", "Return gifts at a family puja"],
  },
  "3-layer-lotus-brass-diya": {
    title: "A lotus-shaped brass diya",
    paragraphs: [
      "The petals of this lotus diya open in three layers around a brass lamp. Keep it in the mandir for the evening aarti, or put it in the middle of a rangoli on Diwali night.",
      "Ask Sneha for the size if you need it to fit a particular thali or shelf. Let the lamp cool before you clean it, then wipe it with a soft dry cloth.",
    ],
    goodFor: ["Daily pooja and evening aarti", "Diwali decoration", "Housewarming and wedding return gifts"],
  },
  "shree-ram-aipan-tea-light-holder-ram-mandir-inspired-decor": {
    title: "A tealight holder that throws a shadow",
    paragraphs: [
      "Light a tealight inside the holder and the outline of the temple, with the words Shree Ram, falls on the wall. The shadow is clearest in a dim room with a plain, light-coloured wall close behind.",
      "The holder is 5 inches, with Aipan on its base. Ask Sneha whether a tea light candle is included. Set it on a flat surface away from curtains, and don’t leave the flame unattended.",
    ],
    goodFor: ["Diwali and Ram Navami evenings", "The home mandir or a console table", "Gifts for Shree Ram devotees"],
  },

  // Keychains
  "handmade-pahadi-keychain-pahadi-chhora": {
    title: "A Pahadi boy keychain, painted by hand",
    paragraphs: [
      "Chhora is what a boy is called in the pahad, and this hand-painted Pahadi keychain is for the one who left for college or a job and still talks about home. It is 2.5 inches on a 3 mm MDF base, so it is light on a bike or car key.",
      "The colour of the outfit can vary from piece to piece. Give it to a bhula or a dajyu, or pair it with one of our Pahadi girl keychains for a couple. Wipe it with a dry cloth and keep it out of water.",
    ],
    goodFor: ["Bike, car and house keys", "Gifts for a brother or hostel friend", "Souvenirs from Uttarakhand"],
  },
  "pahadi-ladka-keychain": {
    title: "A Pahadi keychain for him",
    paragraphs: [
      "Pahadi ladka means a boy from the hills. This MDF keychain has a smooth finish and a traditional theme, and it is an easy pick when you want a small Uttarakhand gift for a brother, a friend or a colleague.",
      "We have two boy designs. Compare this one with the hand-painted Pahadi Chhora and choose the face you like better. For an event or a group trip, ask Sneha about quantities.",
    ],
    goodFor: ["Keys, bags and backpacks", "Rakhi and birthday gifts for boys", "A keepsake from a trip to Kumaon"],
  },
  "pahadi-girl-keychain": {
    title: "A Pahadi girl keychain for keys or bags",
    paragraphs: [
      "She wears traditional Uttarakhand dress and has a high-gloss finish that shows up well on a dark bag. Use her as a keyring for the house keys, or hang her from a backpack zip as a bag charm.",
      "Colours can change a little with stock, so ask Sneha for a photo of the pieces she has now. It is a good small gift for a bhuli or didi who has moved away, and bulk orders are accepted for return gifts.",
    ],
    goodFor: ["House keys, handbags and backpacks", "Gifts for a sister or best friend", "Uttarakhand souvenirs and return gifts"],
  },
  "pahadi-girl-mdf-keychain": {
    title: "The other Pahadi girl, in bright gloss",
    paragraphs: [
      "This is our second Pahadi ladki keychain, in the same MDF but with a different drawing and bright colours. If you are buying for two sisters or two friends, taking one of each design saves an argument.",
      "The gloss finish wipes clean with a dry cloth. For a school event, a Pahadi get-together or wedding favours, tell Sneha the quantity and whether you want one design or a mix.",
    ],
    goodFor: ["Keys, handbags and school bags", "Matching gifts for friends", "Bulk return gifts with a Pahadi theme"],
  },
  "meri-pahadan-keychain-pahadi-keychain": {
    title: "A gift for your pahadan",
    paragraphs: [
      "A pahadan is a woman of the hills, and Meri Pahadan means ‘my girl from the hills’. It is a sweet thing to put on the keys of a wife, girlfriend, sister, bhabhi or best friend from Uttarakhand.",
      "The keychain is 2.5 inches, on 3 mm MDF with an acrylic and gloss varnish finish. Tuck it into a birthday card or a hamper. If you want something changed on it, ask Sneha before ordering.",
    ],
    goodFor: ["Birthdays and anniversaries", "A Pahadi wife, sister or best friend", "Small surprises and return gifts"],
  },
  "pahadi-couple-keychain": {
    title: "A Pahadi jodi for your keys",
    paragraphs: [
      "This keychain shows a Kumaoni couple in traditional style, a pahadi and his pahadan. It is 2.5 inches, on MDF with a glossy varnish, and light enough for everyday keys.",
      "Take two if you want one for each set of keys. For a wedding in the family it makes a return gift that guests will use. If you would like the words I love Uttarakhand on it, look at our other couple keychain.",
    ],
    goodFor: ["Newly married Pahadi couples", "Wedding and anniversary return gifts", "A souvenir for two"],
  },
  "i-uttarakhand-couple-keychain": {
    title: "The ‘I love Uttarakhand’ keychain",
    paragraphs: [
      "This is the I love Uttarakhand keychain with a Pahadi couple above the words. Each piece is hand-painted on MDF and finished in gloss, so small brush differences between two pieces are normal.",
      "It suits a traveller who wants to remember a trip, or someone from the hills who misses home. Customisation is possible from 20 pieces, which works for a college group, a trek or a wedding party.",
    ],
    goodFor: ["Travel souvenirs from Uttarakhand", "Couples, friends and family", "Group orders of 20 or more, customised"],
  },
  "lord-hanuman-keychain": {
    title: "A Hanuman ji keychain for every day",
    paragraphs: [
      "Hanuman ji, Bajrangbali or Balaji: whichever name you use at home, this MDF keychain keeps him with your keys. It also hangs neatly from a school or office bag.",
      "It is a small gift for someone with a new bike, a first car or an exam ahead. Bulk orders get a special price that depends on quantity, so tell Sneha how many you need and when.",
    ],
    goodFor: ["Bike, car and house keys", "Hanuman Jayanti and bhandara gifts", "New vehicle and birthday gifts"],
  },
  "guardian-bell-keychain": {
    title: "A bell and evil eye charm for bike keys",
    paragraphs: [
      "This guardian bell keychain comes with a blue evil eye, or nazar, charm and a metal key ring. It suits a bike or car key, and it looks just as good on a handbag.",
      "It comes in Antique Gold and Antique Copper. Compare the photographs, because an antique finish is darker than plain gold or copper, and tell Sneha your choice when you order. The bell can tap against the tank or steering column, so hang it on a bag instead if that would bother you.",
    ],
    goodFor: ["Bike, car and scooter keys", "A good luck gift for a rider", "Handbags and backpacks"],
  },

  // Magnets
  "gloss-fridge-magnet": {
    title: "Om Parvat, Adi Kailash and Chholiya magnets",
    paragraphs: [
      "These Uttarakhand fridge magnets show places and traditions from the Pithoragarh side of Kumaon, including Om Parvat, Adi Kailash and Chholiya (also spelt Choliya) dancers. Each is 3 inches, printed in high gloss on MDF with a 30 mm magnet behind.",
      "The magnet also holds on a steel almirah, a filing cabinet or a magnetic board. Tell Sneha the design by name when you order. If you have done the Adi Kailash yatra, one of each design makes an easy gift for the people you travelled with.",
    ],
    goodFor: ["Adi Kailash and Om Parvat travellers", "Uttarakhand souvenirs for friends", "Fridges, almirahs and magnetic boards"],
  },
  "i-uttarakhand-fridge-magnet": {
    title: "An ‘I love Uttarakhand’ fridge magnet",
    paragraphs: [
      "A Pahadi couple stands above the words I love Uttarakhand on this MDF magnet. It is a cheerful souvenir for the fridge in a city flat, or for a friend who keeps saying they will visit the mountains.",
      "It goes well with the I love Uttarakhand couple keychain if you want a small gift set. Delivery is available across India. Ask Sneha for the size if you are matching it with other magnets.",
    ],
    goodFor: ["Souvenirs of a trip to the hills", "Pahadi friends living in the city", "Small gifts and bulk orders"],
  },
  "pahadi-happy-couple-fridge-magnet": {
    title: "A Pahadi couple for the fridge",
    paragraphs: [
      "A pahadi and pahadan pair as a handmade fridge magnet, on MDF with a glossy face and a strong magnet at the back. It is a light-hearted gift for a couple setting up their first kitchen.",
      "Ask Sneha for a current photo and the size before you order. She can also show you the Pahadi couple keychain if you would like the two together.",
    ],
    goodFor: ["Wedding and anniversary gifts", "A new kitchen or first home", "An Uttarakhand souvenir for a couple"],
  },

  // Personalised, wearable and festive
  "customised-aipan-nameplate": {
    title: "Ordering a name plate for your home",
    paragraphs: [
      "This Aipan name plate is made for the wall beside your front door. It is 10 × 11 inches on 4 mm MDF, with mirror work, small bells and a Pahadi couple cutout. Your name is the only part that changes.",
      "Type the name on WhatsApp exactly as it should appear, ask Sneha which script she can paint it in, Hindi or English, and read it back before she starts. A surname, or a surname with ‘Niwas’, reads better from a distance than a long list of names. MDF doesn’t like rain, so choose a covered spot.",
    ],
    goodFor: ["A covered home entrance or flat door", "Housewarming and wedding gifts", "Pahadi families settled in the city"],
  },
  "handmade-aipan-canvas-bag": {
    title: "An Aipan tote bag for daily use",
    paragraphs: [
      "This canvas tote carries a red and white Aipan design on a 10 × 11 inch bag. It suits small daily things such as a purse, a diary and light shopping. Check the size against anything larger you carry.",
      "Several designs are available, so send Sneha a screenshot of the one you like. Wash it in normal or lukewarm water, and don’t scrub the artwork with a hard brush.",
    ],
    goodFor: ["College, office and the market", "Return gifts guests will use again", "Friends who like handmade Kumaoni art"],
  },
  "traditional-pahadi-topi": {
    title: "Wearing a Kumaoni topi",
    paragraphs: [
      "You may know it as a Pahadi topi, a Kumaoni topi, an Uttarakhandi cap or, in Hindi, पहाड़ी टोपी. Ours is cotton with a red and white Aipan band, in a universal fit for men, and designs change with availability.",
      "It goes with a kurta pajama and waistcoat at a wedding, and just as well with a plain jacket at a mela. If a baraat, dance group or school team needs matching topis, send the number and date early so Sneha can check one design is available for everyone.",
    ],
    goodFor: ["Weddings, baraats and festivals", "Cultural programmes and photo shoots", "A souvenir from Uttarakhand for men"],
  },
  "handmade-rakhi": {
    title: "A light MDF rakhi for your brother",
    paragraphs: [
      "This handmade rakhi is cut from MDF, so it is light on the wrist and flat enough to post. Pick a design from the photographs, then check with Sneha which ones are in stock.",
      "Sending it to a bhai or bhaiya in another city? Order well ahead of Raksha Bandhan to leave time for the courier, and add a roli-chawal pack so he has everything for the tilak. Shops and offices can order in bulk.",
    ],
    goodFor: ["Raksha Bandhan by post", "Brothers, cousins and nephews", "Bulk orders for shops and offices"],
  },
  "rakhii-hamper": {
    title: "A rakhi hamper for bhaiya and bhabhi",
    paragraphs: [
      "This Rakhi gift hamper is built around a couple rakhi, one for your brother and one for bhabhi. With it come ittar, a scented candle, roli chawal, a cork light and a note with your own words.",
      "It saves you putting a rakhi combo together from different shops. Send Sneha the message for the note along with the delivery address. The rakhi design can vary a little with what is available, so ask for a photo if you have a favourite.",
    ],
    goodFor: ["Married brothers", "Sisters sending Rakhi from another city", "Raksha Bandhan gifts with a note"],
  },
  "heart-harmony-couple-mug-hamper": {
    title: "A couple mug set, packed as a gift",
    paragraphs: [
      "Two pink ceramic mugs with a heart-shaped design, packed in a box with a cork light. It is a gift for two people who start the day together, and it needs no extra wrapping.",
      "Wash the mugs by hand with a soft sponge. Ask Sneha about capacity, and about microwave use, before you order. If it is for an anniversary or wedding, tell her the date so it can leave in time.",
    ],
    goodFor: ["Anniversaries and Valentine’s Day", "Wedding and bridal shower gifts", "Couples who love their chai"],
  },

  // Candles
  "big-t-light-candle": {
    title: "A rose tealight in the shape of a flower",
    paragraphs: [
      "This is the larger of our flower tea lights, handcrafted in wax with a rose fragrance. A few of them on a tray make an easy table centre for a haldi, a dinner or Diwali.",
      "Burn it on a flat, heat-safe plate, away from curtains and children, and put it out before you leave the room. Ask Sneha about size and burning time. She can add a customised gift card if you want to give it as a favour.",
    ],
    goodFor: ["Diwali and wedding decoration", "Gift hampers and favours", "Anyone who likes rose-scented candles"],
  },
  "tea-light-candle": {
    title: "A lavender candle in soy wax",
    paragraphs: [
      "A white flower on a purple base, scented with lavender and made by hand in 100% soya wax, also written soy wax. It is small enough for a bedside table or a bathroom shelf.",
      "Keep the wick short, stand it on a heat-safe plate and never leave it burning alone. For a hamper, it sits well beside our rose tea light and blue flower candle. Check the size with Sneha if you already have a holder.",
    ],
    goodFor: ["A quiet evening at home", "Gift hampers and return gifts", "Diwali and party tables"],
  },
  "handmade-flower-scented-candle": {
    title: "A blue flower candle to decorate with",
    paragraphs: [
      "This handmade scented candle is shaped like a flower and listed in blue. It suits a coffee table, or a birthday with a blue and white theme.",
      "Other colours may be possible, so share a picture of what you have in mind. Ask Sneha about the fragrance and size before ordering, and burn it on a heat-safe plate where you can see it.",
    ],
    goodFor: ["Home decor and party tables", "Festive hampers", "Custom colours for an event"],
  },
};
